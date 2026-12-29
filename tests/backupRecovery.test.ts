// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as download from '../src/services/backupDownload'
import { createBackupExporter, readBackupSnapshot, type BackupArtifact } from '../src/services/backupExport'
import { createBackup } from '../src/services/backupFormat'
import { inspectBackup } from '../src/services/backupInspect'
import { canonicalJSON } from '../src/services/backupJSON'
import { createRecoveryPreview, type RecoveryPlan } from '../src/services/backupRecovery'
import { preview, queue, rate } from '../src/services/review'
import { read, removeSaved, saveEntry, transaction, captureIntent } from '../src/services/vocabularyStore'
import { createdAt, mixed, now, pair } from './backupFixtures'

let service: ReturnType<typeof createRecoveryPreview>
let artifact: BackupArtifact
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.spyOn(Date, 'now').mockReturnValue(now)
  vi.spyOn(download, 'requestBackupDownload').mockImplementation(file => {
    artifact = file
    return 'requested'
  })
  service = createRecoveryPreview()
})
afterEach(() => {
  service.dispose()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

async function populate(n: number) {
  const rows = await mixed(n)
  await transaction('readwrite', async (entries, reviews) => {
    for (const row of rows.entries) entries.add(row)
    for (const row of rows.reviews) reviews.add(row)
  })
  return rows
}

async function snapshot() {
  return (await inspectBackup((await createBackupExporter()()).blob)).backup.payload
}

async function empty() {
  return createBackup(await mixed(0), createdAt)
}

async function request(plan: RecoveryPlan) {
  await service.prepareSafety(plan)
  expect(await service.requestSafetyDownload(plan)).toBe('requested')
  return new File([await artifact.blob.arrayBuffer()], 'selected.json')
}

it('classifies every collision once, including crossed owners, and keeps both stores unchanged', async () => {
  const rows = await populate(8)
  const data = await createBackup(rows, createdAt)
  const { entries, reviews } = data.payload
  // 0 identical, 1 vocabulary only, 2 review only, 3 same UUID different identity,
  // 4 same identity different UUID, 5 crosses into 6, 7 wholly new.
  entries[1]!.analyses = ['é😀']
  reviews[2]!.memory!.stability += .25
  entries[3] = (await pair(3, 'Ähre', 'different')).entry as typeof entries[number]
  entries[4]!.id = reviews[4]!.id = (await pair(40)).entry.id
  entries[5] = { ...entries[6]!, id: entries[5]!.id }
  reviews[5]!.language = entries[5]!.language
  entries.splice(6, 2)
  reviews.splice(6, 2)
  const fresh = await pair(99, 'Ähre', 'a new sense')
  const input = await createBackup({ entries: [...entries, fresh.entry], reviews: [...reviews, fresh.review] }, createdAt)
  const spy = vi.spyOn(IDBDatabase.prototype, 'transaction')
  const merge = await service.plan(input)
  expect(spy).toHaveBeenCalledExactlyOnceWith(['entries', 'reviews', 'recoveryMeta'], 'readonly')
  expect(merge.counts).toEqual({
    current: 8, incoming: 7, identical: 1, new: 1, conflicting: 5,
    reasons: { uuid: 2, identity: 2, crossed: 1, vocabulary: 1, review: 1 },
    retained: 8, inserted: 0, removed: 0, changed: 0, final: 8, noOp: false,
  })
  expect(await service.plan(input)).toEqual(merge)
  const replace = await service.plan(input, 'replace')
  expect(replace.counts).toMatchObject({ retained: 1, inserted: 2, removed: 3, changed: 4, final: 7 })
  expect(await snapshot()).toStrictEqual(rows)
})

it('compares signed zero and array order exactly and handles empty plans explicitly', async () => {
  const rows = await populate(2)
  rows.entries[0]!.analyses = ['one', 'two']
  await transaction('readwrite', async entries => { await read(entries.put(rows.entries[0]!)) })
  const input = await createBackup(rows, createdAt)
  expect((await service.plan(input, 'replace')).counts.noOp).toBe(true)
  expect((await service.plan(await empty())).counts).toMatchObject({ noOp: true, final: 2 })
  expect((await service.plan(await empty(), 'replace')).counts).toMatchObject({ noOp: false, removed: 2 })
  rows.entries[0]!.analyses.reverse()
  rows.reviews[1]!.memory!.elapsed_days = -0
  const result = await service.plan(await createBackup(rows, createdAt))
  expect(result.counts).toMatchObject({ conflicting: 2, noOp: true, reasons: { vocabulary: 1, review: 1 } })
})

it('detaches the inspected input before the first await and freezes nested plan summaries', async () => {
  await populate(1)
  const input = (await inspectBackup((await createBackupExporter()()).blob)).backup
  const pending = service.plan(input)
  input.payload.entries.pop()
  await expect(service.plan(input)).rejects.toMatchObject({ code: 'busy' })
  const plan = await pending
  expect(plan.counts.identical).toBe(1)
  expect(Reflect.set(plan, 'policy', 'replace')).toBe(false)
  expect(Reflect.set(plan.counts, 'removed', 5)).toBe(false)
  expect(Reflect.set(plan.counts.reasons, 'review', 5)).toBe(false)
  expect(plan.executable).toBe(false)
  await expect(service.execute(plan)).rejects.toMatchObject({ code: 'confirmation' })
  await expect(service.plan(input)).rejects.toMatchObject({ code: 'incoming', detail: 'mismatch' })
  await expect(service.plan(input, 'other' as 'merge')).rejects.toMatchObject({ code: 'policy' })
})

it.each(['merge', 'replace'] as const)('rejects invalid current data during %s', async policy => {
  await populate(1)
  await transaction('readwrite', async (_, reviews) => { await read(reviews.clear()) })
  await expect(service.plan(await empty(), policy)).rejects.toMatchObject({ code: 'current', detail: 'missing-review' })
})

it('rejects combined resource overflow even though both inputs independently fit', async () => {
  const { entry } = await pair(0)
  await saveEntry(entry, await captureIntent())
  const { entry: other, review } = await pair(1)
  const input = await createBackup({ entries: [other], reviews: [review] }, createdAt)
  const json = await import('../src/services/backupJSON')
  const original = json.canonicalJSON
  const budget = Math.max(original(input).length, original(await createBackup(await mixed(1), createdAt)).length) + 50
  vi.spyOn(json, 'canonicalJSON').mockImplementation(value => original(value, budget))
  await expect(service.plan(input)).rejects.toMatchObject({ code: 'limit' })
  expect((await service.plan(input, 'replace')).counts.inserted).toBe(1)
})

it('prepares and independently inspects a simulated safety file, with possession separate from recovery', async () => {
  const rows = await populate(4)
  const plan = await service.plan(await empty(), 'replace')
  vi.mocked(Date.now).mockReturnValue(now + 1000)
  const file = await request(plan)
  expect((await inspectBackup(file)).backup.payload).toStrictEqual(rows)
  const receipt = await service.reopenSafety(plan, file)
  expect(await service.confirmPossession(plan, receipt)).toBe('possession-acknowledged')
  await expect(service.confirmPossession(plan, receipt)).rejects.toMatchObject({ code: 'stale-plan' })
  expect(await snapshot()).toStrictEqual(rows)
})

it('rejects missing, wrong-policy, fabricated and superseded plans and receipts', async () => {
  const input = await empty()
  const merge = await service.plan(input)
  await expect(service.prepareSafety(merge)).rejects.toMatchObject({ code: 'policy' })
  const plan = await service.plan(input, 'replace')
  await expect(service.requestSafetyDownload(plan)).rejects.toThrow('safety-required')
  await expect(service.prepareSafety({ ...plan })).rejects.toMatchObject({ code: 'stale-plan' })
  const next = await service.plan(input, 'replace')
  await service.prepareSafety(next)
  await expect(service.reopenSafety(next, new File([], 'x'))).rejects.toMatchObject({ code: 'safety-required' })
  const third = await service.plan(input, 'replace')
  await request(third)
  await expect(service.confirmPossession(third, { digest: artifact.digest })).rejects.toMatchObject({ code: 'safety-required' })
  const last = await service.plan(input, 'replace')
  const receipt = await service.reopenSafety(last, await request(last))
  await expect(service.confirmPossession(last, { ...receipt })).rejects.toMatchObject({ code: 'safety-required' })
  await expect(service.requestSafetyDownload(plan)).rejects.toThrow('stale-plan')
})

it('rejects malformed, mismatched, in-memory Blob and same-state different timestamp safety evidence', async () => {
  await populate(1)
  const input = await empty()
  const other = await createBackup(await mixed(1), '2026-01-01T00:00:00.000Z')
  for (const text of ['private', canonicalJSON(input), canonicalJSON(other), '']) {
    const plan = await service.plan(input, 'replace')
    await request(plan)
    const file = text ? new File([text], 'private') : artifact.blob as File
    await expect(service.reopenSafety(plan, file)).rejects.toMatchObject({ code: 'safety-mismatch', message: 'Recovery: safety-mismatch' })
  }
})

it('detects a committed rating despite equal counts before safety preparation or after reopening', async () => {
  const rows = await populate(2)
  const input = await empty()
  const first = await service.plan(input, 'replace')
  await rate(rows.entries[0]!.id, 0, 3, now, await captureIntent(), () => now)
  await expect(service.prepareSafety(first)).rejects.toMatchObject({ code: 'stale-plan' })
  const second = await service.plan(input, 'replace')
  const receipt = await service.reopenSafety(second, await request(second))
  const r = rows.reviews[1]!
  await rate(r.id, r.revision, 3, r.at, await captureIntent(), () => r.at)
  await expect(service.confirmPossession(second, receipt)).rejects.toMatchObject({ code: 'stale-plan' })
})

it.each(['save', 'delete'] as const)('invalidates prepared evidence after another connection commits a %s', async action => {
  const rows = await populate(1)
  const plan = await service.plan(await empty(), 'replace')
  const receipt = await service.reopenSafety(plan, await request(plan))
  if (action === 'save') await saveEntry((await pair(1)).entry, await captureIntent())
  else await removeSaved(rows.entries[0]!.id, await captureIntent())
  await expect(service.confirmPossession(plan, receipt)).rejects.toMatchObject({ code: 'stale-plan' })
  expect((await snapshot()).entries).toHaveLength(action === 'save' ? 2 : 0)
})

it('validates TD-01 states in the current snapshot without scheduling them', async () => {
  const { entry, review } = await pair(0)
  let state = review
  for (let i = 0; i < 6; i++) state = preview(state, i ? state.at : now)[3]!.next
  expect(state.memory!.scheduled_days).toBe(23933)
  state.id = (await saveEntry(entry, await captureIntent())).id
  for (const days of [23933, 36500, 36501]) {
    state.memory!.scheduled_days = days
    state.at = state.memory!.last_review + days * 86400000
    await transaction('readwrite', async (_, reviews) => { await read(reviews.put(state)) })
    if (days > 36500) {
      await expect(service.plan(await empty())).rejects.toMatchObject({ code: 'current', detail: 'review' })
    } else {
      const plan = await service.plan(await empty(), 'replace')
      const safety = await inspectBackup(await request(plan))
      expect(safety.backup.payload.reviews).toStrictEqual([state])
    }
  }
})

it('queues a rating from a separate connection during the planning read and refuses stale safety', async () => {
  const rows = await populate(1)
  const intent = await captureIntent()
  const original = IDBObjectStore.prototype.count
  let rating: ReturnType<typeof rate> | undefined
  vi.spyOn(IDBObjectStore.prototype, 'count').mockImplementationOnce(function (this: IDBObjectStore) {
    expect(this.transaction.mode).toBe('readonly')
    rating = rate(rows.entries[0]!.id, 0, 3, now, intent, () => now)
    return original.call(this)
  })
  const plan = await service.plan(await createBackup(rows, createdAt), 'replace')
  expect(plan.counts.identical).toBe(1)
  expect((await rating)?.revision).toBe(1)
  await expect(service.prepareSafety(plan)).rejects.toMatchObject({ code: 'stale-plan' })
  expect((await snapshot()).reviews[0]!.revision).toBe(1)
})

it('expires and disposes sessions including in-flight work', async () => {
  const data = await empty()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const plan = await service.plan(data, 'replace')
  vi.advanceTimersByTime(600000)
  await expect(service.requestSafetyDownload(plan)).rejects.toThrow('stale-plan')
  const pending = service.plan(data)
  service.dispose()
  await expect(pending).rejects.toMatchObject({ code: 'disposed' })
  await expect(service.plan(data)).rejects.toMatchObject({ code: 'disposed' })
})

it('rejects interrupted reads and failed download requests without personal diagnostics or network calls', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(Error())
  const log = vi.spyOn(console, 'error')
  const input = await empty()
  vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => { throw Error('private') })
  await expect(service.plan(input)).rejects.toMatchObject({ code: 'database', message: 'Recovery: database' })
  const plan = await service.plan(input, 'replace')
  await service.prepareSafety(plan)
  vi.mocked(download.requestBackupDownload).mockImplementationOnce(() => { throw Error('private') })
  await expect(service.requestSafetyDownload(plan)).rejects.toThrow('Recovery: download')
  await expect(service.reopenSafety(plan, new File([], 'x'))).rejects.toMatchObject({ code: 'stale-plan' })
  expect(fetch).not.toHaveBeenCalled()
  expect(log).not.toHaveBeenCalled()
})

it('blocks all merge writes on crossed and UUID-only collisions and allows safeguarded replacement', async () => {
  await populate(2)
  const before = await readBackupSnapshot()
  // Current A/x B/y. Incoming A/y B/z C/x D/w. Both sets are internally unique.
  const incoming = await mixed(4)
  const [a, b, c] = incoming.entries.map(row => row.id)
  const ids = [c!, a!, b!]
  ids.forEach((id, i) => { incoming.entries[i]!.id = incoming.reviews[i]!.id = id })
  const input = await createBackup(incoming, createdAt)
  const plan = await service.plan(input)
  expect(plan.counts).toStrictEqual({
    current: 2, incoming: 4, identical: 0, new: 1, conflicting: 3,
    reasons: { uuid: 2, identity: 2, crossed: 1, vocabulary: 0, review: 0 },
    retained: 2, inserted: 0, removed: 0, changed: 0, final: 2, noOp: false,
  })
  expect(await readBackupSnapshot()).toStrictEqual(before)
  expect(plan.blocked).toBe(true)
  const tx = vi.spyOn(IDBDatabase.prototype, 'transaction')
  await expect(service.confirmMerge(plan)).rejects.toMatchObject({ code: 'uuid-collision' })
  expect(tx).not.toHaveBeenCalled()
  expect(await readBackupSnapshot()).toStrictEqual(before)
  const replace = await service.plan(input, 'replace')
  expect(replace.blocked).toBe(false)
  expect(replace.counts).toMatchObject({ current: 2, changed: 2, identical: 0, inserted: 2, removed: 0, final: 4 })
  const receipt = await service.reopenSafety(replace, await request(replace))
  await service.confirmPossession(replace, receipt)
  expect(await service.execute(await service.confirmReplacement(replace, receipt))).toMatchObject({ verification: 'exact' })
  expect(await snapshot()).toStrictEqual(input.payload)
})

it.each(['crossed', 'uuid-only', 'identity-only'])('isolates %s ownership from independent additions', async mode => {
  const current = await populate(2)
  const before = await readBackupSnapshot()
  const incoming = await mixed(4)
  const index = mode === 'crossed' ? 1 : mode === 'uuid-only' ? 2 : 0
  const entry = incoming.entries[index]!
  const review = incoming.reviews[index]!
  entry.id = review.id = mode === 'identity-only' ? incoming.entries[2]!.id : current.entries[0]!.id
  const plan = await service.plan(await createBackup({
    entries: [entry, incoming.entries[3]!], reviews: [review, incoming.reviews[3]!],
  }, createdAt))
  const blocked = mode !== 'identity-only'
  expect(plan.blocked).toBe(blocked)
  expect(plan.counts).toMatchObject({
    conflicting: 1, new: 1, inserted: blocked ? 0 : 1, final: blocked ? 2 : 3,
    reasons: { uuid: Number(blocked), identity: Number(mode !== 'uuid-only'), crossed: Number(mode === 'crossed') },
  })
  if (blocked) {
    await expect(service.confirmMerge(plan)).rejects.toMatchObject({ code: 'uuid-collision' })
    expect(await readBackupSnapshot()).toStrictEqual(before)
  } else {
    expect(await service.execute(await service.confirmMerge(plan))).toMatchObject({ verification: 'exact' })
    expect(await readBackupSnapshot()).toStrictEqual({
      payload: { entries: [...current.entries, incoming.entries[3]], reviews: [...current.reviews, incoming.reviews[3]] },
      meta: { instance: before.meta.instance, generation: 1, change: 1 },
    })
  }
})

it.each([0, 4])('checks full safety for an identical replacement of %i pairs without writes', async n => {
  const input = await createBackup(await populate(n), createdAt)
  const before = await readBackupSnapshot()
  const plan = await service.plan(input, 'replace')
  expect(plan.counts).toMatchObject({ identical: n, final: n, inserted: 0, removed: 0, changed: 0, noOp: true })
  const receipt = await service.reopenSafety(plan, await request(plan))
  await service.confirmPossession(plan, receipt)
  const auth = await service.confirmReplacement(plan, receipt)
  const spies = (['clear', 'put', 'add', 'delete'] as const).map(key => vi.spyOn(IDBObjectStore.prototype, key))
  expect(await service.execute(auth)).toStrictEqual({ outcome: 'no-op', counts: plan.counts })
  for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  expect(await readBackupSnapshot()).toStrictEqual(before)
})
