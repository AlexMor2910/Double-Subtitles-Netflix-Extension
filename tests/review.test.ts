// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs'
import { checked, grades, preview, queue, rate } from '../src/services/review'
import { newReview, type Review } from '../src/services/reviewState'
import { snapshot, type SavedEntry } from '../src/services/vocabulary'
import { listSaved, read, removeSaved, saveEntry, transaction, captureIntent } from '../src/services/vocabularyStore'

const start = Date.parse('2026-03-08T06:59:30Z')
async function word(lemma = 'gehen', language = 'de', time = start) {
  const entry = await snapshot(language, 'a'.repeat(64), lemma, {
    word: lemma, pos: 'verb', senses: [{ tags: [], definitions: ['to go'], translations: [] }],
    source: 'https://en.wiktionary.org/wiki/' + lemma, tags: [],
  })
  return { ...entry, created: time, updated: time }
}
async function legacy(entries: SavedEntry[]) {
  const req = indexedDB.open('personal-vocabulary', 1)
  req.onupgradeneeded = () => {
    const s = req.result.createObjectStore('entries', { keyPath: 'id' })
    s.createIndex('identity','identity',{ unique: true })
    for (const entry of entries) s.add(entry)
  }
  return read(req)
}
const lookup = (id: string): Promise<Review> => transaction('readonly', async (_, store) => read(store.get(id)))
it('accepts the exact 30 second boundary after rejecting a later attempt without writing', async () => {
  const r = newReview(await saveEntry(await word(), await captureIntent()))
  const expected = preview(r, start).find(choice => choice.grade === Rating.Hard)!.next
  await expect(rate(r.id, 0, Rating.Hard, start, await captureIntent(), () => start + 30001)).rejects.toThrow(/expired/)
  expect(await lookup(r.id)).toEqual(r)
  expect(await rate(r.id, 0, Rating.Hard, start, await captureIntent(), () => start + 30000)).toEqual(expected)
  expect(await lookup(r.id)).toEqual(expected)
})
it('leaves the saved snapshot and memory untouched through recall and preview refresh', async () => {
  const entry = await saveEntry(await word(), await captureIntent())
  const progress = await submit(newReview(entry), start)
  const card = (await queue('de', progress.at)).item!
  preview(card.review, progress.at)
  preview(card.review, progress.at + 31000)
  expect(await listSaved()).toEqual([entry])
  expect(await lookup(entry.id)).toEqual(progress)
  expect(card.review).toEqual(progress)
})
const submit = async (r: Review, at: number, grade = Rating.Good as (typeof grades)[number]) => rate(r.id, r.revision, grade, at, await captureIntent(), () => at + 500)
beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()))
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

it('matches the pinned scheduler for all previews through learning, review, a lapse and relearning', async () => {
  const engine = fsrs()
  let expected = createEmptyCard(new Date(start))
  const saved = await saveEntry(await word(), await captureIntent())
  let current = await lookup(saved.id)
  const states = new Set([expected.state])
  for (const grade of [Rating.Good, Rating.Good, Rating.Easy, Rating.Good, Rating.Again, Rating.Hard, Rating.Good, Rating.Good] as const) {
    const now = expected.due.getTime()
    expect((await queue('',now)).item?.review).toEqual(current)
    const choices = preview(current, now)
    for (const choice of choices) {
      const direct = engine.next(expected, new Date(now), choice.grade).card
      expect({ ...choice.next.memory, due: new Date(choice.next.at), last_review: new Date(choice.next.memory!.last_review) }).toEqual(direct)
      expect(choice.interval.length).toBeGreaterThan(0)
    }
    expect(await lookup(saved.id)).toEqual(current)
    expected = engine.next(expected, new Date(now), grade).card
    states.add(expected.state)
    current = await submit(current, now, grade)
    expect(current).toEqual(choices.find(c => c.grade === grade)!.next)
    expect(checked(JSON.parse(JSON.stringify(current)))).toEqual(current)
    expect((await queue('', current.at - 1)).next).toBe(current.at)
  }
  expect(states).toEqual(new Set([State.New,State.Learning,State.Review,State.Relearning]))
  expect(current.memory!.lapses).toBe(1)
  expect(await listSaved()).toEqual([saved])
})

it('migrates v1 exactly once, retaining UUIDs, snapshot data and the unique identity index', async () => {
  const a = await word()
  const db = await legacy([a])
  db.onversionchange = () => db.close()
  expect((await queue('', start)).item).toEqual({ entry: a, review: newReview(a), intent: await captureIntent() })
  expect(await saveEntry({ ...a, id: crypto.randomUUID() }, await captureIntent())).toEqual(a)
  expect(await listSaved()).toEqual([a])
  expect((await queue('',start)).fresh).toBe(1)
  await saveEntry(await word('ir','es'), await captureIntent())
  expect((await queue('',start)).fresh).toBe(2)
})

it('rolls back an interrupted upgrade without changing version one', async () => {
  const a = await word()
  const db = await legacy([a])
  db.close()
  vi.spyOn(IDBObjectStore.prototype,'add').mockImplementationOnce(() => { throw Error('interrupted') })
  await expect(queue('',start)).rejects.toBeDefined()
  const prior = await read(indexedDB.open('personal-vocabulary',1))
  expect(prior.objectStoreNames.contains('reviews')).toBe(false)
  expect(await read(prior.transaction('entries').objectStore('entries').get(a.id))).toEqual(a)
  prior.close()
  expect((await queue('',start)).fresh).toBe(1)
})

it('prioritizes learning and relearning before reviews and new cards across languages', async () => {
  const a = newReview(await saveEntry(await word('a'), await captureIntent()))
  const b = newReview(await saveEntry(await word('b','es'), await captureIntent()))
  const c = newReview(await saveEntry(await word('c'), await captureIntent()))
  const d = newReview(await saveEntry(await word('d','en'), await captureIntent()))
  const review = await submit(a,start,Rating.Easy)
  const other = await submit(b,start,Rating.Easy)
  const lapse = await submit(other,other.at,Rating.Again)
  const learning = await submit(c,start,Rating.Again)
  expect((await queue('', learning.at-1)).item?.review).toEqual(d)
  expect((await queue('', learning.at)).item?.review).toEqual(learning)
  expect((await queue('es',lapse.at-1)).item).toBeUndefined()
  expect((await queue('',lapse.at)).due).toBe(3)
  await removeSaved(c.id, await captureIntent())
  expect((await queue('',lapse.at)).item?.review).toEqual(lapse)
  await removeSaved(b.id, await captureIntent())
  expect((await queue('',lapse.at)).item?.review).toEqual(review)
  expect((await queue('en',lapse.at)).item?.review).toEqual(d)
})

it('breaks equal new-card times by UUID and handles empty queues', async () => {
  expect((await queue('',start)).item).toBeUndefined()
  const ids = vi.spyOn(crypto, 'randomUUID')
  const first = await word('b')
  const second = await word('a')
  ids.mockReturnValueOnce('b0000000-0000-4000-8000-000000000000').mockReturnValueOnce('a0000000-0000-4000-8000-000000000000')
  await saveEntry({ ...first, id: 'b0000000-0000-4000-8000-000000000000' }, await captureIntent())
  await saveEntry({ ...second, id: 'a0000000-0000-4000-8000-000000000000' }, await captureIntent())
  expect((await queue('',start)).item?.entry.id).toBe('a0000000-0000-4000-8000-000000000000')
})

it('aborts a new vocabulary write if its review cannot be created', async () => {
  await listSaved()
  const add = IDBObjectStore.prototype.add
  vi.spyOn(IDBObjectStore.prototype,'add').mockImplementation(function (this: IDBObjectStore, value: unknown) {
    if (this.name === 'reviews') throw Error('no space')
    return add.call(this,value)
  })
  await expect(saveEntry(await word(), await captureIntent())).rejects.toThrow('no space')
  expect(await listSaved()).toEqual([])
})

it('does not reset a scheduler version that cannot be read', async () => {
  const a = await saveEntry(await word(), await captureIntent())
  const future = { ...newReview(a), scheduler: 'unknown' }
  await transaction('readwrite',async (_,store) => read(store.put(future)))
  await expect(queue('',start)).rejects.toThrow(/Unsupported/)
  expect(await lookup(a.id)).toEqual(future)
})

it('commits once across concurrent connections and rejects stale retries', async () => {
  const r = newReview(await saveEntry(await word(), await captureIntent()))
  const results = await Promise.allSettled([submit(r,start),submit(r,start,Rating.Easy)])
  expect(results.filter(x => x.status === 'fulfilled')).toHaveLength(1)
  await expect(submit(r,start)).rejects.toThrow(/changed/)
  expect((await lookup(r.id)).revision).toBe(1)
})

it('keeps the prior state after interruption and rejects stale, invalid or premature ratings', async () => {
  const r = newReview(await saveEntry(await word(), await captureIntent()))
  const put = IDBObjectStore.prototype.put
  vi.spyOn(IDBObjectStore.prototype,'put').mockImplementationOnce(function (this: IDBObjectStore, value: unknown) {
    const req = put.call(this,value)
    this.transaction.abort()
    return req
  })
  await expect(submit(r,start)).rejects.toBeDefined()
  expect(await lookup(r.id)).toEqual(r)
  await expect(rate(r.id,0,Rating.Good,start, await captureIntent(),() => start + 30001)).rejects.toThrow(/expired/)
  await expect(rate(r.id,0,Rating.Good,start, await captureIntent(),() => start - 1)).rejects.toThrow(/expired/)
  await expect(submit(r,start,9 as Rating.Good)).rejects.toThrow(/rating/)
  const learned = await submit(r,start)
  await expect(submit(learned,learned.at-1)).rejects.toThrow(/due/)
  expect(() => checked({ ...learned, scheduler: 'future' })).toThrow(/Unsupported/)
  expect(() => checked({ ...learned, memory: { ...learned.memory!, stability: NaN } })).toThrow(/Invalid/)
})

it('removes progress atomically and never restores a deleted card after resaving', async () => {
  const r = newReview(await saveEntry(await word(), await captureIntent()))
  const current = await submit(r,start)
  const del = IDBObjectStore.prototype.delete
  vi.spyOn(IDBObjectStore.prototype,'delete').mockImplementation(function (this: IDBObjectStore, key: IDBValidKey | IDBKeyRange) {
    if (this.name === 'reviews') throw Error('failed delete')
    return del.call(this,key)
  })
  await expect(removeSaved(r.id, await captureIntent())).rejects.toThrow()
  expect(await listSaved()).toHaveLength(1)
  expect(await lookup(r.id)).toEqual(current)
  vi.restoreAllMocks()
  await removeSaved(r.id, await captureIntent())
  expect(await lookup(r.id)).toBeUndefined()
  await expect(submit(current,current.at)).rejects.toThrow(/removed/)
  const next = await saveEntry(await word(), await captureIntent())
  expect(next.id).not.toBe(r.id)
  expect(await lookup(next.id)).toEqual(newReview(next))
})

it('counts only eligible cards at inclusive boundaries without changing either store', async () => {
  expect(await queue('', start)).toMatchObject({ hasVocabulary: false, learning: 0, review: 0, fresh: 0 })
  const a = newReview(await saveEntry(await word(), await captureIntent()))
  expect(await queue('', start-1)).toMatchObject({ hasVocabulary: true, learning: 0, review: 0, fresh: 1 })
  const mature = await submit(a, start, Rating.Easy)
  expect(await queue('', mature.at-1)).toMatchObject({ review: 0, due: 0, fresh: 0, next: mature.at })
  expect(await queue('', mature.at)).toMatchObject({ review: 1, due: 1, learning: 0, fresh: 0 })
  const b = newReview(await saveEntry(await word('ir','es'), await captureIntent()))
  const other = await submit(b, start, Rating.Easy)
  const lapse = await submit(other, other.at, Rating.Again)
  const c = newReview(await saveEntry(await word('laufen'), await captureIntent()))
  const learning = await submit(c, start, Rating.Again)
  await saveEntry(await word('go','en'), await captureIntent())
  const records = () => transaction('readonly', (entries, reviews) =>
    Promise.all([read(entries.getAll()), read(reviews.getAll())]))
  const before = await records()
  expect((await queue('de', learning.at-1)).learning).toBe(0)
  expect((await queue('de', learning.at)).learning).toBe(1)
  expect((await queue('es', lapse.at-1)).learning).toBe(0)
  expect(await queue('es', lapse.at)).toMatchObject({ learning: 1, review: 0, fresh: 0 })
  expect(await queue('de', lapse.at)).toMatchObject({ learning: 1, review: 1, fresh: 0 })
  expect(await queue('en', lapse.at)).toMatchObject({ learning: 0, review: 0, fresh: 1 })
  expect(await queue('', lapse.at)).toMatchObject({ learning: 2, review: 1, fresh: 1, due: 3 })
  expect(await records()).toEqual(before)
})

it('sees changes committed between dashboard and start reads', async () => {
  const entry = await saveEntry(await word(), await captureIntent())
  expect((await queue('es', start)).hasVocabulary).toBe(true)
  const current = (await queue('de', start)).item!.review
  await submit(current, start)
  expect((await queue('de', start+1000)).item).toBeUndefined()
  await removeSaved(entry.id, await captureIntent())
  expect(await queue('de', start+1000)).toMatchObject({ item: undefined, hasVocabulary: false })
})
