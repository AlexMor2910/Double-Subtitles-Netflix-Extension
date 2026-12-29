import { BackupError } from '../../src/services/backupJSON'
import { ExportError } from '../../src/services/backupExport'
import { RecoveryError, type createRecoveryPreview } from '../../src/services/backupRecovery'

export type Service = ReturnType<typeof createRecoveryPreview>
type Result = Awaited<ReturnType<Service['execute']>>

const verification = {
  exact: 'Verified exact data.',
  superseded: 'A later change superseded this recovery.',
  recreated: 'The database instance changed.',
  mismatch: 'Unexpected data difference.',
  unavailable: 'Verification unavailable.',
}
const advice = ' Keep any safety file and refresh to inspect current data before further action.'
export function outcome(result: Result) {
  if (result.outcome === 'unknown') return 'Completion uncertain.' + advice
  if (result.outcome === 'no-op') return 'No changes. Current data was checked.'
  return 'Recovery committed. ' + verification[result.verification] +
    (result.verification === 'exact' ? '' : advice)
}

export function problem(error: unknown, executing = false) {
  if (error instanceof RecoveryError) {
    if (error.code === 'uuid-collision') return 'Safe merge blocked by conflicting UUID ownership. Choose a different backup.'
    const messages = {
      'stale-plan': 'Data changed or the preview expired.',
      current: 'Current data failed validation. No repair attempted.',
      incoming: 'Incoming backup failed validation.',
      limit: 'Data exceeds backup capacity.',
      'crypto-unavailable': 'Checksum service unavailable.',
      'safety-mismatch': 'Safety file invalid or different.',
      download: 'Safety download failed. Check browser download controls.',
      aborted: executing ? 'Transaction aborted. Changes rolled back.' : 'Read aborted.',
      quota: 'Insufficient storage.',
      constraint: 'Database constraint failed.',
      database: 'Database unavailable. Close older extension pages.',
      exhausted: 'Storage counter exhausted.',
    }
    return (Object.hasOwn(messages, error.code) ? messages[error.code as keyof typeof messages]
      : 'Recovery approval unavailable.') + advice + ' Create a fresh preview and confirm again.'
  }
  if (executing) return 'Completion uncertain.' + advice
  if (error instanceof BackupError) {
    if (error.code === 'size' || error.code === 'limit') return 'Backup exceeds size or complexity limits.'
    if (error.code === 'crypto-unavailable') return 'Checksum unavailable. Retry when available.'
    if (['format', 'version', 'schema', 'scheduler'].includes(error.code)) return 'Incompatible backup. Choose a supported version.'
    return 'Invalid or unreadable backup. Check integrity and choose a valid file.'
  }
  if (error instanceof ExportError && error.code === 'download') return 'Download failed. Check download controls and try again.'
  return 'Operation failed. Check local data and storage access before retrying.'
}
