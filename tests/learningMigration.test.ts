// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { advance, captureIntent, listSaved, read, removeSaved, saveEntry, transaction, vocabularyView, type Intent } from '../src/services/vocabularyStore'
import { vocabularyAction } from '../src/services/vocabularyRequest'
import { queue, rate, preview } from '../src/services/review'
import { createBackupExporter } from '../src/services/backupExport'
import { inspectBackup } from '../src/services/backupInspect'
import { createBackup } from '../src/services/backupFormat'
import { createdAt, mixed, now, pair } from './backupFixtures'

const name = 'personal-vocabulary'
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.spyOn(Date, 'now').mockReturnValue(now)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function legacy(version: number, n: number, invalid = false) {
  const rows = await mixed(n)
  if (invalid) rows.entries[0]!.identity = ''
  if (n > 1) rows.reviews[1]!.memory!.elapsed_days = -0
  const request = indexedDB.open(name, version)
  request.onupgradeneeded = () => {
    const entries = request.result.createObjectStore('entries', { keyPath: 'id' })
    entries.createIndex('identity', 'identity', { unique: true })
    for (const row of rows.entries) entries.add(row)
    if (version === 1) return
    const reviews = request.result.createObjectStore('reviews', { keyPath: 'id' })
    reviews.createIndex('queue', ['bucket', 'at'])
    reviews.createIndex('language', ['language', 'bucket', 'at'])
    for (const row of rows.reviews) reviews.add(row)
  }
  const db = await read(request)
  return { db, rows }
}

function meta() {
  return transaction('readonly', async (_, __, ctx) => ctx.meta)
}

it.each([0, 4])('upgrades v2 with %i pairs without rewriting rows, indexes or portable bytes', async n => {
  const { db, rows } = await legacy(2, n)
  const old = await createBackup(rows, createdAt)
  const close = vi.fn(() => db.close())
  db.onversionchange = close
  const add = vi.spyOn(IDBObjectStore.prototype, 'add')
  const put = vi.spyOn(IDBObjectStore.prototype, 'put')
  const first = await meta()
  expect(close).toHaveBeenCalledOnce()
  expect(add).toHaveBeenCalledOnce()
  expect(put).not.toHaveBeenCalled()
  expect(first).toMatchObject({ instance: expect.any(String), generation: 0, change: 0 })
  await transaction('readonly', async (entries, reviews, ctx) => {
    expect(entries.transaction.db.version).toBe(3)
    expect([...entries.transaction.objectStoreNames]).toEqual(['entries', 'recoveryMeta', 'reviews'])
    expect(entries.index('identity').unique).toBe(true)
    expect(reviews.index('queue').keyPath).toEqual(['bucket', 'at'])
    expect(reviews.index('language').keyPath).toEqual(['language', 'bucket', 'at'])
    expect(await read(ctx.store.getAllKeys())).toEqual(['state'])
  })
  const artifact = await createBackupExporter()()
  expect((await inspectBackup(artifact.blob)).backup).toStrictEqual(old)
  expect(old.compatibility.databaseVersion).toBe(2)
  expect(await artifact.blob.text()).not.toContain(first.instance)
  await expect(read(indexedDB.open(name, 2))).rejects.toMatchObject({ name: 'VersionError' })
})

it('does not complete a blocked upgrade and permits explicit retry', async () => {
  const { db } = await legacy(2, 1)
  await expect(meta()).rejects.toThrow(/Close other/)
  db.close()
  expect((await meta()).change).toBe(0)
  expect(await listSaved()).toHaveLength(1)
})

it('leaves invalid legacy vocabulary at v1', async () => {
  const { db } = await legacy(1, 1, true)
  db.close()
  await expect(meta()).rejects.toBeDefined()
  const old = await read(indexedDB.open(name, 1))
  expect([...old.objectStoreNames]).toEqual(['entries'])
  old.close()
})

it('aborts v2 metadata creation atomically and retries without resetting learning state', async () => {
  const { db, rows } = await legacy(2, 2)
  db.close()
  vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementationOnce(() => { throw Error() })
  await expect(meta()).rejects.toBeDefined()
  const old = await read(indexedDB.open(name, 2))
  expect([...old.objectStoreNames]).toEqual(['entries', 'reviews'])
  old.close()
  expect(await listSaved()).toStrictEqual(rows.entries)
})

it.each(['missing', 'invalid', 'exhausted'])('fails closed on %s coordination state', async kind => {
  const token = await captureIntent()
  await transaction('readwrite', async (_, __, ctx) => {
    if (kind === 'missing') await read(ctx.store.delete('state'))
    else await read(ctx.store.put({ ...ctx.meta, change: kind === 'invalid' ? -1 : Number.MAX_SAFE_INTEGER }, 'state'))
  })
  await expect(saveEntry((await pair(1)).entry, token)).rejects.toThrow()
  if (kind === 'exhausted') expect(await listSaved()).toEqual([])
  else await expect(captureIntent()).rejects.toThrow()
})

it('rejects recreated instance, copied or absent intent and ignores unrelated ordinary changes', async () => {
  const intent = await captureIntent()
  const entry = (await pair(1)).entry
  for (const bad of [undefined, { ...intent }, { ...intent, generation: 1 }]) {
    await expect(saveEntry(entry, bad as Intent)).rejects.toThrow(/changed/)
  }
  const saved = await saveEntry(entry, intent)
  expect((await saveEntry(entry, intent)).id).toBe(saved.id)
  const card = (await queue('', now)).item!
  await saveEntry((await pair(2)).entry, intent)
  await rate(saved.id, 0, 3, now, card.intent, () => now + 30000)
  await removeSaved(saved.id, intent)
  await removeSaved(saved.id, intent)
  expect(await meta()).toMatchObject({ change: 4, generation: 0 })
  await read(indexedDB.deleteDatabase(name))
  expect((await meta()).instance).not.toBe(intent.instance)
  await expect(saveEntry(entry, intent)).rejects.toThrow(/changed/)
  expect((await meta()).change).toBe(0)
})

it.each(['identical', 'divergent'])('rejects old rating after simulated v3 generation change with %s same-revision pair', async mode => {
  const original = await saveEntry((await pair(0)).entry, await captureIntent())
  const old = (await queue('', now)).item!
  const grade = preview(old.review, now)[0]!.grade
  const view = await vocabularyView()
  await removeSaved(original.id, view.intent)
  // Fixture models a generation-changing write before recovery is enabled.
  await transaction('readwrite', async (entries, reviews, ctx) => {
    entries.add(mode === 'identical' ? original : { ...original, analyses: ['different'] })
    reviews.add(old.review)
    ctx.store.put(advance(ctx.meta, true), 'state')
  })
  await expect(rate(original.id, 0, grade, now, old.intent, () => now)).rejects.toThrow(/changed/)
  await expect(removeSaved(original.id, view.intent)).rejects.toThrow(/changed/)
  await expect(saveEntry(original, view.intent)).rejects.toThrow(/changed/)
  const current = (await queue('', now)).item!
  expect(current.review).toStrictEqual(old.review)
  expect((await rate(original.id, 0, grade, now, current.intent, () => now)).revision).toBe(1)
})

it('holds the worker intent across asynchronous lookup and rejects another record ticket', async () => {
  const checked = await vocabularyAction('record', undefined, async () => ({ saved: false }))
  if (!('ticket' in checked)) throw Error()
  await expect(vocabularyAction('other', checked.ticket, async () => ({ saved: true }))).rejects.toThrow()
  const entry = (await pair(3)).entry
  await expect(vocabularyAction('record', checked.ticket, async intent => {
    await transaction('readwrite', async (_, __, ctx) => { ctx.store.put(advance(ctx.meta, true), 'state') })
    await saveEntry(entry, intent)
    return { saved: true }
  })).rejects.toThrow(/changed/)
  expect(await listSaved()).toEqual([])
})

it('rejects missing and copied caller tokens inside deletes and ratings and never reuses an ordinary draft ID', async () => {
  const token = await captureIntent()
  const entry = await saveEntry((await pair(0)).entry, token)
  for (const bad of [undefined, { ...token }]) {
    await expect(removeSaved(entry.id, bad as Intent)).rejects.toThrow(/changed/)
    await expect(rate(entry.id, 0, 3, now, bad as Intent, () => now)).rejects.toThrow(/changed/)
  }
  expect((await meta()).change).toBe(1)
  await removeSaved(entry.id, token)
  const saved = await saveEntry(entry, token)
  expect(saved.id).not.toBe(entry.id)
  expect(saved).toStrictEqual({ ...entry, id: saved.id })
})

it('retains the ability to roll back the v1 review seeding step after metadata initialization', async () => {
  const { db } = await legacy(1, 2)
  db.close()
  const original = IDBObjectStore.prototype.add
  const spy = vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (this: IDBObjectStore, value, key) {
    if (this.name === 'reviews') throw Error('interrupted')
    return original.call(this, value, key)
  })
  await expect(meta()).rejects.toBeDefined()
  spy.mockRestore()
  const old = await read(indexedDB.open(name, 1))
  expect([...old.objectStoreNames]).toEqual(['entries'])
  old.close()
  expect((await queue('', now)).fresh).toBe(2)
})

it.each([0, 4])('upgrades v1 with %i entries into exact paired fresh reviews and one metadata key', async n => {
  const { db, rows } = await legacy(1, n)
  db.close()
  await transaction('readonly', async (entries, reviews, ctx) => {
    expect(entries.transaction.db.version).toBe(3)
    expect(await read(entries.getAll())).toStrictEqual(rows.entries)
    expect(await read(reviews.getAll())).toStrictEqual(rows.entries.map(row => ({
      id: row.id, language: row.language, schema: 1, scheduler: 'FSRS-6.0/ts-fsrs@5.4.2/defaults-v1',
      revision: 0, bucket: 2, at: row.created,
    })))
    expect(await read(ctx.store.getAllKeys())).toEqual(['state'])
    expect(ctx.meta).toStrictEqual({ instance: expect.stringMatching(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/), generation: 0, change: 0 })
  })
})

it('evicts ticket 1 at 513, consumes ticket 2 once and loses handles on worker reload', async () => {
  vi.resetModules()
  const worker = await import('../src/services/vocabularyRequest')
  const check = async () => ({ saved: false })
  const save = vi.fn(async () => ({ saved: true }))
  const tickets: string[] = []
  for (let i = 0; i < 513; i++) {
    const status = await worker.vocabularyAction('candidate', undefined, check)
    if (!('ticket' in status)) throw Error('No ticket')
    tickets.push(status.ticket)
  }
  await expect(worker.vocabularyAction('candidate', tickets[0], save)).rejects.toThrow('Select the word again')
  expect(save).not.toHaveBeenCalled()
  await worker.vocabularyAction('candidate', tickets[1], save)
  await expect(worker.vocabularyAction('candidate', tickets[1], save)).rejects.toThrow('Select the word again')
  vi.resetModules()
  const restarted = await import('../src/services/vocabularyRequest')
  await expect(restarted.vocabularyAction('candidate', tickets[512], save)).rejects.toThrow('Select the word again')
  expect(save).toHaveBeenCalledOnce()
  const fresh = await restarted.vocabularyAction('candidate', undefined, check)
  if (!('ticket' in fresh)) throw Error('No new ticket')
  await restarted.vocabularyAction('candidate', fresh.ticket, save)
  expect(save).toHaveBeenCalledTimes(2)
  expect(await listSaved()).toEqual([])
})
