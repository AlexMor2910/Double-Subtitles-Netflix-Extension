import { createBackup } from './backupFormat'
import { BackupError, backupLimits, canonicalJSON } from './backupJSON'
import type { Review } from './reviewState'
import type { SavedEntry } from './vocabulary'
import { read, transaction } from './vocabularyStore'

export type ExportStage = 'reading' | 'constructing' | 'serializing' | 'preparing' | 'ready'
type ExportFailure = 'busy' | 'connection' | 'snapshot' | 'aborted' | 'construction' | 'serialization' | 'artifact' | 'download'

export class ExportError extends Error {
  constructor(readonly code: ExportFailure) {
    super('Export: ' + code)
  }
}

export interface BackupArtifact {
  readonly blob: Blob
  readonly filename: string
  readonly bytes: number
  readonly entries: number
  readonly reviews: number
  readonly createdAt: string
  readonly digest: string
}

export async function readBackupSnapshot() {
  let failure: ExportFailure = 'connection'
  try {
    return await transaction('readonly', async (entries, reviews, ctx) => {
      failure = 'snapshot'
      // Only await requests from this transaction. Count both stores before cloning either.
      const entryCount = await read(entries.count())
      const reviewCount = await read(reviews.count())
      if (entryCount > backupLimits.records || reviewCount > backupLimits.records) throw new BackupError('limit')
      const words = await read<SavedEntry[]>(entries.getAll())
      const states = await read<Review[]>(reviews.getAll())
      if (words.length !== entryCount || states.length !== reviewCount) throw new ExportError('snapshot')
      failure = 'aborted' // The transaction can still abort after the final request.
      return { payload: { entries: words, reviews: states }, meta: ctx.meta }
    })
  } catch (error) {
    if (error instanceof BackupError) throw error
    if (error instanceof Error && error.name === 'NotFoundError') throw new ExportError('snapshot')
    if (error instanceof Error && error.name === 'AbortError') throw new ExportError('aborted')
    throw new ExportError(failure)
  }
}

// Keep one instance per consumer. Independent contexts do not share snapshots or a lock.
export function createBackupExporter() {
  let busy = false
  return async function prepare(onStage?: (stage: ExportStage) => void): Promise<BackupArtifact> {
    if (busy) throw new ExportError('busy')
    busy = true
    function notify(stage: ExportStage) {
      try {
        // Observers cannot block preparation or turn success into failure.
        if (onStage) void Promise.resolve(onStage(stage)).catch(() => {})
      } catch { /* Best-effort progress only. */ }
    }
    let failure: ExportFailure = 'construction'
    try {
      notify('reading')
      const snapshot = await readBackupSnapshot()
      const createdAt = new Date(Date.now()).toISOString()
      notify('constructing')
      const data = await createBackup(snapshot.payload, createdAt)
      failure = 'serialization'
      notify('serializing')
      const json = canonicalJSON(data)
      failure = 'artifact'
      notify('preparing')
      // Blob encodes string parts as UTF-8. Its size includes the entire integrity object.
      const blob = new Blob([json], { type: 'application/json' })
      if (blob.size > backupLimits.bytes) throw new BackupError('limit')
      const artifact = {
        blob, bytes: blob.size, createdAt, digest: data.integrity.digest,
        entries: data.payload.entries.length, reviews: data.payload.reviews.length,
        filename: 'linguascope-backup-' + createdAt.replace(/[:.]/g, '-') + '.json',
      }
      notify('ready')
      return artifact
    } catch (error) {
      if (error instanceof BackupError || error instanceof ExportError) throw error
      throw new ExportError(failure)
    } finally {
      busy = false
    }
  }
}
