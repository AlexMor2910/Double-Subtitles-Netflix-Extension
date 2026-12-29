import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { webcrypto } from 'node:crypto'
import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createEmptyCard, fsrs, Rating } from 'ts-fsrs'
import Review from '../entrypoints/options/Review.vue'
import * as service from '../src/services/review'
import { newReview, type Review as RecordState } from '../src/services/reviewState'
import { snapshot } from '../src/services/vocabulary'
import { read, removeSaved, saveEntry, transaction, captureIntent } from '../src/services/vocabularyStore'

const now = Date.UTC(2026, 5, 2)
let time = now
let app: ReturnType<typeof createApp>
let root: HTMLElement
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('crypto', webcrypto)
  time = now
  vi.spyOn(Date, 'now').mockImplementation(() => time)
  root = document.createElement('div')
  document.body.append(root)
  app = createApp(Review)
})
afterEach(() => {
  if (root.firstChild) app.unmount()
  root.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function seed(i: number, language = 'de', word = 'Ähre') {
  const row = await snapshot(language, 'a'.repeat(64), word, {
    word, pos: 'noun', source: 'https://en.wiktionary.org/wiki/' + word, tags: [],
    senses: [{ definitions: ['meaning ' + i], tags: [], translations: [] },
      { definitions: ['other sense'], tags: [], translations: [{ word: 'Español', tags: [], sense: null }] }],
  })
  const intent = await captureIntent()
  vi.spyOn(crypto, 'randomUUID').mockReturnValueOnce(`a0000000-0000-4000-8000-${String(i).padStart(12, '0')}`)
  return saveEntry(row, intent)
}

function stores() {
  return transaction('readonly', async (entries, reviews) => {
    const db = entries.transaction.db
    expect([...db.objectStoreNames]).toEqual(['entries', 'recoveryMeta', 'reviews'])
    expect(db.version).toBe(3)
    return { entries: await read(entries.getAll()), reviews: await read<RecordState[]>(reviews.getAll()) }
  })
}

function button(label: string) {
  return [...root.querySelectorAll('button')].find(b => b.textContent!.includes(label))!
}
function totals(selector: string) {
  return [...root.querySelectorAll(selector + ' dd')].map(el => el.textContent)
}

// Observe real service promises, including the queue read launched after a commit.
async function mount() {
  const queues = vi.spyOn(service, 'queue')
  const rates = vi.spyOn(service, 'rate')
  async function settle() {
    await queues.mock.results.at(-1)!.value
    await nextTick()
    await nextTick()
  }
  async function answer(label: string) {
    button('Reveal answer').click()
    await nextTick()
    button(label).click()
    await rates.mock.results.at(-1)!.value
    await settle()
  }
  app.mount(root)
  await settle()
  return { queues, rates, settle, answer }
}

it('reviews mixed schedules through Vue and real transactions, preserving snapshots and unrelated schedules', async () => {
  const rows = []
  for (let i = 1; i <= 5; i++) rows.push(await seed(i))
  await seed(6, 'es', 'Árbol')
  await seed(7, 'en', 'Tree')
  const fresh = rows.map(newReview)
  const old = now - 30 * 86400000
  const learning = service.preview(fresh[0]!, now - 60000)[0]!.next
  const mature = service.preview(fresh[1]!, old)[3]!.next
  const lapse = service.preview(service.preview(fresh[2]!, old)[3]!.next, now - 600000)[0]!.next
  const future = service.preview(fresh[4]!, now)[3]!.next
  await transaction('readwrite', async (_, reviews) => {
    for (const record of [learning, mature, lapse, future]) reviews.put(record)
  })
  const before = await stores()
  const { settle, rates } = await mount()
  expect(totals('.stats')).toEqual(['1', '2', '3'])
  const filter = root.querySelector('select')!
  filter.value = 'de'
  filter.dispatchEvent(new Event('change'))
  await settle()
  expect(totals('.stats')).toEqual(['1', '2', '1'])
  root.querySelector<HTMLInputElement>('input[value="10"]')!.click()
  button('Start review').click()
  await settle()
  const expected = [...before.reviews]
  for (const [index, id] of [1, 3, 2, 4].entries()) {
    expect(root.querySelector('#review-word')!.textContent).toBe('Ähre')
    expect(root.querySelector('.definition')).toBeNull()
    expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe(String(index))
    button('Reveal answer').click()
    await nextTick()
    expect(root.querySelectorAll('.definition')).toHaveLength(2)
    expect(root.textContent).toContain('meaning ' + id)
    expect(root.textContent).toContain('Español')
    if (!index) {
      button('Refresh intervals').click()
      await nextTick()
      expect(await stores()).toEqual(before)
    }
    const choice = service.preview(expected[id - 1]!, time)[3]!
    expect(button('Easy').querySelector('strong')!.textContent).toBe(choice.interval)
    button('Easy').click()
    button('Hard').click()
    await rates.mock.results.at(-1)!.value
    await settle()
    expected[id - 1] = choice.next
  }
  expect(rates).toHaveBeenCalledTimes(4)
  expect(totals('.distribution')).toEqual(['0', '0', '0', '4'])
  expect(totals('.stats')).toEqual(['4 / 10', '4'])
  expect(root.textContent).toContain('selected language')
  expect(await stores()).toEqual({ entries: before.entries, reviews: expected })
  button('Back to review dashboard').click()
  await settle()
  expect(totals('.stats')).toEqual(['0', '0', '0'])
  expect(await stores()).toEqual({ entries: before.entries, reviews: expected })
})

it.each([10, 20, 50])('honors the %i cap with a real learning repeat and rechecks restart eligibility', async limit => {
  for (let i = 1; i <= limit; i++) await seed(i)
  const { settle, answer, rates } = await mount()
  expect(root.querySelector<HTMLInputElement>('input:checked')!.value).toBe('20')
  if (limit !== 20) root.querySelector<HTMLInputElement>('input[value="' + limit + '"]')!.click()
  button('Start review').click()
  await settle()
  await answer('Again')
  const repeat = (await stores()).reviews[0]!
  expect(repeat.at).toBe(now + 60000)
  time = repeat.at
  await answer('Easy')
  expect(root.querySelector('.definition')).toBeNull()
  for (let i = 2; i < limit; i++) await answer('Easy')
  expect(rates.mock.calls[2]!.slice(0, 2)).toEqual([repeat.id, 1])
  expect(totals('.stats')).toEqual([limit + ' / ' + limit, String(limit - 1)])
  expect(totals('.distribution')).toEqual(['1', '0', '0', String(limit - 1)])
  expect(rates).toHaveBeenCalledTimes(limit)
  const last = (await service.queue('', time)).item!.review
  await service.rate(last.id, 0, Rating.Easy, time, await captureIntent())
  button('Start another session').click()
  await settle()
  expect(root.querySelector('h1')!.textContent).toBe('Review vocabulary')
  expect(root.querySelector('.distribution')).toBeNull()
  expect(totals('.stats')).toEqual(['0', '0', '0'])
}, 30000)

it.each(['rate', 'delete'])('rejects a stale displayed card after a concurrent %s and recovers without phantom progress', async action => {
  const entry = await seed(1)
  const { settle, rates } = await mount()
  button('Start review').click()
  await settle()
  button('Reveal answer').click()
  await nextTick()
  if (action === 'rate') await service.rate(entry.id, 0, Rating.Good, time, await captureIntent())
  else await removeSaved(entry.id, await captureIntent())
  const current = await stores()
  button('Easy').click()
  await expect(rates.mock.results.at(-1)!.value).rejects.toThrow(action === 'rate' ? /changed/ : /removed/)
  await nextTick()
  expect(root.querySelector('[role=alert]')).not.toBeNull()
  expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('0')
  button('Reload queue').click()
  await settle()
  expect(totals('.stats')).toEqual(['0 / 20', '0'])
  expect(await stores()).toEqual(current)
})

it('preserves a genuine commit through an injected read failure and a fresh connection', async () => {
  const row = await seed(1)
  const { settle, queues, rates } = await mount()
  button('Start review').click()
  await settle()
  button('Reveal answer').click()
  await nextTick()
  queues.mockRejectedValueOnce(Error('synthetic read failure'))
  button('Good').click()
  const saved = await rates.mock.results[0]!.value
  await expect(queues.mock.results.at(-1)!.value).rejects.toThrow('synthetic read failure')
  await nextTick()
  expect(root.querySelector('[role=alert]')!.textContent).toContain('Storage')
  expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('1')
  expect(saved).toEqual(service.preview(newReview(row), time)[2]!.next)
  expect(await stores()).toEqual({ entries: [row], reviews: [saved] })
  button('Reload queue').click()
  await settle()
  expect(totals('.distribution')).toEqual(['0', '0', '1', '0'])
  expect(rates).toHaveBeenCalledTimes(1)
  expect(await stores()).toEqual({ entries: [row], reviews: [saved] })
})

it.each(['start', 'reload'])('ignores a delayed %s result and deferred focus after navigation', async stage => {
  await seed(1)
  await seed(2)
  const { settle, queues, rates } = await mount()
  const result = await service.queue('', time)
  if (stage === 'reload') {
    button('Start review').click()
    await settle()
    button('Reveal answer').click()
    await nextTick()
  }
  let release!: (value: typeof result) => void
  const pending = new Promise<typeof result>(resolve => { release = resolve })
  queues.mockReturnValueOnce(pending)
  if (stage === 'start') button('Start review').click()
  else {
    button('Easy').click()
    await rates.mock.results[0]!.value
  }
  await nextTick()
  expect(queues.mock.results.at(-1)!.value).toBe(pending)
  if (stage === 'start') {
    app.unmount()
    app = createApp(Review)
    app.mount(root)
  } else button('Exit session').click()
  await settle()
  button('Start review').click()
  await settle()
  button('Reveal answer').click()
  await nextTick()
  const focus = document.activeElement
  release(result)
  await pending
  await nextTick()
  expect(document.activeElement).toBe(focus)
  expect(root.textContent).toContain(stage === 'start' ? 'meaning 1' : 'meaning 2')
  expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('0')
})

it('keeps the previous valid state when grade spacing exceeds the configured interval cap', async () => {
  const engine = fsrs()
  expect(engine.parameters).toMatchObject({
    maximum_interval: 36500, request_retention: .9, enable_fuzz: false,
    learning_steps: ['1m', '10m'], relearning_steps: ['10m'],
  })
  expect(engine.parameters.w).toHaveLength(21)
  let direct = createEmptyCard(new Date(now))
  let record = newReview(await seed(1))
  for (const days of [8, 66, 397, 1875, 7265, 23933]) {
    time = direct.due.getTime()
    direct = engine.next(direct, direct.due, Rating.Easy).card
    record = await service.rate(record.id, record.revision, Rating.Easy, time, await captureIntent())
    expect(record.memory!.scheduled_days).toBe(days)
    expect(record.at).toBe(direct.due.getTime())
  }
  const options = engine.repeat(direct, direct.due)
  expect(service.grades.map(g => options[g].card.scheduled_days)).toEqual([0, 36500, 36501, 36502])
  expect(() => service.preview(record, record.at)).toThrow(/Invalid review state/)
  await expect(service.rate(record.id, record.revision, Rating.Easy, record.at, await captureIntent(), () => record.at)).rejects.toThrow(/Invalid review state/)
  expect((await stores()).reviews).toEqual([record])
})
