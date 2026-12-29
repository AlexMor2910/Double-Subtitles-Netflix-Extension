import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { Blob, File } from 'node:buffer'
import { webcrypto } from 'node:crypto'
import { createApp, nextTick } from 'vue'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import Options from '../entrypoints/options/Options.vue'
import { outcome, problem } from '../entrypoints/options/backupMessages'
import * as download from '../src/services/backupDownload'
import { createBackup } from '../src/services/backupFormat'
import { transaction } from '../src/services/vocabularyStore'
import { backupLimits, sha256, canonicalJSON } from '../src/services/backupJSON'
import { readBackupSnapshot, ExportError } from '../src/services/backupExport'
import { createRecoveryPreview, RecoveryError } from '../src/services/backupRecovery'
import { lexicalIdentity } from '../src/services/vocabulary'
import { inspectBackup } from '../src/services/backupInspect'
import { queue, rate, preview as previewSchedule } from '../src/services/review'
import { createdAt, mixed, now } from './backupFixtures'

vi.mock('../src/services/dictionaryStore', async original => ({
  ...await original(), installed: async () => [], recover: async () => {},
}))

let app, dispatch, artifact
const body = () => document.body.textContent.replace(/\s+/g, ' ')
const button = name => [...document.querySelectorAll('button')].find(b => b.textContent.includes(name))
const wait = name => vi.waitFor(() => expect(body()).toContain(name), { interval: 10, timeout: 3000 })
async function click(name, message) {
  const control = button(name)
  expect(control, name).toBeTruthy()
  control.click()
  await nextTick()
  if (message) await wait(message)
}
async function choose(file, index = 0) {
  const input = document.querySelectorAll('.backup input[type=file]')[index]
  Object.defineProperty(input, 'files', { configurable: true, value: file ? [file] : [] })
  input.dispatchEvent(new Event('change'))
  await nextTick()
}
const fileOf = async n => new File([canonicalJSON(await createBackup(await mixed(n), createdAt))], 'sample.txt')
async function seed(n) {
  const service = createRecoveryPreview()
  const plan = await service.plan(await createBackup(await mixed(n), createdAt))
  await service.execute(await service.confirmMerge(plan))
  service.dispose()
}
async function preview(n, replace = false) {
  await choose(await fileOf(n))
  await click('Inspect backup', 'Compatible')
  const radios = document.querySelectorAll('.backup input[type=radio]')
  expect(radios[0].checked).toBe(true)
  if (replace) radios[1].click()
  await nextTick()
  await click('Preview recovery', 'Preview ready')
}
beforeEach(async () => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('crypto', webcrypto)
  vi.stubGlobal('Blob', Blob)
  vi.stubGlobal('File', File)
  dispatch = vi.spyOn(download, 'requestBackupDownload').mockImplementation(data => {
    artifact = data
    return 'requested'
  })
  history.replaceState(null, '', '/options.html#backup')
  app = createApp(Options)
  app.mount(document.body.appendChild(document.createElement('main')))
  expect(body()).toContain('Loading counts')
  await wait('Empty.')
})
afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('exports a real snapshot, retries dispatch synchronously and inspects independent bytes', async () => {
  await seed(2)
  window.dispatchEvent(new Event('focus'))
  await wait('2 vocabulary entries · 2 reviews')
  await click('Prepare backup', 'Backup ready')
  expect(dispatch).not.toHaveBeenCalled()
  dispatch.mockImplementationOnce(() => { throw new ExportError('download') })
  button('Download backup').click()
  expect(dispatch).toHaveBeenCalledOnce()
  await wait('Download failed')
  await click('Download backup', 'Download requested')
  for (const value of [artifact.filename, artifact.createdAt, artifact.bytes]) expect(body()).toContain(String(value))
  await choose(new File([await artifact.blob.arrayBuffer()], '<img src=x>.json'))
  expect(document.querySelector('.backup img')).toBeNull()
  expect(body()).toContain('<img src=x>')
  await choose()
  await click('Inspect backup', artifact.digest)
  expect(document.activeElement.textContent).toContain('Compatible')
  await click('Clear selection')
  expect(button('Inspect backup').disabled).toBe(true)
})

it('discards authorization on reselection, rejects malformed data and permits same-file retry', async () => {
  await preview(1)
  await click('Confirm safe merge', 'Apply merge')
  const bad = new File(['private-secret'], 'invalid.json')
  for (let i = 0; i < 2; i++) {
    await choose(bad)
    await click('Inspect backup', 'Invalid or unreadable')
    expect(button('Apply merge')).toBeUndefined()
    expect(body()).not.toContain('private-secret')
  }
})

it('merges once across navigation and refreshes vocabulary and review', async () => {
  await seed(2)
  await preview(3)
  expect(body()).toContain('Add 1 pairs')
  await click('Confirm safe merge', 'Apply merge')
  expect((await readBackupSnapshot()).payload.entries).toHaveLength(2)
  const control = button('Apply merge')
  control.click()
  control.click()
  await click('Saved vocabulary')
  await wait('Verified exact')
  await wait('Tree')
  await click('Review')
  await wait('Review vocabulary')
  await click('Backup & recovery')
  await wait('3 vocabulary entries')
  expect((await readBackupSnapshot()).meta.generation).toBe(2)
})

it('cancels on policy change and checks a no-op through execution', async () => {
  await preview(0, true)
  document.querySelector('.backup input[type=radio]').click()
  await nextTick()
  expect(button('Prepare safety')).toBeUndefined()
  await click('Preview recovery', 'No changes expected')
  await click('Confirm safe merge', 'Apply merge')
  await click('Apply merge', 'No changes. Current data was checked.')
  expect((await readBackupSnapshot()).meta.generation).toBe(0)
})

it.each(['failure','wrong','empty','populated'])('guards replacement through %s', async mode => {
  await seed(2)
  const n = mode === 'populated' ? 1 : 0
  await preview(n, true)
  await click('Prepare safety', 'Download safety')
  if (mode === 'failure') dispatch.mockImplementationOnce(() => { throw Error('private-secret') })
  button('Download safety').click()
  expect(dispatch).not.toHaveBeenCalled()
  if (mode === 'failure') {
    await wait('Safety download failed')
    expect(body()).not.toContain('private-secret')
    expect(button('Preview recovery')).toBeTruthy()
    return
  }
  await wait('Verify reopened')
  expect(button('Verify reopened').disabled).toBe(true)
  await choose(mode === 'wrong' ? await fileOf(0) : new File([await artifact.blob.arrayBuffer()], 'copy'), 1)
  await click('Verify reopened', mode === 'wrong' ? 'Safety file invalid' : 'I have the safety')
  if (mode === 'wrong') {
    expect(button('I have the safety')).toBeUndefined()
    return
  }
  await click('I have the safety', 'Confirm permanent')
  await click('Confirm permanent', 'Replace learning data')
  expect((await readBackupSnapshot()).payload.entries).toHaveLength(2)
  await click('Replace learning data', 'Verified exact')
  expect((await readBackupSnapshot()).payload).toEqual(await mixed(n))
})

it('requires a fresh preview after a concurrent mutation', async () => {
  await preview(2)
  await seed(1)
  await click('Confirm safe merge', 'Data changed')
  expect(button('Apply merge')).toBeUndefined()
  expect(button('Preview recovery')).toBeTruthy()
})

it('ignores inspection after tab disposal', async () => {
  await choose(await fileOf(2))
  let finish
  const bytes = vi.spyOn(Blob.prototype, 'arrayBuffer').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  await click('Inspect backup')
  await click('Saved vocabulary')
  await click('Backup & recovery')
  bytes.mockRestore()
  finish(new ArrayBuffer(1))
  await wait('Empty.')
  expect(document.querySelector('.backup [role=alert]')).toBeNull()
  expect(button('Preview recovery')).toBeUndefined()
})

it.each([['exact','Verified exact'],['recreated','instance changed'],['superseded','later change'],
  ['mismatch','Unexpected'],['unavailable','Verification unavailable']])('reports committed %s', (verification, message) => {
  const text = outcome({ outcome: 'committed', verification })
  expect(text).toContain('committed')
  expect(text).toContain(message)
  expect(text).not.toContain('rolled back')
})
it('distinguishes unknown completion from confirmed abort', () => {
  expect(outcome({ outcome: 'unknown' })).toContain('uncertain')
  expect(problem(Error('private-secret'), true)).toBe(outcome({ outcome: 'unknown' }))
  expect(problem(new RecoveryError('aborted'), true)).toContain('rolled back')
})

it('distinguishes unavailable from inconsistent counts and rejects invalid current data', async () => {
  vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => { throw Error('private-secret') })
  await click('Refresh counts', 'Counts unavailable')
  expect(body()).not.toContain('private-secret')
  const rows = await mixed(1)
  await transaction('readwrite', async entries => { entries.add(rows.entries[0]) })
  await click('Refresh counts', 'Inconsistent counts. 1 vocabulary entries · 0 reviews')
  await choose(await fileOf(1))
  await click('Inspect backup', 'Compatible')
  await click('Preview recovery', 'Current data failed validation')
  expect(button('Confirm safe merge')).toBeUndefined()
})

it('rejects oversized, incompatible and rehashed orphan data before preview', async () => {
  const data = await createBackup(await mixed(1), createdAt)
  await choose(await fileOf(0))
  vi.spyOn(Blob.prototype, 'size', 'get').mockReturnValueOnce(backupLimits.bytes + 1)
  await click('Inspect backup', 'exceeds size')
  await choose(new File([canonicalJSON({ ...data, formatVersion: 2 })], 'future.json'))
  await click('Inspect backup', 'Incompatible')
  data.payload.entries = []
  data.integrity.digest = await sha256(canonicalJSON({ ...data, integrity: { algorithm: 'SHA-256' } }))
  await choose(new File([canonicalJSON(data)], 'orphan.json'))
  await click('Inspect backup', 'Invalid or unreadable')
  expect(button('Preview recovery')).toBeUndefined()
})

it('discards pending inspection before reselection without applying a late failure', async () => {
  const next = await fileOf(1)
  await choose(await fileOf(0))
  let finish
  vi.spyOn(Blob.prototype, 'arrayBuffer').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  await click('Inspect backup', 'reading')
  await click('Discard inspection')
  await choose(next)
  await click('Inspect backup', 'Compatible')
  finish(new ArrayBuffer(1))
  await nextTick()
  await nextTick()
  expect(button('Preview recovery')).toBeTruthy()
  expect(document.querySelector('.backup [role=alert]')).toBeNull()
})

it('retries preparation from a new snapshot after storage failure', async () => {
  vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => { throw Error('private-secret') })
  await click('Prepare backup', 'Operation failed')
  expect(button('Download backup')).toBeUndefined()
  await seed(1)
  await click('Prepare backup', 'Backup ready')
  expect(body()).toContain('1 vocabulary entries · 1 reviews')
})

it('round trips all snapshot and scheduling fields through Vue replacement and fresh review', async () => {
  const data = await mixed(8)
  const entry = data.entries[0]
  entry.senses.push({ tags: ['second'], definitions: ['e\u0301 🌳', 'Tree'], translations: [{ word: 'árbol', tags: ['a', 'b'], sense: null }] })
  entry.translations = [{ word: 'plant', tags: [], sense: 'botany' }]
  entry.identity = await lexicalIdentity(entry.language, { ...entry, word: entry.lemma })
  data.reviews[1].memory.elapsed_days = -0
  for (const [index, days] of [[2, 23933], [6, 36500]]) {
    const review = data.reviews[index]
    review.memory.scheduled_days = days
    review.at = review.memory.last_review + days * 86400000
  }
  expect(new Set(data.reviews.map(row => row.memory?.state ?? 0))).toEqual(new Set([0, 1, 2, 3]))
  await transaction('readwrite', async (entries, reviews) => {
    data.entries.forEach(row => entries.add(row))
    data.reviews.forEach(row => reviews.add(row))
  })
  async function exported() {
    await click('Prepare backup', 'Backup ready')
    await click('Download backup', 'Download requested')
    const file = new File([await artifact.blob.arrayBuffer()], 'independent.json')
    expect(canonicalJSON((await inspectBackup(file)).backup.payload)).toBe(canonicalJSON(data))
    return file
  }
  const original = await exported()
  const empty = createRecoveryPreview()
  const clearPlan = await empty.plan(await createBackup(await mixed(0), createdAt), 'replace')
  await empty.prepareSafety(clearPlan)
  await empty.requestSafetyDownload(clearPlan)
  const proof = await empty.reopenSafety(clearPlan, new File([await artifact.blob.arrayBuffer()], 'safety'))
  await empty.confirmPossession(clearPlan, proof)
  expect(await empty.execute(await empty.confirmReplacement(clearPlan, proof))).toMatchObject({ verification: 'exact' })
  empty.dispose()
  await choose(original)
  await click('Inspect backup', 'Compatible')
  document.querySelectorAll('.backup input[type=radio]')[1].click()
  await click('Preview recovery', 'Preview ready')
  expect(body()).toContain('insert 8, leave 8 pairs')
  await click('Prepare safety', 'Download safety')
  await click('Download safety', 'Verify reopened')
  await choose(new File([await artifact.blob.arrayBuffer()], 'empty-safety'), 1)
  await click('Verify reopened', 'I have the safety')
  await click('I have the safety', 'Confirm permanent')
  await click('Confirm permanent', 'Replace learning data')
  await click('Replace learning data', 'Verified exact')
  await exported()
  const { item } = await queue('', now)
  const state = item.review
  await expect(rate(state.id, state.revision, 3, now, item.intent, () => now + 30001)).rejects.toThrow('expired')
  const next = await rate(state.id, state.revision, 3, now, item.intent, () => now + 30000)
  expect(next).toStrictEqual(previewSchedule(state, now)[2].next)
  data.reviews[data.reviews.findIndex(row => row.id === state.id)] = next
  await exported()
})

it('shows overlapping UUID reasons and blocks the whole merge without disabling replacement', async () => {
  await seed(2)
  const rows = await mixed(4)
  const [a, b, c] = rows.entries.map(row => row.id)
  const ids = [c, a, b]
  ids.forEach((id, i) => { rows.entries[i].id = rows.reviews[i].id = id })
  const before = await readBackupSnapshot()
  await choose(new File([canonicalJSON(await createBackup(rows, createdAt))], 'conflicts.json'))
  await click('Inspect backup', 'Compatible')
  await click('Preview recovery', 'Safe merge blocked')
  expect(body()).toContain('crossed owners (1)')
  expect(body()).toContain('3 conflicting pairs')
  expect(button('Confirm safe merge')).toBeUndefined()
  expect(button('Apply merge')).toBeUndefined()
  expect(await readBackupSnapshot()).toStrictEqual(before)
  document.querySelectorAll('.backup input[type=radio]')[1].click()
  await nextTick()
  await click('Preview recovery', 'Prepare safety')
  expect(button('Replace learning data')).toBeUndefined()
  await click('Cancel recovery')
  expect(button('Preview recovery')).toBeUndefined()
})

it('expires an authorized merge at execution and requires another explicit preview', async () => {
  await preview(2)
  await click('Confirm safe merge', 'Apply merge')
  const before = await readBackupSnapshot()
  const clock = vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 600001)
  button('Apply merge').click()
  clock.mockRestore()
  await wait('Data changed or the preview expired')
  expect(await readBackupSnapshot()).toStrictEqual(before)
  expect(button('Apply merge')).toBeUndefined()
  expect(button('Confirm safe merge')).toBeUndefined()
  await preview(2)
  expect(button('Confirm safe merge')).toBeTruthy()
})

it('announces private file limits and uses labelled native controls with guarded focus', async () => {
  const panel = document.querySelector('.backup')
  expect(panel.textContent).toContain('unencrypted JSON')
  expect(panel.textContent).toContain('cannot authenticate')
  expect(panel.textContent).toContain('Dictionary packs')
  const file = panel.querySelector('input[type=file]')
  expect(file.labels[0].textContent).toContain('Incoming backup')
  expect(file.tabIndex).toBe(0)
  expect(button('Inspect backup').disabled).toBe(true)
  await preview(1, true)
  expect(document.activeElement.textContent).toContain('Complete replacement preview')
  expect(panel.querySelectorAll('fieldset label input[type=radio]')).toHaveLength(2)
  expect(panel.querySelector('[role=status]').textContent).toContain('Preview ready')
  await click('Prepare safety', 'Download safety')
  expect(document.activeElement.tagName).toBe('P')
  await click('Cancel recovery')
  expect(button('Download safety')).toBeUndefined()
  await choose(new File(['bad'], 'bad'))
  await click('Inspect backup', 'Invalid or unreadable')
  expect(document.activeElement.querySelector('[role=alert]')).toBeTruthy()
})

it('rejects a displayed Vue rating across a real recovery and accepts a fresh one', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(now)
  await seed(1)
  await click('Review', 'Start review')
  await click('Start review', 'Reveal answer')
  await click('Reveal answer', 'Easy')
  // A separate connection commits an insertion-only merge. The displayed row itself is unchanged.
  await seed(2)
  const before = await readBackupSnapshot()
  await click('Easy', 'Learning data changed')
  expect(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')).toBe('0')
  expect(await readBackupSnapshot()).toStrictEqual(before)
  await click('Reload queue', 'Reveal answer')
  await click('Reveal answer', 'Easy')
  await click('Easy')
  await vi.waitFor(async () => {
    const after = await readBackupSnapshot()
    expect(after.payload.reviews[0].revision).toBe(1)
    expect(after.meta).toEqual({ ...before.meta, change: before.meta.change + 1 })
    expect(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')).toBe('1')
  })
})
