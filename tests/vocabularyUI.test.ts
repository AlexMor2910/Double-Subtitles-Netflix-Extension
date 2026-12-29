import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import SaveVocabulary from '../src/components/SaveVocabulary.vue'
import Vocabulary from '../entrypoints/options/Vocabulary.vue'
import { allowedVocabulary, installedDictionary } from '../src/services/installedDictionary'
import { vocabularyView, removeSaved } from '../src/services/vocabularyStore'
import type { SavedEntry } from '../src/services/vocabulary'

const ticket = crypto.randomUUID()
const intent = { instance: crypto.randomUUID(), generation: 0 }
const sendMessage = vi.hoisted(() => vi.fn())
vi.mock('wxt/browser', () => ({ browser: { runtime: { sendMessage } } }))
vi.mock('../src/services/vocabularyStore', () => ({ vocabularyView: vi.fn(), removeSaved: vi.fn() }))
function deferred() {
  let resolve!: (value: boolean) => void
  let reject!: (error: Error) => void
  const promise = new Promise<boolean>((done, fail) => { resolve = done; reject = fail })
  return { promise, resolve, reject }
}
const cleanup: (() => void)[] = []
afterEach(() => {
  cleanup.splice(0).forEach(fn => fn())
  vi.restoreAllMocks()
  vi.clearAllMocks()
})
const flush = async () => { await Promise.resolve(); await nextTick() }

it('accepts only a single exact record request from a permitted top frame', () => {
  const sender = { id: 'a', tab: {}, frameId: 0, url: 'http://localhost:5173/overlay-test.html' }
  const query = { type: 'dictionary.lookup', word: 'fui', language: 'es' }
  const request = { ticket, type: 'vocabulary.save', query, recordId: 'a'.repeat(64), version: 'b'.repeat(64) }
  expect(allowedVocabulary(request, sender, 'a', false)).toBe(true)
  expect(allowedVocabulary({ ...request, ticket: undefined }, sender, 'a', false)).toBe(false)
  expect(allowedVocabulary({ ...request, ticket: 'forged' }, sender, 'a', false)).toBe(false)
  expect(allowedVocabulary(request, sender, 'a', true)).toBe(false)
  expect(allowedVocabulary(request, { ...sender, frameId: 1 }, 'a', false)).toBe(false)
  for (const change of [{ type: 'vocabulary.list' }, { recordId: 'x' }, { definitions: [] }, { query: { ...query, word: 'two words' } }]) {
    expect(allowedVocabulary({ ...request, ...change }, sender, 'a', false)).toBe(false)
  }
})

it('binds each usable action to one record and withholds actions on missing glosses', async () => {
  const candidates = ['a','b','c'].map(id => ({
    recordId: id.repeat(64), pos: 'verb', senses: [{ definitions: id === 'c' ? [] : ['gloss'] }],
  }))
  sendMessage.mockResolvedValueOnce({ status: 'found', candidates, pack: { language: 'es', version: 'f'.repeat(64) } })
  const result = await installedDictionary.lookup({ sourceLanguage: 'es', targetLanguage: 'en', word: 'fui' }, new AbortController().signal)
  if (result.status !== 'found') throw Error()
  expect(result.candidates[2]!.vocabulary).toBeUndefined()
  await expect(result.candidates[1]!.vocabulary!('save')).rejects.toThrow()
  sendMessage.mockResolvedValueOnce({ saved: false, ticket })
  await result.candidates[1]!.vocabulary!('status')
  sendMessage.mockResolvedValueOnce({ saved: true })
  await result.candidates[1]!.vocabulary!('save')
  expect(sendMessage).toHaveBeenLastCalledWith(expect.objectContaining({ ticket, type: 'vocabulary.save', recordId: 'b'.repeat(64) }))
  expect(sendMessage).toHaveBeenCalledTimes(3)
})

it('waits for persistence, ignores repeated activation and announces failure and retry', async () => {
  const wait = deferred()
  const action = vi.fn().mockResolvedValueOnce(false).mockReturnValueOnce(wait.promise).mockResolvedValueOnce(true)
  const root = document.createElement('div')
  const app = createApp(SaveVocabulary, { action, label: 'gehen' })
  app.mount(root)
  cleanup.push(() => app.unmount())
  await flush()
  const button = root.querySelector('button')!
  expect(button.textContent).toBe('Save vocabulary')
  button.click()
  button.click()
  await flush()
  expect(button.textContent).toBe('Saving…')
  expect(action).toHaveBeenCalledTimes(2)
  wait.reject(Error('quota'))
  await flush()
  expect(root.textContent).toContain('Retry save')
  button.click()
  await flush()
  expect(button.textContent).toBe('Saved')
  button.click()
  expect(action).toHaveBeenCalledTimes(3)
  action.mockResolvedValueOnce(false)
  window.dispatchEvent(new Event('focus'))
  await flush()
  expect(button.textContent).toBe('Save vocabulary')
})

it('ignores delayed state from a previous interpretation', async () => {
  const wait = deferred()
  const action = ref(() => wait.promise)
  const root = document.createElement('div')
  const app = createApp({ setup: () => () => h(SaveVocabulary, { action: action.value, label: 'entry' }) })
  app.mount(root)
  cleanup.push(() => app.unmount())
  action.value = async () => false
  await nextTick()
  await flush()
  wait.resolve(true)
  await flush()
  expect(root.textContent).toContain('Save vocabulary')
})

it('shows empty and error states, confirms removal and retains data on failure', async () => {
  const root = document.createElement('div')
  vi.mocked(vocabularyView).mockResolvedValueOnce({ intent, entries: [] })
  const app = createApp(Vocabulary)
  app.mount(root)
  cleanup.push(() => app.unmount())
  await flush()
  expect(root.textContent).toContain('No vocabulary saved')
  vi.mocked(vocabularyView).mockResolvedValueOnce({ intent, entries: [{ id: 'one', language: 'de', lemma: 'gehen', encountered: 'ging',
    tags: [], created: 1, senses: [{ definitions: ['go'], tags: [], translations: [] }] } as unknown as SavedEntry] })
  root.querySelector('button')!.click()
  await flush()
  const button = root.querySelector('article button') as HTMLButtonElement
  vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValue(true)
  button.click()
  expect(removeSaved).not.toHaveBeenCalled()
  vi.mocked(removeSaved).mockRejectedValueOnce(Error())
  button.click()
  await flush()
  expect(root.textContent).toContain('Could not remove')
  expect(root.textContent).toContain('ging')
  button.click()
  await flush()
  expect(removeSaved).toHaveBeenCalledWith('one', intent)
  expect(root.querySelector('article')).toBeNull()
  vi.mocked(vocabularyView).mockRejectedValueOnce(Error())
  root.querySelector('button')!.click()
  await flush()
  expect(root.textContent).toContain('Could not read')
})
