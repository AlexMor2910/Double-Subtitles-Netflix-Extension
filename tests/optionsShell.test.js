import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import Options from '../entrypoints/options/Options.vue'
import { vocabularyView } from '../src/services/vocabularyStore'
import { queue, preview } from '../src/services/review'
import { newReview } from '../src/services/reviewState'

vi.mock('../src/services/dictionaryStore', async original => ({
  ...await original(), installed: async () => [], recover: async () => {},
}))
vi.mock('../src/services/vocabularyStore', () => ({ transaction: async () => [0, 0], vocabularyView: vi.fn(), removeSaved: vi.fn() }))
vi.mock('../src/services/review', async original => ({ ...await original(), queue: vi.fn() }))

const intent = { instance: crypto.randomUUID(), generation: 0 }
const word = {
  id: 'a0000000-0000-4000-8000-000000000000', language: 'de', lemma: 'gehen', encountered: 'ging',
  pos: 'verb', tags: [], created: 1, updated: 1, analyses: [], attribution: 'Contributors',
  senses: [{ tags: [], definitions: ['to go'], translations: [{ word: 'walk', tags: [] }] }],
}

let app
const tabs = () => [...document.querySelectorAll('nav button')]
const active = () => [...document.querySelectorAll('section')].find(el => el.style.display !== 'none')
const action = name => [...active().querySelectorAll('button')].find(b => b.textContent.includes(name))

async function open(label) {
  tabs().find(b => b.textContent === label).click()
  await nextTick()
  await nextTick()
}

async function change(input, value) {
  input.value = value
  input.dispatchEvent(new Event(input.tagName === 'INPUT' ? 'input' : 'change'))
  await nextTick()
}

beforeEach(async () => {
  vocabularyView.mockResolvedValue({ intent, entries: [word] })
  queue.mockResolvedValue({ learning: 0, review: 0, hasVocabulary: true, fresh: 1, due: 0, item: { intent, entry: word, review: newReview(word) } })
  app = createApp(Options)
  app.mount(document.body.appendChild(document.createElement('main')))
  await nextTick()
  await nextTick()
})

afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

it.each([
  ['#dictionaries', 'Offline dictionaries'],
  ['#backup', 'Backup & recovery'],
  ['#vocabulary', 'Saved vocabulary'],
  ['?unexpected=1#review', 'Review'],
  ['?url=https://example.org#%zz', 'Offline dictionaries'],
])('initializes from %s and preserves ordinary tab switching', async (suffix, expected) => {
  const original = location.href
  try {
    app.unmount()
    history.replaceState(null, '', '/options.html' + suffix)
    app = createApp(Options)
    app.mount(document.querySelector('main'))
    await nextTick()
    expect(active().querySelector('h1').textContent).toBe(expected === 'Review' ? 'Review vocabulary' : expected)
    expect(document.querySelector('nav [aria-current=page]').textContent).toBe(expected)
    await open('Saved vocabulary')
    await open('Offline dictionaries')
    expect(active().querySelector('h1').textContent).toBe('Offline dictionaries')
  } finally {
    history.replaceState(null, '', original)
  }
})

it('keeps one current page and a matching named section in every view', async () => {
  const labels = ['Offline dictionaries', 'Saved vocabulary', 'Review', 'Backup & recovery']
  expect(document.querySelector('nav').ariaLabel).toBe('Extension options')
  expect(tabs().map(el => el.textContent)).toEqual(labels)
  for (const label of [...labels, labels[0]]) {
    await open(label)
    expect(tabs().filter(el => el.getAttribute('aria-current') === 'page').map(el => el.textContent)).toEqual([label])
    const title = active().querySelector('h1')
    expect(title.textContent).toBe(label === 'Review' ? 'Review vocabulary' : label)
    expect(active().getAttribute('aria-labelledby')).toBe(title.id)
    expect(active().querySelector('article')).not.toBeNull()
    expect(active().querySelector('[role=status]')).not.toBeNull()
    expect(action('Refresh').disabled).toBe(false)
  }
})

it('keeps saved-entry search, language, sorting and Show more working together', async () => {
  const rows = Array.from({ length: 51 }, (_, i) => ({
    ...word, id: String(i), lemma: 'wort' + String(i).padStart(2, '0'), created: i + 2,
  }))
  vocabularyView.mockResolvedValue({ intent, entries: [...rows, { ...word, language: 'es', lemma: 'ir', encountered: 'fui' }] })
  await open('Saved vocabulary')
  const search = active().querySelector('input[type=search]')
  const [language, sort] = active().querySelectorAll('select')
  const words = () => [...active().querySelectorAll('article bdi')].map(el => el.textContent)
  for (const control of [search, language, sort]) expect(control.labels.length).toBe(1)
  expect(words()).toHaveLength(50)
  expect(words()[0]).toBe('wort50')
  action('Show more').click()
  await nextTick()
  expect(words()).toHaveLength(52)
  await change(language, 'de')
  expect(words()).toHaveLength(50)
  await change(sort, 'alpha')
  expect(words()[0]).toBe('wort00')
  await change(search, 'fui')
  expect(active().textContent).toContain('No matches')
  await change(language, '')
  expect(words()).toEqual(['ir'])
  expect(active().querySelector('details').textContent).toContain('walk')
  expect(active().querySelector('article button').ariaLabel).toBe('Remove ir verb es')
})

it('keeps loading feedback and prevents refresh while saved entries are pending', async () => {
  let finish
  vocabularyView.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  await open('Saved vocabulary')
  expect(action('Refresh').disabled).toBe(true)
  expect(active().querySelector('[role=status]').textContent).toContain('Updating')
  finish({ intent, entries: [] })
  await nextTick()
  await nextTick()
  expect(action('Refresh').disabled).toBe(false)
  expect(active().textContent).toContain('No vocabulary saved')
})

it('keeps session selection and pairs all four ratings with their own interval and description', async () => {
  const now = Date.now()
  vi.spyOn(Date, 'now').mockReturnValue(now)
  await open('Review')
  const language = active().querySelector('select')
  await change(language, 'de')
  active().querySelector('input[value="50"]').click()
  expect(queue).toHaveBeenLastCalledWith('de', now)
  action('Start review').click()
  await nextTick()
  await nextTick()
  expect(active().querySelector('h1').textContent).toContain('1 of 50')
  expect(active().textContent).not.toContain('to go')
  action('Reveal answer').click()
  await nextTick()
  const labels = ['Again', 'Hard', 'Good', 'Easy']
  const hints = ["I couldn't recall it.", 'I recalled it with difficulty.', 'I recalled it correctly.', 'I recalled it effortlessly.']
  const choices = preview(newReview(word), now)
  for (const [index, label] of labels.entries()) {
    expect(action(label).textContent).toContain(choices[index].interval)
    expect(action(label).textContent).toContain(hints[index])
  }
})

it('limits Space to the mounted Review session across tab switches', async () => {
  const space = target => target.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
  for (const tab of ['Saved vocabulary', 'Offline dictionaries']) {
    await open('Review')
    action('Start review').click()
    await nextTick()
    await nextTick()
    const old = active().querySelector('h1')
    expect(space(old)).toBe(false)
    await nextTick()
    expect(active().querySelectorAll('[data-rating]')).toHaveLength(4)
    await open(tab)
    expect(space(old)).toBe(true)
    expect(space(active().querySelector('h1'))).toBe(true)
    expect(active().querySelector('[data-rating]')).toBeNull()
  }
})

it('opens Saved vocabulary from an empty dashboard and refreshes on return', async () => {
  queue.mockResolvedValueOnce({ fresh: 0, due: 0, learning: 0, review: 0, hasVocabulary: false })
  await open('Review')
  action('Open Saved vocabulary').click()
  await nextTick()
  expect(active().querySelector('h1').textContent).toBe('Saved vocabulary')
  await open('Review')
  expect(action('Start review')).toBeDefined()
})
