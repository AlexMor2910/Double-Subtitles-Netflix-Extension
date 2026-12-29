// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as download from '../src/services/backupDownload'
import { createBackupExporter, readBackupSnapshot } from '../src/services/backupExport'
import { createBackup, type BackupV1 } from '../src/services/backupFormat'
import { inspectBackup } from '../src/services/backupInspect'
import { canonicalJSON } from '../src/services/backupJSON'
import { createRecoveryPreview, type RecoveryPlan } from '../src/services/backupRecovery'
import { preview, queue, rate } from '../src/services/review'
import { captureIntent, read, removeSaved, saveEntry, transaction, vocabularyView } from '../src/services/vocabularyStore'
import { createdAt, mixed, now, pair } from './backupFixtures'

let service: ReturnType<typeof createRecoveryPreview>
let blob: Blob
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.spyOn(Date, 'now').mockReturnValue(now)
  vi.spyOn(download, 'requestBackupDownload').mockImplementation(file => {
    blob = file.blob
    return 'requested'
  })
  service = createRecoveryPreview()
})
afterEach(() => {
  service.dispose()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function fixture(n: number) {
  return createBackup(await mixed(n), createdAt)
}

async function reopen(plan: RecoveryPlan) {
  await service.prepareSafety(plan)
  await service.requestSafetyDownload(plan)
  return service.reopenSafety(plan, new File([await blob.arrayBuffer()], 'synthetic'))
}

async function authorize(input: BackupV1) {
  const plan = await service.plan(input, 'replace')
  const receipt = await reopen(plan)
  await service.confirmPossession(plan, receipt)
  return service.confirmReplacement(plan, receipt)
}

async function merge(input: BackupV1) {
  return service.execute(await service.confirmMerge(await service.plan(input)))
}

async function all() {
  return transaction('readonly', async (entries, reviews, ctx) => ({
    entries: await read(entries.getAll()), reviews: await read(reviews.getAll()), meta: ctx.meta,
    identity: await read(entries.index('identity').getAllKeys()),
    queue: await read(reviews.index('queue').getAllKeys()),
    language: await read(reviews.index('language').getAllKeys()),
  }))
}

it('merges only new pairs, preserving conflicts and counters on repeats and empty merges', async () => {
  const initial = await fixture(3)
  await merge(initial)
  const input = await mixed(4)
  input.entries[0]!.analyses = ['changed']
  input.reviews[1]!.memory!.elapsed_days = -0
  const incoming = await createBackup(input, createdAt)
  const plan = await service.plan(incoming)
  const auth = await service.confirmMerge(plan)
  incoming.payload.entries[3]!.lemma = 'mutated'
  const spy = vi.spyOn(IDBObjectStore.prototype, 'put')
  const stages: string[] = []
  const result = await service.execute(auth, stage => {
    stages.push(stage)
    if (stage === 'applying') throw Error()
    return Promise.reject(Error())
  })
  expect(stages).toEqual(['revalidating', 'applying', 'committed', 'verifying'])
  expect(result).toMatchObject({ outcome: 'committed', verification: 'exact',
    counts: { conflicting: 2, identical: 1, inserted: 1, retained: 3, final: 4 } })
  expect(spy.mock.contexts.map(store => (store as IDBObjectStore).name)).toEqual(['recoveryMeta'])
  const before = await all()
  expect(before.meta).toMatchObject({ change: 2, generation: 2 })
  expect(before.entries.slice(0, 3)).toStrictEqual(initial.payload.entries)
  expect(before.reviews.slice(0, 3)).toStrictEqual(initial.payload.reviews)
  expect(before.entries[3]).toStrictEqual(input.entries[3])
  expect((await merge(await createBackup(input, createdAt))).outcome).toBe('no-op')
  expect((await merge(await fixture(0))).outcome).toBe('no-op')
  expect(await all()).toStrictEqual(before)
})

it('imports a complete v1 artifact, preserves exact data and indexes, replaces with empty only after safety', async () => {
  const rows = await mixed(6)
  rows.entries[0]!.analyses = ['😀', 'e\u0301', '\ud800']
  rows.reviews[1]!.memory!.elapsed_days = -0
  let state = rows.reviews[0]!
  for (let i = 0; i < 6; i++) state = preview(state, i ? state.at : now)[3]!.next
  expect(state.memory!.scheduled_days).toBe(23933)
  rows.reviews[0] = state
  const maximum = rows.reviews[2]!.memory!
  maximum.scheduled_days = 36500
  rows.reviews[2]!.at = maximum.last_review + 36500 * 86400000
  const input = await createBackup(rows, createdAt)
  await merge(await fixture(2))
  const artifact = await createBackupExporter()()
  const original = (await inspectBackup(artifact.blob)).backup
  const result = await service.execute(await authorize(input))
  expect(result).toMatchObject({ outcome: 'committed', verification: 'exact' })
  expect((await inspectBackup(blob)).backup).toStrictEqual(original)
  expect((await inspectBackup((await createBackupExporter()()).blob)).backup).toStrictEqual(input)
  const stored = await all()
  for (const keys of [stored.queue, stored.language, stored.identity]) {
    expect([...keys].sort()).toEqual(rows.entries.map(row => row.id))
  }
  expect((await service.execute(await authorize(input))).outcome).toBe('no-op')
  expect(await all()).toStrictEqual(stored)
  const empty = await fixture(0)
  await expect(service.confirmReplacement(await service.plan(empty, 'replace'), { digest: '' })).rejects.toMatchObject({ code: 'safety-required' })
  expect(await service.execute(await authorize(empty))).toMatchObject({ outcome: 'committed', counts: { removed: 6 }, verification: 'exact' })
  expect(await all()).toMatchObject({ entries: [], reviews: [], queue: [], language: [], identity: [], meta: { generation: 3, change: 3 } })
  expect((await service.execute(await authorize(original))).verification).toBe('exact')
  expect((await readBackupSnapshot()).payload).toStrictEqual(original.payload)
})

it.each(['merge', 'replace'] as const)('rejects wrong policy, forged, superseded and concurrent or replayed %s confirmation', async policy => {
  const input = await fixture(1)
  const get = async () => policy === 'merge' ? service.confirmMerge(await service.plan(input)) : authorize(input)
  const p = await service.plan(input, policy)
  const wrong = policy === 'merge' ? service.confirmReplacement(p, { digest: '' }) : service.confirmMerge(p)
  await expect(wrong).rejects.toMatchObject({ code: 'policy' })
  const first = await get()
  await expect(service.execute({ ...first })).rejects.toMatchObject({ code: 'confirmation' })
  const old = await get()
  await get()
  await expect(service.execute(old)).rejects.toMatchObject({ code: 'confirmation' })
  const auth = await get()
  const pending = service.execute(auth)
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'busy' })
  expect((await pending).outcome).toBe('committed')
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'confirmation' })
})

it('requires possession of the exact receipt and rejects superseded safety evidence', async () => {
  const plan = await service.plan(await fixture(1), 'replace')
  const receipt = await reopen(plan)
  await expect(service.confirmReplacement(plan, receipt)).rejects.toMatchObject({ code: 'safety-required' })
  const next = await service.plan(await fixture(1), 'replace')
  const first = await reopen(next)
  await service.confirmPossession(next, first)
  const second = await reopen(next)
  await service.confirmPossession(next, second)
  await expect(service.confirmReplacement(next, first)).rejects.toMatchObject({ code: 'safety-required' })
})

it('rejects reversed mutations at safety and execution and checks exact rows independently of metadata', async () => {
  const input = await fixture(1)
  async function reverse() {
    const token = await captureIntent()
    const entry = await saveEntry((await pair(7)).entry, token)
    await removeSaved(entry.id, token)
  }
  const plan = await service.plan(input, 'replace')
  await service.prepareSafety(plan)
  await reverse()
  await expect(service.requestSafetyDownload(plan)).rejects.toMatchObject({ code: 'stale-plan' })
  const auth = await authorize(input)
  await reverse()
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'stale-plan' })
  await merge(input)
  const more = await service.confirmMerge(await service.plan(await fixture(2)))
  await transaction('readwrite', async entries => { await read(entries.put({ ...input.payload.entries[0], analyses: ['drift'] })) })
  await expect(service.execute(more)).rejects.toMatchObject({ code: 'stale-plan' })
  expect((await all()).entries).toHaveLength(1)
})

for (const policy of ['merge', 'replace'] as const) {
  it.each(['identical', 'divergent'])('rejects old ratings, deletes and saves across ' + policy + ' resurrection of %s records', async mode => {
    const input = await fixture(1)
    await merge(input)
    const old = (await queue('', now)).item!
    const grade = preview(old.review, now)[0]!.grade
    const view = await vocabularyView()
    const token = await captureIntent()
    if (policy === 'merge') await removeSaved(old.entry.id, view.intent)
    else await saveEntry((await pair(4)).entry, token) // force a real replacement even for an identical target card
    if (mode === 'divergent') input.payload.entries[0]!.analyses = ['changed']
    const target = await createBackup(input.payload, createdAt)
    const auth = policy === 'merge' ? await service.confirmMerge(await service.plan(target)) : await authorize(target)
    let delayed!: Promise<PromiseSettledResult<unknown>[]>
    let concurrent!: ReturnType<ReturnType<typeof createBackupExporter>>
    const draft = (await pair(5)).entry
    const outcome = await service.execute(auth, stage => {
      if (stage !== 'applying') return
      delayed = Promise.allSettled([
        rate(old.review.id, 0, grade, now, old.intent, () => now),
        removeSaved(old.entry.id, view.intent), saveEntry(draft, token),
      ])
      concurrent = createBackupExporter()()
    })
    expect(outcome.verification).toBe('exact')
    for (const r of await delayed) expect(r).toMatchObject({ status: 'rejected', reason: { message: expect.stringMatching(/changed/) } })
    expect((await inspectBackup((await concurrent).blob)).backup).toStrictEqual(target)
    expect((await readBackupSnapshot()).payload).toStrictEqual(target.payload)
    const fresh = (await queue('', now)).item!
    expect((await rate(fresh.review.id, 0, grade, now, fresh.intent, () => now + 30000)).revision).toBe(1)
  })
}

it('serializes competing plans on separate connections and invalidates a plan after an earlier rating', async () => {
  const other = createRecoveryPreview()
  const input = await fixture(1)
  const a = await service.confirmMerge(await service.plan(input))
  const b = await other.confirmMerge(await other.plan(input))
  const results = await Promise.allSettled([service.execute(a), other.execute(b)])
  expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1)
  expect(results.find(r => r.status === 'rejected')).toMatchObject({ reason: { code: 'stale-plan' } })
  const auth = await authorize(await fixture(0))
  const card = (await queue('', now)).item!
  await rate(card.entry.id, 0, 3, now, card.intent, () => now)
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'stale-plan' })
  expect((await all()).reviews[0].revision).toBe(1)
  other.dispose()
})

it.each(['clear', 'entry', 'review', 'metadata', 'late', 'unique', 'quota'])('waits for terminal abort and rolls back everything on %s failure', async fault => {
  await merge(await fixture(2))
  const before = await all()
  const input = await fixture(4)
  const auth = await authorize(input)
  let aborted = false
  const original = IDBDatabase.prototype.transaction
  vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementationOnce(function (this: IDBDatabase, scope, mode) {
    expect(mode).toBe('readwrite')
    expect(scope).toEqual(['entries', 'reviews', 'recoveryMeta'])
    const tx = original.call(this, scope, mode)
    tx.addEventListener('abort', () => { aborted = true })
    return tx
  })
  const prototype = IDBObjectStore.prototype
  const add = prototype.add
  const put = prototype.put
  const clear = prototype.clear
  if (fault === 'clear') vi.spyOn(prototype, 'clear').mockImplementationOnce(function (this: IDBObjectStore) {
    const req = clear.call(this)
    req.addEventListener('success', () => this.transaction.abort())
    return req
  })
  let inserted = 0
  vi.spyOn(prototype, 'add').mockImplementation(function (this: IDBObjectStore, value) {
    if (this.name === 'entries') inserted++
    if (fault === 'entry' && inserted === 2) throw Error('private')
    if (fault === 'review' && this.name === 'reviews') throw Error('private')
    if (fault === 'quota' && inserted === 3) throw new DOMException('private', 'QuotaExceededError')
    if (fault === 'unique' && inserted === 2 && this.name === 'entries') {
      return add.call(this, { ...value, identity: input.payload.entries[0]!.identity })
    }
    return add.call(this, value)
  })
  vi.spyOn(prototype, 'put').mockImplementationOnce(function (this: IDBObjectStore, value, key) {
    if (fault === 'metadata') throw Error('private')
    const req = put.call(this, value, key)
    if (fault === 'late') req.addEventListener('success', () => this.transaction.abort())
    return req
  })
  const code = fault === 'quota' ? 'quota' : fault === 'unique' ? 'constraint' : 'aborted'
  await expect(service.execute(auth)).rejects.toMatchObject({ code })
  expect(aborted).toBe(true)
  vi.mocked(prototype.add).mockRestore()
  vi.mocked(prototype.put).mockRestore()
  expect(await all()).toStrictEqual(before)
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'confirmation' })
  expect((await service.execute(await authorize(input))).verification).toBe('exact')
})

it.each(['unavailable', 'superseded', 'recreated', 'mismatch'])('keeps committed status when verification is %s', async verification => {
  const exporter = await import('../src/services/backupExport')
  const original = exporter.readBackupSnapshot
  const input = await fixture(1)
  const auth = await service.confirmMerge(await service.plan(input))
  const draft = (await pair(4)).entry
  // Interpose between the actual commit and the fresh verification read.
  vi.spyOn(exporter, 'readBackupSnapshot').mockImplementationOnce(async () => {
    if (verification === 'unavailable') throw Error('private')
    if (verification === 'superseded') await saveEntry(draft, await captureIntent())
    if (verification === 'recreated') await read(indexedDB.deleteDatabase('personal-vocabulary'))
    if (verification === 'mismatch') await transaction('readwrite', async entries => {
      await read(entries.put({ ...input.payload.entries[0], analyses: ['different'] }))
    })
    return original()
  })
  expect(await service.execute(auth)).toMatchObject({ outcome: 'committed', verification })
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'confirmation' })
  expect((await all()).entries).toHaveLength(verification === 'superseded' ? 2 : verification === 'recreated' ? 0 : 1)
})

it('reports unknown terminal evidence without retrying a write', async () => {
  const storage = await import('../src/services/vocabularyStore')
  const auth = await service.confirmMerge(await service.plan(await fixture(1)))
  vi.spyOn(storage, 'transaction').mockRejectedValueOnce(new storage.UnknownCommit())
  expect(await service.execute(auth)).toMatchObject({ outcome: 'unknown' })
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'confirmation' })
})

it('checks expiry at the write boundary, and disposal after commit cannot erase success', async () => {
  const input = await fixture(1)
  const auth = await service.confirmMerge(await service.plan(input))
  const clock = vi.spyOn(performance, 'now')
  await expect(service.execute(auth, stage => {
    if (stage === 'applying') clock.mockReturnValue(Number.MAX_SAFE_INTEGER)
  })).rejects.toMatchObject({ code: 'stale-plan' })
  clock.mockRestore()
  expect((await all()).entries).toHaveLength(0)
  const next = await service.confirmMerge(await service.plan(input))
  expect(await service.execute(next, stage => {
    if (stage === 'committed') service.dispose()
  })).toMatchObject({ outcome: 'committed', verification: 'exact' })
})

it('rejects counter overflow before clearing', async () => {
  await transaction('readwrite', async (_, __, ctx) => {
    await read(ctx.store.put({ ...ctx.meta, change: Number.MAX_SAFE_INTEGER }, 'state'))
  })
  const before = await all()
  const auth = await authorize(await fixture(2))
  const clear = vi.spyOn(IDBObjectStore.prototype, 'clear')
  await expect(service.execute(auth)).rejects.toMatchObject({ code: 'exhausted' })
  expect(clear).not.toHaveBeenCalled()
  expect(await all()).toStrictEqual(before)
})

it('invalidates both generations after divergent FSRS replacement and exact reversal', async () => {
  const original = await fixture(2)
  await merge(original)
  const due = original.payload.reviews[1]!.at
  const first = (await queue('es', due)).item!
  const altered = structuredClone(original.payload)
  altered.reviews[1]!.memory!.stability += 0.5
  await service.execute(await authorize(await createBackup(altered, createdAt)))
  const second = (await queue('es', due)).item!
  expect(second.review.revision).toBe(first.review.revision)
  expect(second.review.memory).not.toEqual(first.review.memory)
  await service.execute(await authorize(original))
  const third = (await queue('es', due)).item!
  expect(third.review).toStrictEqual(first.review)
  for (const card of [first, second]) {
    await expect(rate(card.review.id, card.review.revision, 3, due, card.intent, () => due)).rejects.toThrow(/changed/)
  }
  expect((await all()).meta.generation).toBe(3)
  expect((await rate(third.review.id, third.review.revision, 3, due, third.intent, () => due)).revision).toBe(2)
})

it('imports a private detached artifact even if its caller mutates it before confirmation', async () => {
  const input = await fixture(3)
  const expected = canonicalJSON(input)
  const pending = service.plan(input)
  input.payload.entries[0]!.lemma = 'tampered'
  const plan = await pending
  input.payload.reviews.length = 0
  await service.execute(await service.confirmMerge(plan))
  expect(await (await createBackupExporter()()).blob.text()).toBe(expected)
})

it('refuses stale safety at independent reopening even when the current data is reversed', async () => {
  const plan = await service.plan(await fixture(1), 'replace')
  await service.prepareSafety(plan)
  await service.requestSafetyDownload(plan)
  const intent = await captureIntent()
  const temporary = await saveEntry((await pair(3)).entry, intent)
  await removeSaved(temporary.id, intent)
  await expect(service.reopenSafety(plan, new File([blob], 'selected'))).rejects.toMatchObject({ code: 'stale-plan' })
  expect((await all()).entries).toEqual([])
})
