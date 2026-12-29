import { createBackup, validateBackup, type BackupPayload, type BackupV1 } from './backupFormat'
import { BackupError, backupLimits, canonicalJSON, sha256 } from './backupJSON'
import { ExportError, readBackupSnapshot } from './backupExport'

export type RecoveryPolicy = 'merge' | 'replace'
type Failure = 'incoming' | 'current' | 'database' | 'aborted' | 'limit' | 'crypto-unavailable'
  | 'policy' | 'busy' | 'stale-plan' | 'safety-required' | 'safety-mismatch' | 'download' | 'disposed'
  | 'confirmation' | 'exhausted' | 'quota' | 'constraint' | 'uuid-collision'

export class RecoveryError extends Error {
  constructor(readonly code: Failure, readonly detail?: BackupError['code']) {
    super('Recovery: ' + code)
  }
}

export function failure(error: unknown, fallback: Failure): RecoveryError {
  if (error instanceof RecoveryError) return error
  if (error instanceof BackupError) {
    if (error.code === 'limit' || error.code === 'crypto-unavailable') return new RecoveryError(error.code)
    return new RecoveryError(fallback, error.code)
  }
  if (error instanceof ExportError) return new RecoveryError(error.code === 'aborted' ? 'aborted' : 'database')
  return new RecoveryError(fallback)
}

// Only called on validated payloads. Sort copies so incoming array order stays untouched.
export function stateOf(payload: BackupPayload) {
  const byId = (a: { id: string }, b: { id: string }) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  return sha256(canonicalJSON({
    entries: [...payload.entries].sort(byId), reviews: [...payload.reviews].sort(byId),
  }))
}

const referenceTime = '1970-01-01T00:00:00.000Z'
export async function currentBackup() {
  const rows = await readBackupSnapshot().catch(error => { throw failure(error, 'database') })
  const current = await createBackup(rows.payload, referenceTime).catch(error => { throw failure(error, 'current') })
  return { current, meta: rows.meta }
}

function index(payload: BackupPayload) {
  const reviews = new Map(payload.reviews.map(row => [row.id, row]))
  return new Map(payload.entries.map(entry => [entry.id, { entry, review: reviews.get(entry.id)! }]))
}

function compare(current: BackupV1, incoming: BackupV1, policy: RecoveryPolicy) {
  const existing = index(current.payload)
  const candidates = index(incoming.payload)
  const owners = new Map(current.payload.entries.map(entry => [entry.identity, entry.id]))
  const reasons = { uuid: 0, identity: 0, crossed: 0, vocabulary: 0, review: 0 }
  const additions: BackupPayload = { entries: [], reviews: [] }
  let identical = 0
  let sharedIds = 0
  for (const [id, pair] of candidates) {
    const match = existing.get(id)
    const owner = owners.get(pair.entry.identity)
    if (match) sharedIds++
    if (!match && !owner) {
      additions.entries.push(pair.entry)
      additions.reviews.push(pair.review)
    } else if (!match || owner !== id) {
      if (match) reasons.uuid++
      if (owner) reasons.identity++
      if (match && owner) reasons.crossed++
    } else {
      const vocabulary = canonicalJSON(pair.entry) !== canonicalJSON(match.entry)
      const review = canonicalJSON(pair.review) !== canonicalJSON(match.review)
      if (vocabulary) reasons.vocabulary++
      if (review) reasons.review++
      if (!vocabulary && !review) identical++
    }
  }

  const merge = policy === 'merge'
  const fresh = additions.entries.length
  // Keep the complete classification for display, but never stage a partial merge.
  const blocked = merge && reasons.uuid > 0
  const inserted = merge ? (blocked ? 0 : fresh) : candidates.size - sharedIds
  const removed = merge ? 0 : existing.size - sharedIds
  const changed = merge ? 0 : sharedIds - identical
  const final = existing.size + inserted - removed
  if (final > backupLimits.records) throw new RecoveryError('limit')
  if (merge && inserted) {
    // Both inputs were validated. Disjoint sets preserve pairing and uniqueness.
    // Canonical length and structural limits are independent of array order and digest contents.
    const entries = current.payload.entries.concat(additions.entries)
    const reviews = current.payload.reviews.concat(additions.reviews)
    canonicalJSON({ ...current, payload: { entries, reviews } })
  }
  const counts = Object.freeze({
    current: existing.size, incoming: candidates.size, identical, new: fresh,
    conflicting: candidates.size - identical - fresh, reasons: Object.freeze(reasons),
    retained: merge ? existing.size : identical, inserted, removed, changed, final,
    noOp: !blocked && !inserted && !removed && !changed,
  })
  return { counts, blocked, writes: blocked ? { entries: [], reviews: [] } : merge ? additions : incoming.payload }
}

export async function previewRecovery(input: unknown, policy: RecoveryPolicy) {
  if (policy !== 'merge' && policy !== 'replace') throw new RecoveryError('policy')
  const incoming = await validateBackup(input).catch(error => { throw failure(error, 'incoming') })
  const { current, meta } = await currentBackup()
  try {
    const { counts, writes, blocked } = compare(current, incoming, policy)
    const plan = Object.freeze({ policy, counts, blocked, incomingDigest: incoming.integrity.digest, executable: false as const })
    // These detached records never escape the owning recovery session.
    const expected = policy === 'replace' ? incoming.payload : {
      entries: current.payload.entries.concat(writes.entries),
      reviews: current.payload.reviews.concat(writes.reviews),
    }
    return { plan, meta, writes, expected, before: canonicalJSON(current.payload), state: await stateOf(current.payload) }
  } catch (error) { throw failure(error, 'current') }
}

export type RecoveryPlan = Awaited<ReturnType<typeof previewRecovery>>['plan']
