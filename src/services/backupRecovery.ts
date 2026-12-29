import { createBackupExporter, readBackupSnapshot, type BackupArtifact } from './backupExport'
import { requestBackupDownload } from './backupDownload'
import { inspectBackup } from './backupInspect'
import { canonicalJSON } from './backupJSON'
import { advance, read, transaction, UnknownCommit, type Coordination } from './vocabularyStore'
import { currentBackup, failure, previewRecovery, RecoveryError, stateOf, type RecoveryPlan, type RecoveryPolicy } from './backupPlanning'

export { RecoveryError, type RecoveryPlan, type RecoveryPolicy } from './backupPlanning'

type Receipt = Readonly<{ digest: string }>
type Authorization = Readonly<{ policy: RecoveryPolicy }>
type Stage = 'revalidating' | 'applying' | 'committed' | 'verifying'
type Verification = 'exact' | 'superseded' | 'recreated' | 'mismatch' | 'unavailable'
type Session = Awaited<ReturnType<typeof previewRecovery>> & {
  deadline: number
  artifact?: BackupArtifact
  requested?: boolean
  receipt?: Receipt
  possession?: Receipt
  authorization?: Authorization
}

function requireSame(a: Coordination, b: Coordination) {
  if (a.instance !== b.instance || a.generation !== b.generation || a.change !== b.change) throw new RecoveryError('stale-plan')
}

async function verify(expected: string, committed: Coordination): Promise<Verification> {
  try {
    const { meta, payload } = await readBackupSnapshot()
    if (meta.instance !== committed.instance) return 'recreated'
    if (meta.change > committed.change && meta.generation >= committed.generation) return 'superseded'
    requireSame(meta, committed)
    return canonicalJSON(payload) === expected ? 'exact' : 'mismatch'
  } catch (error) {
    return error instanceof RecoveryError ? 'mismatch' : 'unavailable'
  }
}

export function createRecoveryPreview() {
  const lifetime = 10 * 60 * 1000
  let active: Session | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  let busy = false

  function release() {
    clearTimeout(timer)
    active = undefined
  }

  function check(plan: RecoveryPlan, mode: RecoveryPolicy = 'replace') {
    if (disposed) throw new RecoveryError('disposed')
    if (!active || active.plan !== plan || performance.now() >= active.deadline) throw new RecoveryError('stale-plan')
    if (plan.policy !== mode) throw new RecoveryError('policy')
    return active
  }

  async function fresh(session: Session) {
    const meta = await transaction('readonly', async (_, __, ctx) => ctx.meta)
    requireSame(session.meta, meta)
    check(session.plan, session.plan.policy)
  }

  async function run<T>(work: () => Promise<T>) {
    if (disposed) throw new RecoveryError('disposed')
    if (busy) throw new RecoveryError('busy')
    busy = true
    try {
      return await work()
    } catch (error) {
      release()
      throw failure(error, 'database')
    } finally {
      busy = false
    }
  }

  function plan(input: unknown, policy: RecoveryPolicy = 'merge') {
    return run(async () => {
      release()
      const snapshot = await previewRecovery(input, policy)
      if (disposed) throw new RecoveryError('disposed')
      active = { ...snapshot, deadline: performance.now() + lifetime }
      timer = setTimeout(release, lifetime)
      return snapshot.plan
    })
  }

  function prepareSafety(plan: RecoveryPlan) {
    return run(async () => {
      const session = check(plan)
      if (session.authorization) throw new RecoveryError('confirmation')
      await fresh(session)
      const artifact = await createBackupExporter()().catch(error => { throw failure(error, 'current') })
      const inspected = await inspectBackup(artifact.blob)
      if (inspected.summary.digest !== artifact.digest || await stateOf(inspected.backup.payload) !== session.state) {
        throw new RecoveryError('stale-plan')
      }
      await fresh(session)
      session.artifact = artifact
      session.requested = false
      session.receipt = session.possession = undefined
      return Object.freeze({ bytes: artifact.bytes, createdAt: artifact.createdAt, digest: artifact.digest })
    })
  }

  function requestSafetyDownload(plan: RecoveryPlan) {
    return run(async () => {
      const session = check(plan)
      if (!session.artifact) throw new RecoveryError('safety-required')
      await fresh(session)
      try {
        const result = requestBackupDownload(session.artifact)
        session.requested = true
        return result
      } catch { throw new RecoveryError('download') }
    })
  }

  function reopenSafety(plan: RecoveryPlan, file: File) {
    return run(async () => {
      const session = check(plan)
      if (!session.requested || !session.artifact) throw new RecoveryError('safety-required')
      if (!(file instanceof File)) throw new RecoveryError('safety-mismatch')
      const inspected = await inspectBackup(file).catch(error => { throw failure(error, 'safety-mismatch') })
      const digest = inspected.summary.digest
      if (digest !== session.artifact.digest || await stateOf(inspected.backup.payload) !== session.state) {
        throw new RecoveryError('safety-mismatch')
      }
      await fresh(session)
      session.artifact = undefined
      session.receipt = Object.freeze({ digest })
      return session.receipt
    })
  }

  function confirmPossession(plan: RecoveryPlan, receipt: Receipt) {
    return run(async () => {
      const session = check(plan)
      if (session.possession) throw new RecoveryError('stale-plan')
      if (!session.receipt || receipt !== session.receipt) throw new RecoveryError('safety-required')
      const { current, meta } = await currentBackup()
      requireSame(meta, session.meta)
      if (await stateOf(current.payload) !== session.state) throw new RecoveryError('stale-plan')
      await fresh(session)
      session.possession = receipt
      return 'possession-acknowledged' as const
    })
  }

  function authorize(plan: RecoveryPlan, mode: RecoveryPolicy, receipt?: Receipt) {
    return run(async () => {
      const session = check(plan, mode)
      if (plan.blocked) throw new RecoveryError('uuid-collision')
      if (session.authorization) throw new RecoveryError('confirmation')
      if (mode === 'replace' && (!receipt || session.possession !== receipt)) throw new RecoveryError('safety-required')
      await fresh(session)
      session.authorization = Object.freeze({ policy: mode })
      return session.authorization
    })
  }

  function execute(authorization: Authorization, onStage?: (stage: Stage) => void) {
    return run(async () => {
      const session = active
      if (!session || !authorization || session.authorization !== authorization) throw new RecoveryError('confirmation')
      session.authorization = undefined
      const { plan, writes, expected, meta } = session
      const { counts, policy } = plan
      function notify(stage: Stage) {
        try {
          if (onStage) void Promise.resolve(onStage(stage)).catch(() => {})
        } catch { /* Observers cannot decide the transaction outcome. */ }
      }
      check(plan, policy)
      notify('revalidating')
      // Private validated rows are never returned or sent to observers. IDB getAll uses primary-key order.
      const byId = (a: { id: string }, b: { id: string }) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0
      const after = canonicalJSON({ entries: [...expected.entries].sort(byId), reviews: [...expected.reviews].sort(byId) })
      const writeCount = policy === 'merge' ? counts.inserted : counts.incoming
      if (expected.entries.length !== counts.final || expected.reviews.length !== counts.final
        || writes.entries.length !== writeCount || writes.reviews.length !== writeCount) throw new RecoveryError('confirmation')

      let committed: Coordination
      let started = false
      try {
        committed = await transaction('readwrite', async (entries, reviews, ctx) => {
          started = true
          requireSame(meta, ctx.meta)
          if (await read(entries.count()) !== counts.current || await read(reviews.count()) !== counts.current) {
            throw new RecoveryError('stale-plan')
          }
          const rows = { entries: await read(entries.getAll()), reviews: await read(reviews.getAll()) }
          if (canonicalJSON(rows) !== session.before) throw new RecoveryError('stale-plan')
          check(plan, policy)
          if (counts.noOp) return meta
          if (meta.change === Number.MAX_SAFE_INTEGER) throw new RecoveryError('exhausted')
          const next = advance(meta, true)
          notify('applying')
          check(plan, policy)
          // Schedule synchronously in the active request turn. IDB request errors abort by default.
          if (policy === 'replace') {
            entries.clear()
            reviews.clear()
          }
          for (const entry of writes.entries) entries.add(entry)
          for (const review of writes.reviews) reviews.add(review)
          await read(ctx.store.put(next, 'state'))
          return next
        })
      } catch (error) {
        if (error instanceof UnknownCommit) {
          release()
          return { outcome: 'unknown' as const, counts }
        }
        if (error instanceof RecoveryError) throw error
        if (error instanceof Error && error.name === 'QuotaExceededError') throw new RecoveryError('quota')
        if (error instanceof Error && error.name === 'ConstraintError') throw new RecoveryError('constraint')
        throw new RecoveryError(started ? 'aborted' : 'database')
      }
      release()
      if (counts.noOp) return { outcome: 'no-op' as const, counts }
      notify('committed')
      notify('verifying')
      const verification = await verify(after, committed)
      return { outcome: 'committed' as const, counts, verification }
    })
  }

  function dispose() {
    disposed = true
    release()
  }

  return Object.freeze({
    plan, prepareSafety, requestSafetyDownload, reopenSafety, confirmPossession,
    confirmMerge: (plan: RecoveryPlan) => authorize(plan, 'merge'),
    confirmReplacement: (plan: RecoveryPlan, receipt: Receipt) => authorize(plan, 'replace', receipt),
    execute, dispose,
  })
}
