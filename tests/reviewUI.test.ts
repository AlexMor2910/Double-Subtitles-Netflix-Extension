import { afterEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { Rating } from 'ts-fsrs'
import Review from '../entrypoints/options/Review.vue'
import { preview, queue, rate, ReviewError } from '../src/services/review'
import { newReview } from '../src/services/reviewState'
import type { SavedEntry } from '../src/services/vocabulary'

vi.mock('../src/services/review', async importOriginal => {
  const service = await importOriginal<typeof import('../src/services/review')>()
  return { ...service, preview: vi.fn(service.preview), queue: vi.fn(), rate: vi.fn() }
})
const entry: SavedEntry = {
  schema: 1, id: 'a0000000-0000-4000-8000-000000000000', identity: 'a'.repeat(64), language: 'de', lemma: 'gehen', encountered: 'ging',
  pos: 'verb', tags: [], source: 'article', attribution: 'Contributors', license: 'license',
  version: 'v', created: 1, updated: 1, analyses: ['past'],
  senses: [{ tags: [], definitions: ['to go'], translations: [{ word: 'walk', tags: [], sense: null }] }],
}
const intent = { instance: crypto.randomUUID(), generation: 0 }
const review = newReview(entry)

it('renders snapshot text, definitions and attribution without creating elements', async () => {
  const text = '<img src=x onerror="throw 1">'
  const hostile = { ...entry, lemma: text, attribution: text, senses: [{ ...entry.senses[0]!, definitions: [text] }] }
  vi.mocked(queue).mockResolvedValue({ ...available, item: { intent, entry: hostile, review } })
  await mount()
  await click('Start review')
  expect(root.textContent).toContain(text)
  await click('Reveal answer')
  expect(root.textContent!.split(text).length).toBeGreaterThanOrEqual(4)
  expect(root.querySelector('img')).toBeNull()
})
const available = { learning: 0, review: 0, hasVocabulary: true, due: 0, fresh: 1, next: undefined, item: { intent, entry, review } }
const empty = { learning: 0, review: 0, hasVocabulary: true, due: 0, fresh: 0, next: undefined, item: undefined }
const saved = preview(review,1000)[0]!.next

function expectProgress(done: number, limit: number) {
  const bar = root.querySelector('[role=progressbar]')!
  expect(bar.getAttribute('aria-label')).toBe('Presentations completed')
  expect(bar.getAttribute('aria-valuemin')).toBe('0')
  expect(bar.getAttribute('aria-valuenow')).toBe(String(done))
  expect(bar.getAttribute('aria-valuemax')).toBe(String(limit))
  expect(bar.parentElement!.textContent).toContain(`${done} / ${limit} presentations completed · ${100 * done / limit}%`)
  expect(bar.querySelector('span')!.style.width).toBe(100 * done / limit + '%')
}

function expectSummary(done: number, limit: number, unique: number, counts: number[]) {
  const stats = root.querySelector('dl.stats')!
  expect(Array.from(stats.querySelectorAll('dt'), el => el.textContent)).toEqual(['Presentations completed', 'Unique vocabulary entries reviewed'])
  expect(Array.from(stats.querySelectorAll('dd'), el => el.textContent)).toEqual([done + ' / ' + limit, String(unique)])
  const list = root.querySelector('dl[aria-labelledby="breakdown"]')!
  expect(Array.from(list.querySelectorAll('dt'), el => el.textContent)).toEqual(['Again', 'Hard', 'Good', 'Easy'])
  expect(Array.from(list.querySelectorAll('dd'), el => Number(el.textContent))).toEqual(counts)
  expect(counts.reduce((a, b) => a + b)).toBe(done)
  expect(unique).toBeLessThanOrEqual(done)
  expect(root.querySelector('[role=progressbar]')).toBeNull()
}

async function answer(label: string) {
  await click('Reveal answer')
  await click(label)
  await flush()
}
let app: ReturnType<typeof createApp>
let root: HTMLElement
async function flush() {
  await Promise.resolve()
  await nextTick()
  await nextTick()
}
async function mount() {
  root = document.createElement('div')
  document.body.append(root)
  app = createApp(Review)
  app.mount(root)
  await flush()
}
function button(label: string) {
  const found = Array.from(root.querySelectorAll('button')).find(el => el.textContent?.includes(label))
  if (!found) throw Error('Button missing ' + label)
  return found
}
async function click(label: string) {
  button(label).click()
  await flush()
}
function key(key: string, init: KeyboardEventInit = {}, target = document.activeElement!, prevented = false) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key, ...init })
  if (prevented) event.preventDefault()
  target.dispatchEvent(event)
  return event.defaultPrevented
}

it.each([
  ['1', Rating.Again], ['2', Rating.Hard], ['3', Rating.Good], ['4', Rating.Easy],
] as const)('routes %s through the displayed preview and blocks competing submissions', async (digit, grade) => {
  vi.spyOn(Date, 'now').mockReturnValue(1000)
  vi.mocked(queue).mockResolvedValue(available)
  let commit!: (result: typeof saved) => void
  vi.mocked(rate).mockReturnValueOnce(new Promise(resolve => { commit = resolve }))
  await mount()
  expect(key(' ', {}, root.querySelector('h1')!)).toBe(false)
  await click('Start review')
  expect(button('Reveal answer').getAttribute('aria-keyshortcuts')).toBe('Space')
  expect(key(digit)).toBe(false)
  expect(key(' ')).toBe(true)
  key(digit)
  await flush()
  expect(key(' ')).toBe(false)
  expect(preview).toHaveBeenCalledTimes(1)
  expect(rate).not.toHaveBeenCalled()
  const control = button(Rating[grade])
  expect(control.getAttribute('aria-keyshortcuts')).toBe(digit)
  expect(control.querySelector('kbd')?.textContent).toBe(digit)
  const choice = vi.mocked(preview).mock.results[0]!.value.find((c: { grade: number }) => c.grade === grade)
  expect(control.querySelector('strong')?.textContent).toBe(choice.interval)
  key(digit, { code: digit === '4' ? 'Numpad4' : 'Digit' + digit })
  key(digit)
  key('2')
  button('Easy').click()
  await flush()
  expect(rate).toHaveBeenCalledExactlyOnceWith(entry.id, 0, grade, 1000, intent)
  expect(root.querySelectorAll('[data-rating]:disabled')).toHaveLength(4)
  expect(root.querySelector('[aria-keyshortcuts]')).toBeNull()
  expect(control.textContent).toContain('Saving')
  expect(root.textContent).toContain('to go')
  expect(document.activeElement?.textContent).toBe('How well did you remember?')
  vi.mocked(queue).mockResolvedValue(empty)
  commit(choice.next)
  await flush()
  await flush()
  expectSummary(1, 20, 1, [1, 2, 3, 4].map(n => Number(n === grade)))
  expect(document.activeElement).toBe(root.querySelector('h1'))
  key(' ')
  key('3')
  expect(rate).toHaveBeenCalledTimes(1)
})

it('leaves modified, composing, repeated, prevented, interactive and modal events alone', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  await mount()
  await click('Start review')
  const section = root.querySelector('section')!
  for (const action of [' ', '3']) {
    for (const init of [{ ctrlKey: true }, { altKey: true }, { shiftKey: true }, { metaKey: true }, { isComposing: true }, { repeat: true }]) {
      expect(key(action, init)).toBe(false)
    }
    key(action, {}, document.activeElement!, true)
    for (const other of ['Tab', 'Enter', '0', '5', 'End', 'g']) expect(key(other, { code: 'Digit3' })).toBe(false)
    for (const tag of ['input','textarea','select','a','button','summary','div']) {
      const el = document.createElement(tag)
      if (tag === 'div') el.setAttribute('contenteditable', 'true')
      section.append(el)
      expect(key(action, {}, el)).toBe(false)
      el.remove()
    }
    const modal = document.createElement('dialog')
    modal.open = true
    root.append(modal)
    expect(key(action)).toBe(false)
    modal.remove()
    expect(rate).not.toHaveBeenCalled()
    if (action === ' ') {
      expect(preview).not.toHaveBeenCalled()
      button('Reveal answer').focus()
      expect(key(' ')).toBe(false)
      await click('Reveal answer')
    }
  }
  button('Good').focus()
  expect(key(' ')).toBe(false)
  expect(key('3')).toBe(false)
  expect(rate).not.toHaveBeenCalled()
  await click('Exit session')
  expect(key(' ')).toBe(false)
  expect(preview).toHaveBeenCalledTimes(1)
})

it('requires a new action after keyboard expiry and isolates a repeated card from stale clicks', async () => {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1000)
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockRejectedValueOnce(new ReviewError('Preview expired. Refresh intervals before rating.')).mockResolvedValue(saved)
  await mount()
  await click('Start review')
  key(' ')
  await flush()
  clock.mockReturnValue(31001)
  key('1')
  await flush()
  expect(document.activeElement).toBe(root.querySelector('[role=alert]'))
  expect(root.textContent).toContain('1 of 20')
  expect(button('Again').disabled).toBe(false)
  await click('Refresh intervals')
  expect(rate).toHaveBeenCalledTimes(1)
  expect(root.textContent).toContain('Intervals refreshed')
  const old = button('Again')
  vi.mocked(queue).mockResolvedValue({ ...available, item: { intent, entry, review: saved } })
  old.click()
  key('4')
  await flush()
  await flush()
  expect(rate).toHaveBeenCalledTimes(2)
  expect(rate).toHaveBeenLastCalledWith(entry.id, 0, Rating.Again, 31001, intent)
  expect(root.textContent).toContain('2 of 20')
  clock.mockReturnValue(saved.at)
  key('3')
  expect(key(' ')).toBe(true)
  await flush()
  old.click()
  expect(rate).toHaveBeenCalledTimes(2)
  key('2')
  expect(rate).toHaveBeenLastCalledWith(entry.id, saved.revision, Rating.Hard, saved.at, intent)
  await flush()
})
afterEach(() => {
  app.unmount()
  root.remove()
  vi.resetAllMocks()
  vi.restoreAllMocks()
})

it('keeps sense data and attribution out of the recall DOM and focuses the revealed heading', async () => {
  const lemma = 'Überraschung'.repeat(12)
  const long = 'a long definition '.repeat(150) + 'end'
  const word = { ...entry, lemma, tags: ['lexical'], translations: [{ word: 'acción', sense: 'context', tags: ['regional'] }],
    senses: [...entry.senses, { tags: ['figurative'], definitions: ['second meaning', long], translations: [] }] }
  vi.mocked(queue).mockResolvedValue({ ...available, item: { intent, entry: word, review } })
  await mount()
  await click('Start review')
  const surface = root.querySelector('.flashcard')!
  expect(surface.querySelector('bdi[lang=de]')?.textContent).toBe(lemma)
  expect(surface.textContent).toContain('German')
  expect(surface.textContent).toContain('verb')
  const hidden = ['to go','walk','ging','lexical','past','acción','context','regional','figurative','second meaning',long,'Contributors']
  for (const field of hidden) expect(surface.outerHTML).not.toContain(field)
  expect(root.querySelector('[data-rating]')).toBeNull()
  const reveal = button('Reveal answer')
  reveal.click()
  reveal.click()
  await flush()
  expect(preview).toHaveBeenCalledTimes(1)
  expect(document.activeElement).toBe(surface.querySelector('h3'))
  expect(surface.querySelectorAll('li')).toHaveLength(2)
  for (const field of [...hidden, lemma]) expect(surface.textContent).toContain(field)
  expect(rate).not.toHaveBeenCalled()
})

it.each([['es','¡Qué alegría!','Spanish'], ['en','take care','English']])('handles sparse %s prompts without placeholders', async (language, lemma, label) => {
  const word = { ...entry, language, lemma, pos: '', analyses: [], senses: [{ tags: [], definitions: ['meaning'], translations: [] }] }
  vi.mocked(queue).mockResolvedValue({ ...available, item: { intent, entry: word, review: newReview(word) } })
  await mount()
  await click('Start review')
  expect(root.querySelector('h2 bdi')?.textContent).toBe(lemma)
  expect(root.querySelector('.language')?.textContent).toBe(label)
  expect(root.querySelectorAll('.badge')).toHaveLength(1)
  await click('Reveal answer')
  expect(root.querySelector('.translation')).toBeNull()
  expect(root.querySelector('.definition')?.textContent).toBe('meaning')
})

it('retries a failed preview and never pairs old choices with a failed refresh timestamp', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(100000)
  vi.mocked(queue).mockResolvedValue(available)
  const fail = () => { throw Error('calculation') }
  vi.mocked(preview).mockImplementationOnce(fail)
  await mount()
  await click('Start review')
  await click('Reveal answer')
  expect(root.querySelector('[role=alert]')).toBeTruthy()
  expect(root.textContent).not.toContain('to go')
  expect(root.querySelector('[data-rating]')).toBeNull()
  await click('Reveal answer')
  now.mockReturnValue(131000)
  vi.mocked(preview).mockImplementationOnce(fail)
  await click('Refresh intervals')
  vi.mocked(rate).mockRejectedValueOnce(new ReviewError('Preview expired. Refresh intervals before rating.'))
  await click('Good')
  expect(rate).toHaveBeenLastCalledWith(review.id, 0, expect.any(Number), 100000, intent)
  expect(root.textContent).toContain('Preview expired')
  expectProgress(0, 20)
  expect(root.textContent).toContain('1 of 20')
  await click('Refresh intervals')
  expectProgress(0, 20)
  expect(preview).toHaveBeenLastCalledWith(review, 131000)
  expect(root.querySelector('[role=alert]')).toBeNull()
})

it('discards the previous answer when the next saved sense has the same prompt', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(1000)
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  await click('Start review')
  await click('Reveal answer')
  const other = { ...entry, id: 'b0000000-0000-4000-8000-000000000000', identity: 'b'.repeat(64),
    senses: [{ tags: [], definitions: ['to work'], translations: [] }] }
  vi.mocked(queue).mockResolvedValue({ ...available, item: { intent, entry: other, review: newReview(other) } })
  await click('Again')
  await flush()
  expect(root.querySelector('h2')?.textContent).toBe(entry.lemma)
  expect(root.textContent).not.toContain('to work')
  expect(root.textContent).not.toContain('to go')
  expect(root.querySelector('[data-rating]')).toBeNull()
  await click('Reveal answer')
  expect(root.textContent).toContain('to work')
  expect(root.textContent).not.toContain('walk')
  expect(preview).toHaveBeenLastCalledWith(newReview(other), 1000)
})

it('resets the same UUID on repeat and starts a fresh session concealed', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1000)
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  await click('Start review')
  const old = button('Reveal answer')
  await click('Reveal answer')
  vi.mocked(queue).mockResolvedValue({ ...available, fresh: 0, learning: 1, due: 1, item: { intent, entry, review: saved } })
  now.mockReturnValue(saved.at)
  await click('Again')
  await flush()
  expect(root.textContent).toContain('2 of 20')
  expect(document.activeElement).toBe(root.querySelector('h1'))
  old.click()
  await flush()
  expect(root.textContent).not.toContain('to go')
  expect(root.querySelector('.ratings')).toBeNull()
  await click('Reveal answer')
  expect(preview).toHaveBeenLastCalledWith(saved, saved.at)
  await click('Exit session')
  await click('Start review')
  expect(root.textContent).not.toContain('to go')
  expect(root.querySelector('.ratings')).toBeNull()
})

it('keeps a late failure from stealing focus or changing a replacement session', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  let reject!: (reason: Error) => void
  vi.mocked(rate).mockReturnValueOnce(new Promise((_, fail) => { reject = fail }))
  await mount()
  await click('Start review')
  key(' ')
  await flush()
  key('2')
  await click('Exit session')
  await click('Start review')
  const prompt = button('Reveal answer')
  prompt.focus()
  reject(new Error('late'))
  await flush()
  expect(document.activeElement).toBe(prompt)
  expect(root.querySelector('[role=alert]')).toBeNull()
  expect(root.textContent).toContain('1 of 20')
  expect(root.querySelector('[data-rating]')).toBeNull()
})

it('ignores a late commit after navigating away and remounting Review', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  let finish!: (value: typeof saved) => void
  vi.mocked(rate).mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  await mount()
  await click('Start review')
  await click('Reveal answer')
  await click('Again')
  app.unmount()
  root.remove()
  await mount()
  await click('Start review')
  finish(saved)
  await flush()
  expect(queue).toHaveBeenCalledTimes(4)
  expectProgress(0, 20)
  expect(root.textContent).not.toContain('Rating saved')
  expect(root.textContent).not.toContain('to go')
})

it('keeps answers hidden until reveal, prevents repeat submissions and waits for commit', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  await mount()
  await click('Start review')
  expect(root.textContent).toContain('gehen')
  expect(root.textContent).not.toContain('to go')
  expect(root.querySelector('.ratings')).toBeNull()
  await click('Reveal answer')
  for (const label of ['to go','ging','walk','Contributors','Again','Hard','Good','Easy','min']) expect(root.textContent).toContain(label)
  expect(rate).not.toHaveBeenCalled()
  let commit!: (value: typeof saved) => void
  vi.mocked(rate).mockReturnValueOnce(new Promise(resolve => { commit = resolve }))
  const again = button('Again')
  const repeat = new KeyboardEvent('keydown',{ key: 'Enter', repeat: true, bubbles: true, cancelable: true })
  again.dispatchEvent(repeat)
  expect(repeat.defaultPrevented).toBe(true)
  again.click()
  again.click()
  await flush()
  expect(rate).toHaveBeenCalledTimes(1)
  expect(root.textContent).toContain('Saving rating')
  expectProgress(0, 20)
  expect(root.textContent).not.toContain('Rating saved')
  vi.mocked(queue).mockResolvedValue({ ...empty, next: Date.now()+60000 })
  commit(saved)
  await flush()
  await flush()
  expect(root.querySelector('h1')?.textContent).toBe("You're caught up!")
  expectSummary(1, 20, 1, [1, 0, 0, 0])
  expect(root.textContent).toContain('Next review')
  await click('Back to review dashboard')
  expect(root.textContent).toContain('0 due now')
})

it('retains the answer on failure and exits without rating again', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockRejectedValue(Error('storage'))
  await mount()
  await click('Start review')
  await click('Reveal answer')
  await click('Good')
  expect(root.querySelector('[role=alert]')?.textContent).toContain('could not be confirmed')
  expectProgress(0, 20)
  expect(root.textContent).toContain('to go')
  await click('Exit session')
  await click('Start review')
  await click('Exit session')
  expect(rate).toHaveBeenCalledTimes(1)
})

it('rejects late language results and displays the empty state', async () => {
  let finish!: (value: typeof available) => void
  vi.mocked(queue).mockReturnValueOnce(new Promise(resolve => { finish = resolve })).mockResolvedValue(empty)
  await mount()
  const select = root.querySelector('select')!
  select.value = 'es'
  select.dispatchEvent(new Event('change'))
  await flush()
  finish(available)
  await flush()
  expect(queue).toHaveBeenLastCalledWith('es',expect.any(Number))
  expect(root.textContent).toContain('No saved words')
  expect(root.textContent).not.toContain('Start review')
})

it('stops at the selected presentation limit with eligible cards remaining', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  expect(root.querySelector<HTMLInputElement>('input:checked')!.value).toBe('20')
  root.querySelector<HTMLInputElement>('input[value="10"]')!.click()
  await click('Start review')
  for (let i=0;i<10;i++) {
    await click('Reveal answer')
    await click('Easy')
    await flush()
  }
  expectSummary(10, 10, 1, [0, 0, 0, 10])
  expect(root.textContent).toContain('Session limit reached')
  key('4', { repeat: true })
  expect(queue).toHaveBeenCalledTimes(12)
  expect(root.textContent).toContain('Eligible cards remain')
  expect(rate).toHaveBeenCalledTimes(10)
  await click('Start another session')
  expect(root.textContent).toContain('1 of 10')
  expectProgress(0, 10)
  vi.mocked(queue).mockResolvedValue(empty)
  await answer('Again')
  expectSummary(1, 10, 1, [1, 0, 0, 0])
})

it('counts returning presentations and separates identical prompts by UUID within the selected language', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(1000)
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  await selectLanguage('de')
  root.querySelector<HTMLInputElement>('input[value="50"]')!.click()
  await click('Start review')
  expectProgress(0, 50)
  await click('Reveal answer')
  expectProgress(0, 50)
  const other = { ...entry, id: 'b0000000-0000-4000-8000-000000000000' }
  vi.mocked(queue).mockResolvedValueOnce({ ...available, item: { intent, entry: other, review: newReview(other) } })
    .mockResolvedValueOnce({ ...available, item: { intent, entry, review: saved } })
    .mockResolvedValue({ ...empty, next: saved.at + 60000 })
  await click('Again')
  await flush()
  expectProgress(1, 50)
  vi.mocked(Date.now).mockReturnValue(saved.at)
  await answer('Good')
  expectProgress(2, 50)
  await answer('Good')
  expectSummary(3, 50, 2, [1, 0, 2, 0])
  expect(root.textContent).toContain('for your selected language')
  expect(root.textContent).not.toContain('Start another session')
  expect(root.textContent).not.toContain(entry.id)
  vi.mocked(queue).mockResolvedValue(available)
  await click('Back to review dashboard')
  expect(queue).toHaveBeenLastCalledWith('de', saved.at)
  expect(root.querySelector('select')!.value).toBe('de')
  expect(root.querySelector<HTMLInputElement>('input:checked')!.value).toBe('50')
  expect(button('Start review').disabled).toBe(false)
})

it('recovers after an acknowledged write by retrying only the queue read', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  await click('Start review')
  vi.mocked(queue).mockRejectedValueOnce(Error('read')).mockResolvedValue(empty)
  await answer('Hard')
  expectProgress(1, 20)
  expect(root.querySelector('[role=alert]')).not.toBeNull()
  expect(root.querySelector('[data-rating]')).toBeNull()
  await click('Reload queue')
  expectSummary(1, 20, 1, [0, 1, 0, 0])
  expect(rate).toHaveBeenCalledTimes(1)
})

it.each(['This card changed', 'This word was removed'])('keeps an empty breakdown after rejection and queue exhaustion (%s)', async message => {
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockRejectedValue(new ReviewError(message))
  await mount()
  await click('Start review')
  await answer('Easy')
  expectProgress(0, 20)
  vi.mocked(queue).mockResolvedValue(empty)
  await click('Reload queue')
  expectSummary(0, 20, 0, [0, 0, 0, 0])
  expect(root.querySelector('.track')).toBeNull()
  expect(root.textContent).not.toContain('Rating saved')
})

it('gives the limit precedence on simultaneous exhaustion without offering restart', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  vi.mocked(rate).mockResolvedValue(saved)
  await mount()
  root.querySelector<HTMLInputElement>('input[value="10"]')!.click()
  await click('Start review')
  for (let i = 0; i < 10; i++) {
    expectProgress(i, 10)
    if (i === 9) vi.mocked(queue).mockResolvedValue(empty)
    await answer('Good')
  }
  expectSummary(10, 10, 1, [0, 0, 10, 0])
  expect(root.querySelector('h1')?.textContent).toBe('Session complete!')
  expect(root.textContent).toContain('Session limit reached')
  expect(root.textContent).toContain('across all languages')
  expect(root.textContent).not.toContain('Start another session')
})

async function selectLanguage(value: string) {
  const select = root.querySelector('select')!
  select.value = value
  select.dispatchEvent(new Event('change'))
  await flush()
}

it('distinguishes unavailable statistics from zero and retries failed reads', async () => {
  let fail!: () => void
  vi.mocked(queue).mockReturnValueOnce(new Promise((_, reject) => { fail = reject }))
    .mockResolvedValue({ ...empty, hasVocabulary: false })
  await mount()
  expect(root.textContent).toContain('Loading vocabulary')
  expect(root.querySelector('dl')).toBeNull()
  fail()
  await flush()
  expect(root.querySelector('[role=alert]')).toBeTruthy()
  expect(root.textContent).not.toContain('No saved words')
  await click('Retry')
  expect(root.textContent).toContain('No saved words yet')
  expect([...root.querySelectorAll('dd')].map(el => el.textContent)).toEqual(['0','0','0'])
})

it('keeps the latest language counts after rapid changes and refreshes on focus', async () => {
  let finish!: (value: typeof empty) => void
  vi.mocked(queue).mockResolvedValue({ ...available, learning: 2, review: 3, due: 5 })
  await mount()
  expect(queue).toHaveBeenCalledWith('', expect.any(Number))
  vi.mocked(queue).mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  await selectLanguage('es')
  await selectLanguage('de')
  finish(empty)
  await flush()
  expect([...root.querySelectorAll('dd')].map(el => el.textContent)).toEqual(['3','2','1'])
  vi.mocked(queue).mockResolvedValue(empty)
  window.dispatchEvent(new Event('focus'))
  await flush()
  expect(root.textContent).toContain('No saved words for this language')
})

it('starts once, retains settings on failure and retries into recall', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  await mount()
  await selectLanguage('de')
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type=radio]')]
  expect(radios.map(el => el.value)).toEqual(['10','20','50'])
  radios[2]!.click()
  let fail!: () => void
  vi.mocked(queue).mockReturnValueOnce(new Promise((_, reject) => { fail = reject }))
  const start = button('Start review')
  start.click()
  start.click()
  await flush()
  expect(queue).toHaveBeenCalledTimes(3)
  expect(root.textContent).toContain('Starting review')
  expect(start.disabled).toBe(true)
  fail()
  await flush()
  expect(root.textContent).toContain('Could not start review')
  expect(radios[2]!.checked).toBe(true)
  expect(root.querySelector('select')!.value).toBe('de')
  await click('Retry')
  await click('Start review')
  expect(queue).toHaveBeenLastCalledWith('de', expect.any(Number))
  expect(root.textContent).toContain('1 of 50')
  expect(button('Reveal answer')).toBeTruthy()
  expect(rate).not.toHaveBeenCalled()
})

it('rejects an unsupported limit before starting', async () => {
  vi.mocked(queue).mockResolvedValue(available)
  await mount()
  const radio = root.querySelector('input')!
  Object.assign(radio, { _value: 99 })
  radio.click()
  await click('Start review')
  expect(queue).toHaveBeenCalledTimes(1)
})

it.each([
  [{ ...empty, hasVocabulary: false }, 'No saved words yet'],
  [{ ...empty, next: 1900000000000 }, '0 due now'],
] as const)('revalidates at start after deletion or rescheduling (%s)', async (result, message) => {
  vi.mocked(queue).mockResolvedValueOnce(available).mockResolvedValue(result)
  await mount()
  await click('Start review')
  expect(root.textContent).toContain(message)
  expect(root.textContent).not.toContain('Session finished')
  expect(root.querySelector('.distribution')).toBeNull()
  expect(root.querySelector('h1')?.textContent).toBe('Review vocabulary')
  expect(root.textContent).not.toContain('Reveal answer')
  expect(rate).not.toHaveBeenCalled()
})
