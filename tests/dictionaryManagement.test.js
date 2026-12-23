import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Dictionaries from '../entrypoints/options/Dictionaries.vue'
import * as store from '../src/services/dictionaryStore'

vi.mock('../src/services/dictionaryStore', async importOriginal => ({
  ...await importOriginal(), installed: vi.fn(), install: vi.fn(), removePack: vi.fn(), recover: vi.fn(), metadata: vi.fn(),
}))

const pack = { language: 'de', version: 'abc', entries: 8, packBytes: 2500000,
  vocabulary: { targets: 7, defined: 5, forms: 42, frequency: { attribution: '<img src=x>' } } }
let app, packs
const find = selector => document.querySelector(selector)
const status = () => find('[role=status]').textContent
const button = () => find('.primary')
const settle = async () => { await vi.waitFor(() => expect(button()?.disabled).toBe(false)) }

function choose(name = 'test.dict') {
  const input = find('input')
  Object.defineProperty(input, 'files', { configurable: true, value: [new File(['data'], name)] })
  input.dispatchEvent(new Event('change'))
}

beforeEach(async () => {
  packs = []
  store.installed.mockImplementation(async () => [...packs])
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  app = createApp(Dictionaries)
  app.mount(document.body.appendChild(document.createElement('main')))
  await settle()
})
afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

async function populate(data = pack) {
  packs = [data]
  find('.overview button').click()
  await nextTick()
  await settle()
}

it('offers three named, keyboard-native install controls and labeled local pickers', () => {
  expect([...document.querySelectorAll('h2')].map(el => el.id)).toEqual(['de','es','en'])
  expect(find('.overview').textContent).toContain('0 of 3')
  expect(find('article').textContent).toContain('Not installed')
  expect(button().textContent).toBe('Install dictionary')
  expect(button().ariaLabel).toBe('Install dictionary for German')
  expect(find('article dl')).toBeNull()
  expect(find('#es').textContent).toBe('Spanish')
  expect(find('#es + [lang=es]').textContent).toBe('Español')
  expect(find('input').ariaLabel).toContain('German')
  expect(find('input').accept).toBe('.dict')
  const click = vi.spyOn(find('input'), 'click')
  button().click()
  expect(click).toHaveBeenCalledOnce()
})

it('rejects the wrong extension before storage', async () => {
  choose('bad.txt')
  await nextTick()
  expect(status()).toContain('.dict')
  expect(store.install).not.toHaveBeenCalled()
})

it('blocks rapid submissions and waits for commit after importing all bytes', async () => {
  let finish, report
  store.install.mockImplementation((_, progress) => new Promise(resolve => {
    report = progress
    finish = () => { packs = [pack]; resolve() }
  }))
  choose()
  choose()
  await nextTick()
  expect(window.confirm).not.toHaveBeenCalled()
  expect(store.install).toHaveBeenCalledOnce()
  expect(store.install.mock.calls[0][2]).toEqual({ language: 'de', version: undefined })
  expect([...document.querySelectorAll('button,input')].every(el => el.disabled)).toBe(true)
  expect(find('progress').hasAttribute('value')).toBe(false)
  report(35)
  await nextTick()
  expect(find('progress').value).toBe(35)
  expect(status()).toContain('35%')
  report(100)
  await nextTick()
  expect(status()).toContain('Finalizing')
  expect(find('.overview').textContent).toContain('0 of 3')
  finish()
  await settle()
  expect(status()).toContain('German installed')
  expect(button().textContent).toContain('Replace')
})

it('uses pack statistics and renders shared attribution as text', async () => {
  packs.push({ ...pack, language: 'es' }, pack)
  find('.overview button').click()
  await nextTick()
  await settle()
  expect(find('.overview').textContent).toContain('2 of 3 installed')
  expect(find('article').textContent).toContain('2.50 MB')
  expect(find('article').textContent).toContain('8 entries')
  expect(find('dd').textContent).toBe('5')
  expect(find('dl').textContent).toContain('42')
  expect(find('img')).toBeNull()
  expect(find('footer details').textContent).toContain('<img src=x>')
  expect(store.metadata).not.toHaveBeenCalled()
})

it('omits unknown size and coverage on legacy records', async () => {
  await populate({ language: 'de', entries: 2, version: 'old' })
  expect(find('dl')).toBeNull()
  expect(find('article').textContent).toContain('2 entries')
  expect(find('article').textContent).not.toMatch(/MB|Version/)
  expect(find('.overview').textContent).not.toMatch(/MB|defined/)
})

it('ignores late source details for a replaced version', async () => {
  await populate()
  let finish
  store.metadata.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  find('details').open = true
  await vi.waitFor(() => expect(store.metadata).toHaveBeenCalledWith('abc'))
  await populate({ ...pack, version: 'second' })
  finish({ changes: 'obsolete' })
  await nextTick()
  await nextTick()
  expect(find('details').textContent).not.toContain('obsolete')
  expect(find('details').open).toBe(false)
})

it('keeps the current pack after a rejected removal', async () => {
  await populate()
  store.removePack.mockRejectedValueOnce(new DOMException('private', 'AbortError'))
  find('.remove').click()
  await nextTick()
  await settle()
  expect(status()).toContain('removal failed')
  expect(status()).not.toContain('private')
  expect(find('article').textContent).toContain('8 entries')
  expect(store.removePack).toHaveBeenCalledWith('de', 'abc')
})

it('cancels both destructive actions without writes', async () => {
  await populate()
  window.confirm.mockReturnValue(false)
  choose()
  find('.remove').click()
  expect(window.confirm).toHaveBeenCalledTimes(2)
  expect(window.confirm.mock.calls[0][0]).toContain('German (version abc)')
  expect(store.install).not.toHaveBeenCalled()
  expect(store.removePack).not.toHaveBeenCalled()
})

it('refreshes after confirmed replacement then removal', async () => {
  await populate()
  store.install.mockImplementation(async () => { packs = [{ ...pack, version: 'new', entries: 12 }] })
  choose()
  await nextTick()
  await settle()
  expect(store.install.mock.calls[0][2]).toEqual({ language: 'de', version: 'abc' })
  expect(find('article').textContent).toContain('12 entries')
  store.removePack.mockImplementation(async () => { packs = [] })
  find('.remove').focus()
  find('.remove').click()
  await nextTick()
  await settle()
  expect(store.removePack).toHaveBeenCalledWith('de','new')
  expect(status()).toContain('removed')
  expect(find('.remove')).toBeNull()
  expect(document.activeElement).toBe(button())
})

it.each([
  ['Integrity check failed', 'Integrity'],
  ['Wrong pack language', 'does not match'],
  ['Insufficient storage quota', 'Free storage'],
  ['Installation interrupted', 'interrupted'],
  ['Unsupported pack language', 'supported'],
  ['Incompatible dictionary version or target', 'schema'],
  ['Invalid dictionary data', 'metadata'],
  ['private/path', 'retry'],
])('recovers after a failed replacement (%s)', async (message, hint) => {
  await populate()
  store.install.mockRejectedValueOnce(Error(message))
  choose()
  await nextTick()
  await settle()
  expect(status()).toContain(hint)
  expect(status()).not.toContain('private/path')
  expect(find('article').textContent).toContain('8 entries')
  expect(store.install.mock.calls[0][2].version).toBe('abc')
})

it('reloads the winning version on stale removal', async () => {
  await populate()
  packs = [{ ...pack, version: 'other', entries: 44 }]
  store.removePack.mockRejectedValueOnce(Error('Pack changed. Refresh options.'))
  find('.remove').click()
  await nextTick()
  await settle()
  expect(status()).toContain('Another window')
  expect(find('article').textContent).toContain('44 entries')
  find('.remove').click()
  expect(store.removePack).toHaveBeenLastCalledWith('de', 'other')
})

it('keeps technical fields off the card while retaining license and provenance', async () => {
  await populate()
  expect(find('article').textContent).not.toMatch(/target|coverage|%|abc|version|wiktionary|source details/i)
  expect(find('article details')).toBeNull()
  expect(find('footer').textContent).toContain('English Wiktionary contributors')
  expect(find('footer a').href).toBe('https://creativecommons.org/licenses/by-sa/4.0/')
  expect(button().ariaLabel).toBe('Replace dictionary for German')
  expect(find('.remove').ariaLabel).toBe('Remove German')
  store.metadata.mockResolvedValueOnce({ changes: '<b>normalized</b>' })
  find('footer details').open = true
  await vi.waitFor(() => expect(find('footer pre').textContent).toContain('<b>normalized</b>'))
  expect(find('footer pre b')).toBeNull()
})

it('distinguishes successful mutation from failed refresh and allows retry', async () => {
  store.installed.mockRejectedValueOnce(Error())
  choose()
  await vi.waitFor(() => expect(status()).toContain('installed. Could not read'))
  expect(button()).toBeNull()
  find('.overview button').click()
  await settle()
})
