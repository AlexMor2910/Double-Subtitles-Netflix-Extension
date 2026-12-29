import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { requestBackupDownload } from '../src/services/backupDownload'
import type { BackupArtifact } from '../src/services/backupExport'

const file: BackupArtifact = {
  blob: new Blob(['{}'], { type: 'application/json' }), bytes: 2, entries: 0, reviews: 0,
  filename: 'linguascope-backup-2026-12-27T18-00-00-000Z.json', createdAt: '2026-12-27T18:00:00.000Z', digest: '0'.repeat(64),
}
const create = vi.fn()
const revoke = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke })
  create.mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second')
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  create.mockReset()
  revoke.mockReset()
})

it('requests each download synchronously, removes links and delays URL cleanup without claiming success', () => {
  const clicks: unknown[] = []
  vi.mocked(HTMLAnchorElement.prototype.click).mockImplementation(function (this: HTMLAnchorElement) {
    clicks.push([this.isConnected, this.getAttribute('href'), this.download])
  })
  expect(requestBackupDownload(file)).toBe('requested')
  expect(requestBackupDownload(file)).toBe('requested')
  expect(create.mock.calls).toEqual([[file.blob], [file.blob]])
  expect(clicks).toEqual([[true, 'blob:first', file.filename], [true, 'blob:second', file.filename]])
  expect(document.querySelector('a')).toBeNull()
  expect(revoke).not.toHaveBeenCalled()
  vi.advanceTimersByTime(60000)
  window.dispatchEvent(new Event('pagehide'))
  expect(revoke.mock.calls).toEqual([['blob:first'], ['blob:second']])
})

it('releases an outstanding URL once when the page leaves', () => {
  requestBackupDownload(file)
  window.dispatchEvent(new Event('pagehide'))
  expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:first')
  expect(vi.getTimerCount()).toBe(0)
})

it.each(['url', 'element', 'activation'])('cleans up on %s failure and permits another request', stage => {
  function fail(): never { throw Error('private') }
  if (stage === 'url') create.mockReset().mockImplementationOnce(fail).mockReturnValueOnce('blob:retry')
  if (stage === 'element') vi.spyOn(document, 'createElement').mockImplementationOnce(fail)
  if (stage === 'activation') vi.mocked(HTMLAnchorElement.prototype.click).mockImplementationOnce(fail)
  expect(() => requestBackupDownload(file)).toThrow('Export: download')
  expect(document.querySelector('a')).toBeNull()
  expect(revoke).toHaveBeenCalledTimes(stage === 'url' ? 0 : 1)
  expect(vi.getTimerCount()).toBe(0)
  expect(requestBackupDownload(file)).toBe('requested')
  vi.runAllTimers()
  expect(revoke).toHaveBeenCalledTimes(stage === 'url' ? 1 : 2)
})
