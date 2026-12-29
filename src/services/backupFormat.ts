import { BackupError, canonicalJSON, sha256, type BackupCode } from './backupJSON'
import { checked } from './review'
import { schedulerVersion, type Review } from './reviewState'
import { lexicalIdentity, validateSaved, type SavedEntry } from './vocabulary'

const format = 'linguascope-backup'
// Portable entries/reviews schema. Physical v3 coordination is local only.
const portableDatabaseVersion = 2
const compatibility = {
  databaseVersion: portableDatabaseVersion, vocabularySchemaVersion: 1, reviewSchemaVersion: 1,
  scheduler: { algorithm: 'FSRS-6', library: 'ts-fsrs', version: '5.4.2', configuration: schedulerVersion },
} as const

export interface BackupPayload {
  entries: Required<SavedEntry>[]
  reviews: Review[]
}

export interface BackupV1 {
  format: typeof format
  formatVersion: 1
  createdAt: string
  compatibility: typeof compatibility
  payload: BackupPayload
  integrity: { algorithm: 'SHA-256', digest: string }
}

function requireFields(value: unknown, names: string, code: BackupCode, index?: number): asserts value is Record<string, unknown> {
  const fields = names.split(' ')
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== fields.length
    || !fields.every(key => Object.hasOwn(value, key))) throw new BackupError(code, index)
}

// Parse only our own bounded encoding. This snapshot isolates asynchronous checks from caller mutations.
// Internal phases also used by the synthetic benchmark. Only validateBackup establishes validity.
export function inspectEnvelope(input: unknown) {
  const root: unknown = JSON.parse(canonicalJSON(input))
  requireFields(root, 'format formatVersion createdAt compatibility payload integrity', 'format')
  if (root.format !== format) throw new BackupError('format')
  if (root.formatVersion !== 1) throw new BackupError('version')
  const { createdAt, compatibility: c, payload, integrity } = root
  if (typeof createdAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(createdAt)
    || !Number.isFinite(Date.parse(createdAt)) || new Date(createdAt).toISOString() !== createdAt) throw new BackupError('metadata')
  requireFields(c, 'databaseVersion vocabularySchemaVersion reviewSchemaVersion scheduler', 'metadata')
  if (c.databaseVersion !== compatibility.databaseVersion || c.vocabularySchemaVersion !== compatibility.vocabularySchemaVersion
    || c.reviewSchemaVersion !== compatibility.reviewSchemaVersion) throw new BackupError('schema')
  requireFields(c.scheduler, 'algorithm library version configuration', 'scheduler')
  const s = c.scheduler
  for (const [key, value] of Object.entries(compatibility.scheduler)) {
    if (s[key] !== value) throw new BackupError('scheduler')
  }
  requireFields(payload, 'entries reviews', 'payload')
  if (!Array.isArray(payload.entries) || !Array.isArray(payload.reviews)) throw new BackupError('payload')
  requireFields(integrity, 'algorithm digest', 'integrity')
  if (integrity.algorithm !== 'SHA-256' || typeof integrity.digest !== 'string' || !/^[a-f0-9]{64}$/.test(integrity.digest)) {
    throw new BackupError('integrity')
  }
  return {
    format, formatVersion: 1, createdAt, compatibility: { ...compatibility, scheduler: { ...compatibility.scheduler } },
    payload: { entries: payload.entries as unknown[], reviews: payload.reviews as unknown[] },
    integrity: { algorithm: 'SHA-256', digest: integrity.digest },
  } as const
}

function translations(value: unknown, index: number) {
  if (!Array.isArray(value)) throw new BackupError('entry', index)
  for (const item of value) requireFields(item, 'word tags sense', 'entry', index)
}

function checkEntry(entry: unknown, index: number) {
  requireFields(entry, 'schema id identity language version created updated lemma encountered pos source senses tags analyses translations attribution license', 'entry', index)
  if (entry.schema !== 1) throw new BackupError('schema', index)
  if (!Array.isArray(entry.senses) || typeof entry.language !== 'string' || !['de', 'es', 'en'].includes(entry.language)) throw new BackupError('entry', index)
  translations(entry.translations, index)
  for (const sense of entry.senses) {
    requireFields(sense, 'definitions tags translations', 'entry', index)
    translations(sense.translations, index)
  }
  try { validateSaved(entry as unknown as SavedEntry) } catch { throw new BackupError('entry', index) }
}

function checkReview(review: unknown, index: number) {
  const memory = !!review && Object.hasOwn(review, 'memory')
  requireFields(review, 'schema scheduler id language revision bucket at' + (memory ? ' memory' : ''), 'review', index)
  if (review.schema !== 1) throw new BackupError('schema', index)
  if (review.scheduler !== schedulerVersion) throw new BackupError('scheduler', index)
  if (memory) requireFields(review.memory, 'state stability difficulty elapsed_days scheduled_days learning_steps reps lapses last_review', 'review', index)
  try { checked(review as unknown as Review) } catch { throw new BackupError('review', index) }
}

export function checkRelationships({ entries, reviews }: BackupPayload) {
  const saved = new Map<string, SavedEntry>()
  const identities = new Set<string>()
  const reviewed = new Set<string>()
  for (const [i, entry] of entries.entries()) {
    if (saved.has(entry.id)) throw new BackupError('duplicate-entry', i)
    if (identities.has(entry.identity)) throw new BackupError('duplicate-identity', i)
    saved.set(entry.id, entry)
    identities.add(entry.identity)
  }
  for (const [i, review] of reviews.entries()) {
    if (reviewed.has(review.id)) throw new BackupError('duplicate-review', i)
    reviewed.add(review.id)
    const entry = saved.get(review.id)
    if (!entry) throw new BackupError('orphan', i)
    if (entry.language !== review.language || (review.bucket === 2 && review.at !== entry.created)) throw new BackupError('association', i)
  }
  if (reviewed.size !== saved.size) throw new BackupError('missing-review', entries.findIndex(e => !reviewed.has(e.id)))
}

type Envelope = ReturnType<typeof inspectEnvelope>

export function checkRecords(payload: Envelope['payload']): asserts payload is BackupPayload {
  payload.entries.forEach(checkEntry)
  payload.reviews.forEach(checkReview)
}

export async function checkIdentities(payload: BackupPayload) {
  for (const [i, entry] of payload.entries.entries()) {
    const { lemma, tags, pos, senses, source, language } = entry
    let identity: string
    try { identity = await lexicalIdentity(language, { word: lemma, tags, pos, senses, source }) }
    catch { throw new BackupError('crypto-unavailable', i) }
    if (identity !== entry.identity) throw new BackupError('entry', i)
  }
}

function digestOf({ format, formatVersion, createdAt, compatibility, payload, integrity }: Envelope) {
  return sha256(canonicalJSON({ format, formatVersion, createdAt, compatibility, payload, integrity: { algorithm: integrity.algorithm } }))
}

function byId(a: { id: string }, b: { id: string }) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

async function validated(data: Envelope): Promise<BackupV1> {
  const payload = data.payload
  checkRecords(payload)
  checkRelationships(payload)
  await checkIdentities(payload)
  return { ...data, payload }
}

export async function createBackup(payload: { entries: readonly SavedEntry[], reviews: readonly Review[] }, createdAt: string): Promise<BackupV1> {
  const data = await validated(inspectEnvelope({ format, formatVersion: 1, createdAt, compatibility, payload, integrity: { algorithm: 'SHA-256', digest: '0'.repeat(64) } }))
  data.payload.entries.sort(byId)
  data.payload.reviews.sort(byId)
  data.integrity.digest = await digestOf(data)
  return data
}

// Integrity alone cannot establish semantic validity.
export async function verifyIntegrity(input: unknown) {
  const data = inspectEnvelope(input)
  return data.integrity.digest === await digestOf(data)
}

export async function validateBackup(input: unknown): Promise<BackupV1> {
  const data = inspectEnvelope(input)
  if (data.integrity.digest !== await digestOf(data)) throw new BackupError('mismatch')
  return validated(data)
}
