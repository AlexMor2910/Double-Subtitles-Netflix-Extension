// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createBackupExporter, type BackupArtifact, type ExportStage } from '../src/services/backupExport'
import { validateBackup, verifyIntegrity } from '../src/services/backupFormat'
import * as json from '../src/services/backupJSON'
import { read, removeSaved, saveEntry, transaction, captureIntent } from '../src/services/vocabularyStore'
import { preview, rate } from '../src/services/review'
import { createdAt, mixed, now, pair } from './backupFixtures'

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.spyOn(Date, 'now').mockReturnValue(now + 125)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function populate(n: number) {
  const rows = await mixed(n)
  await transaction('readwrite', async (entries, reviews) => {
    for (const entry of [...rows.entries].reverse()) entries.add(entry)
    for (const review of [...rows.reviews].reverse()) reviews.add(review)
  })
  return rows
}

function stored() {
  return transaction('readonly', async (entries, reviews) => ({
    entries: await read(entries.getAll()), reviews: await read(reviews.getAll()),
  }))
}

async function roundTrip(file: BackupArtifact) {
  const raw = await file.blob.text()
  const parsed = JSON.parse(raw)
  expect(json.canonicalJSON(parsed)).toBe(raw)
  expect(new TextEncoder().encode(raw).length).toBe(file.bytes)
  expect(file.blob.size).toBe(file.bytes)
  expect(file.blob.type).toBe('application/json')
  expect(parsed.integrity.digest).toBe(file.digest)
  expect(parsed.createdAt).toBe(file.createdAt)
  expect(await verifyIntegrity(parsed)).toBe(true)
  return (await validateBackup(parsed)).payload
}

it('reads both complete stores in one committed readonly transaction before hashing or emitting a file', async () => {
  const rows = await populate(56)
  const first = rows.entries[0]!
  first.analyses = ['Ünicode', 'e\u0301', '<img src=x>']
  first.translations = [{ word: 'árbol', tags: [], sense: null }]
  const r = rows.reviews[1]!
  r.memory!.elapsed_days = -0
  await transaction('readwrite', async (entries, reviews) => {
    entries.put(first)
    reviews.put(r)
  })
  const before = await stored()
  expect(before).toStrictEqual(rows)
  const writes = (['add', 'put', 'clear', 'delete'] as const).map(k => vi.spyOn(IDBObjectStore.prototype, k))
  const transactions = vi.spyOn(IDBDatabase.prototype, 'transaction')
  const urls = vi.spyOn(URL, 'createObjectURL')
  const digest = vi.spyOn(crypto.subtle, 'digest')
  let completed = false
  const getAll = IDBObjectStore.prototype.getAll
  vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementationOnce(function (this: IDBObjectStore) {
    this.transaction.addEventListener('complete', () => {
      completed = true
      vi.mocked(Date.now).mockReturnValue(now + 456)
    })
    return getAll.call(this)
  })
  const stages: ExportStage[] = []
  let atConstruction: unknown
  const file = await createBackupExporter()(stage => {
    stages.push(stage)
    if (stage === 'constructing') atConstruction = [completed, digest.mock.calls.length]
  })
  expect(transactions).toHaveBeenCalledExactlyOnceWith(['entries', 'reviews', 'recoveryMeta'], 'readonly')
  expect(atConstruction).toEqual([true, 0])
  expect(stages).toEqual(['reading', 'constructing', 'serializing', 'preparing', 'ready'])
  expect(file).toMatchObject({ entries: 56, reviews: 56, createdAt: '2026-12-27T18:00:00.456Z',
    filename: 'linguascope-backup-2026-12-27T18-00-00-456Z.json' })
  expect(file.filename).not.toMatch(/[<>:"/\\|?*]/)
  expect(urls).not.toHaveBeenCalled()
  const result = await roundTrip(file)
  expect(result).toStrictEqual(before)
  expect(Object.is(result.reviews[1]!.memory!.elapsed_days, -0)).toBe(true)
  expect(result.reviews[0]).not.toHaveProperty('memory')
  expect(file.bytes).toBeGreaterThan((await file.blob.text()).length)
  expect(await stored()).toStrictEqual(before)
  for (const write of writes) expect(write).not.toHaveBeenCalled()
})

it('distinguishes an initialized empty snapshot from a failed open and permits retry', async () => {
  const prepare = createBackupExporter()
  const factory = indexedDB
  vi.stubGlobal('indexedDB', undefined)
  await expect(prepare()).rejects.toMatchObject({ code: 'connection' })
  vi.stubGlobal('indexedDB', factory)
  const fresh = await prepare()
  expect(await roundTrip(fresh)).toEqual({ entries: [], reviews: [] })
  const empty = await prepare()
  expect(empty).toMatchObject({ entries: 0, reviews: 0 })
  expect(await empty.blob.text()).toBe(await fresh.blob.text())
})

it('uses the existing v1 upgrade before reading, preserving the saved UUID', async () => {
  const { entry, review } = await pair(0)
  const req = indexedDB.open('personal-vocabulary', 1)
  req.onupgradeneeded = () => {
    const entries = req.result.createObjectStore('entries', { keyPath: 'id' })
    entries.createIndex('identity', 'identity', { unique: true })
    entries.add(entry)
  }
  ;(await read(req)).close()
  expect(await roundTrip(await createBackupExporter()())).toEqual({ entries: [entry], reviews: [review] })
})

it('fails closed when the expected second store is absent', async () => {
  const req = indexedDB.open('personal-vocabulary', 2)
  req.onupgradeneeded = () => req.result.createObjectStore('entries', { keyPath: 'id' })
  ;(await read(req)).close()
  await expect(createBackupExporter()()).rejects.toMatchObject({ code: 'snapshot' })
})

it.each(['request', 'abort', 'late abort'])('discards the whole snapshot on %s and releases the busy guard', async mode => {
  const before = await populate(2)
  const prepare = createBackupExporter()
  const stages: ExportStage[] = []
  const original = IDBObjectStore.prototype.getAll
  let successes = 0
  const spy = vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(function (this: IDBObjectStore) {
    if (this.name === 'reviews' && mode === 'request') throw Error('private')
    const request = original.call(this)
    request.addEventListener('success', () => {
      successes++
      if (mode === 'late abort' && this.name === 'reviews') this.transaction.abort()
    })
    if (mode === 'abort') this.transaction.abort()
    return request
  })
  await expect(prepare(stage => stages.push(stage))).rejects.toMatchObject({ code: mode === 'request' ? 'snapshot' : 'aborted' })
  expect(stages).toEqual(['reading'])
  if (mode === 'late abort') expect(successes).toBe(2)
  spy.mockRestore()
  expect(await roundTrip(await prepare())).toEqual(before)
})

it.each(['entries', 'reviews'])('checks the %s count before collecting either store', async name => {
  await populate(1)
  const intent = await captureIntent()
  const original = IDBObjectStore.prototype.count
  const counts = vi.spyOn(IDBObjectStore.prototype, 'count').mockImplementation(function (this: IDBObjectStore) {
    const request = original.call(this)
    if (this.name === name) request.addEventListener('success', () =>
      Object.defineProperty(request, 'result', { value: json.backupLimits.records + 1 }))
    return request
  })
  const all = vi.spyOn(IDBObjectStore.prototype, 'getAll')
  const prepare = createBackupExporter()
  await expect(prepare()).rejects.toMatchObject({ code: 'limit' })
  expect(all).not.toHaveBeenCalled()
  counts.mockRestore()
  expect((await prepare()).entries).toBe(1)
})

it.each(['save', 'remove', 'rate'])('isolates a concurrent %s queued after the first count', async operation => {
  const before = await populate(2)
  const id = before.entries[0]!.id
  const more = await pair(10)
  let writer!: Promise<unknown>
  const intent = await captureIntent()
  const original = IDBObjectStore.prototype.count
  vi.spyOn(IDBObjectStore.prototype, 'count').mockImplementationOnce(function (this: IDBObjectStore) {
    const request = original.call(this)
    request.addEventListener('success', () => {
      writer = operation === 'save' ? saveEntry(more.entry, intent) : operation === 'remove' ? removeSaved(id, intent) : rate(id, 0, 3, now, intent, () => now)
    })
    return request
  })
  const prepare = createBackupExporter()
  const first = await prepare()
  await writer
  expect(await roundTrip(first)).toEqual(before)
  const after = await stored()
  expect(after).not.toEqual(before)
  expect(await roundTrip(await prepare())).toEqual(after)
})

it('rejects duplicates per instance, isolates observers and never caches results', async () => {
  await populate(2)
  const prepare = createBackupExporter()
  const pending = prepare(stage => {
    if (stage === 'reading') throw Error('observer')
    return Promise.reject(Error('observer'))
  })
  await expect(prepare()).rejects.toMatchObject({ code: 'busy' })
  const [first, second] = await Promise.all([pending, createBackupExporter()()])
  expect(first.blob).not.toBe(second.blob)
  expect(await first.blob.text()).toBe(await second.blob.text())
  await saveEntry((await pair(10)).entry, await captureIntent())
  expect((await prepare()).entries).toBe(3)
})

it.each(['entry', 'review', 'missing-review', 'orphan'])('refuses %s inconsistencies without changing the source', async code => {
  const { entries, reviews } = await populate(1)
  const entry = entries[0]!
  await transaction('readwrite', async (words, states) => {
    if (code === 'entry') words.put({ ...entry, identity: 'f'.repeat(64) })
    if (code === 'review') states.put({ ...reviews[0], revision: 9 })
    if (code === 'missing-review') states.delete(entry.id)
    if (code === 'orphan') words.delete(entry.id)
  })
  const before = await stored()
  await expect(createBackupExporter()()).rejects.toMatchObject({ code })
  expect(await stored()).toEqual(before)
})

it('exports the valid TD-01 boundary without computing previews or clamping schedules', async () => {
  const { entries, reviews } = await populate(2)
  let current = reviews[0]!
  for (let i = 0; i < 6; i++) current = preview(current, i ? current.at : now)[3]!.next
  expect(() => preview(current, current.at)).toThrow(/Invalid review state/)
  const maximum = preview(reviews[1]!, reviews[1]!.at)[3]!.next
  maximum.memory!.scheduled_days = 36500
  maximum.at = maximum.memory!.last_review + 36500 * 86400000
  await transaction('readwrite', async (_, states) => {
    states.put(current)
    states.put(maximum)
  })
  const prepare = createBackupExporter()
  expect(await roundTrip(await prepare())).toEqual({ entries, reviews: [current, maximum] })
  maximum.memory!.scheduled_days++
  await transaction('readwrite', async (_, states) => read(states.put(maximum)))
  await expect(prepare()).rejects.toMatchObject({ code: 'review' })
})

it('separates unavailable crypto, serialization and file failures and rechecks final byte size', async () => {
  const prepare = createBackupExporter()
  await populate(0) // Initialize the v3 instance before simulating digest provider loss.
  const originalCrypto = crypto
  const originalBlob = Blob
  vi.stubGlobal('crypto', undefined)
  await expect(prepare()).rejects.toMatchObject({ code: 'crypto-unavailable' })
  vi.stubGlobal('crypto', originalCrypto)
  const spy = vi.spyOn(json, 'canonicalJSON')
  await expect(prepare(stage => {
    if (stage === 'serializing') spy.mockImplementationOnce(() => { throw Error('private') })
  })).rejects.toMatchObject({ code: 'serialization' })
  spy.mockRestore()
  vi.stubGlobal('Blob', class { constructor() { throw Error('private') } })
  await expect(prepare()).rejects.toMatchObject({ code: 'artifact' })
  vi.stubGlobal('Blob', class { size = json.backupLimits.bytes + 1 })
  await expect(prepare()).rejects.toMatchObject({ code: 'limit' })
  vi.stubGlobal('Blob', originalBlob)
  expect((await prepare()).bytes).toBeGreaterThan(0)
})
