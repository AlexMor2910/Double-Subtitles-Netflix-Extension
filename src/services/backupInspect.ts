import { validateBackup } from './backupFormat'
import { BackupError, backupLimits } from './backupJSON'
import { parseBackup } from './backupParse'

export type InspectionStage = 'reading' | 'decoding' | 'parsing' | 'validating' | 'ready'

async function readFile(file: Blob) {
  let bytes: number
  try {
    // Use the platform's Blob slots even when an instance shadows size or arrayBuffer.
    bytes = Reflect.get(Blob.prototype, 'size', file)
  } catch { throw new BackupError('read') }
  if (!Number.isSafeInteger(bytes) || bytes < 0) throw new BackupError('read')
  if (!bytes) throw new BackupError('empty')
  if (bytes > backupLimits.bytes) throw new BackupError('size')
  try {
    const buffer = await Blob.prototype.arrayBuffer.call(file)
    if (buffer.byteLength !== bytes) throw new BackupError('read')
    return buffer
  } catch { throw new BackupError('read') }
}

function decode(buffer: ArrayBuffer) {
  try {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buffer)
    if (text.charCodeAt(0) === 0xfeff) throw new BackupError('encoding')
    return text
  } catch { throw new BackupError('encoding') }
}

// Independent calls. The detached result is caller-owned and must be revalidated before recovery.
export async function inspectBackup(file: Blob, onStage?: (stage: InspectionStage) => void) {
  function notify(stage: InspectionStage) {
    try {
      if (onStage) void Promise.resolve(onStage(stage)).catch(() => {})
    } catch { /* Advisory only. */ }
  }
  notify('reading')
  const buffer = await readFile(file)
  notify('decoding')
  const text = decode(buffer)
  notify('parsing')
  const input = parseBackup(text)
  notify('validating')
  const backup = await validateBackup(input)
  const summary = {
    format: backup.format, formatVersion: backup.formatVersion, createdAt: backup.createdAt,
    bytes: buffer.byteLength, entries: backup.payload.entries.length, reviews: backup.payload.reviews.length,
    digest: backup.integrity.digest, compatible: true, integrityVerified: true, authenticated: false,
  } as const
  notify('ready')
  return { backup, summary }
}
