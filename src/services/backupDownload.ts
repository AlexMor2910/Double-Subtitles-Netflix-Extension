import { ExportError, type BackupArtifact } from './backupExport'

// Invoke synchronously from a user action. A click cannot confirm a durable file.
export function requestBackupDownload({ blob, filename }: BackupArtifact) {
  let url: string | undefined
  let link: HTMLAnchorElement | undefined
  let timer: number | undefined
  function release() {
    if (url === undefined) return
    window.clearTimeout(timer)
    window.removeEventListener('pagehide', release)
    URL.revokeObjectURL(url)
    url = undefined
  }
  try {
    url = URL.createObjectURL(blob)
    link = document.createElement('a')
    link.hidden = true
    link.href = url
    link.download = filename
    document.body.append(link)
    // Allow asynchronous consumption after activation, even if the initiating view unmounts.
    window.addEventListener('pagehide', release)
    timer = window.setTimeout(release, 60000)
    link.click()
    return 'requested' as const
  } catch {
    release()
    throw new ExportError('download')
  } finally {
    link?.remove()
  }
}
