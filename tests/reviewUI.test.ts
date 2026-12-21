import { afterEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import Review from '../entrypoints/options/Review.vue'
import { preview, queue, rate } from '../src/services/review'
import { newReview } from '../src/services/reviewState'
import type { SavedEntry } from '../src/services/vocabulary'

vi.mock('../src/services/review', async importOriginal => ({
  ...await importOriginal<typeof import('../src/services/review')>(), queue: vi.fn(), rate: vi.fn(),
}))
const entry: SavedEntry = {
  schema: 1, id: 'a0000000-0000-4000-8000-000000000000', identity: 'a'.repeat(64), language: 'de', lemma: 'gehen', encountered: 'ging',
  pos: 'verb', tags: [], source: 'article', attribution: 'Contributors', license: 'license',
  version: 'v', created: 1, updated: 1, analyses: ['past'],
  senses: [{ tags: [], definitions: ['to go'], translations: [{ word: 'walk', tags: [], sense: null }] }],
}
const review = newReview(entry)

it('renders snapshot text, definitions and attribution without creating elements', async () => {
  const text = '<img src=x onerror="throw 1">'
  const hostile = { ...entry, lemma: text, attribution: text, senses: [{ ...entry.senses[0]!, definitions: [text] }] }
  vi.mocked(queue).mockResolvedValue({ ...available, item: { entry: hostile, review } })
  await mount()
  await click('Start review')
  expect(root.textContent).toContain(text)
  await click('Reveal answer')
  expect(root.textContent!.split(text).length).toBeGreaterThanOrEqual(4)
  expect(root.querySelector('img')).toBeNull()
})
const available = { due: 0, fresh: 1, next: undefined, item: { entry, review } }
const empty = { due: 0, fresh: 0, next: undefined, item: undefined }
const saved = preview(review,1000)[0]!.next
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
afterEach(() => {
  app.unmount()
  root.remove()
  vi.resetAllMocks()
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
  expect(root.textContent).not.toContain('Rating saved')
  vi.mocked(queue).mockResolvedValue({ ...empty, next: Date.now()+60000 })
  commit(saved)
  await flush()
  await flush()
  expect(root.textContent).toContain('Session finished')
  expect(root.textContent).toContain('Next review')
  await click('Return to Review')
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
  const limit = root.querySelectorAll('select')[1]!
  expect(limit.value).toBe('20')
  limit.value = '10'
  limit.dispatchEvent(new Event('change'))
  await click('Start review')
  for (let i=0;i<10;i++) {
    await click('Reveal answer')
    await click('Easy')
    await flush()
  }
  expect(root.textContent).toContain('10 card presentations reviewed')
  expect(root.textContent).toContain('Eligible cards remain')
  expect(rate).toHaveBeenCalledTimes(10)
  await click('Start another session')
  expect(root.textContent).toContain('1 of 10')
})
