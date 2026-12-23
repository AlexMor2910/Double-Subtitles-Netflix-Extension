import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Popup from '../entrypoints/popup/Popup.vue'
import { openSection, requestOptions } from '../src/services/optionsAccess'
import { initialSection } from '../src/services/optionsSections'
import { overlaySender } from '../src/services/installedDictionary'
import register from '../entrypoints/background'

const api = vi.hoisted(() => ({
  runtime: { id: 'test', getURL: vi.fn(), sendMessage: vi.fn(), onMessage: { addListener: vi.fn() } },
  tabs: { create: vi.fn() },
}))
vi.mock('wxt/browser', () => ({ browser: api }))
vi.mock('wxt/utils/define-background', () => ({ defineBackground: callback => callback }))

const sender = { id: 'test', tab: { id: 1 }, frameId: 0, url: 'http://localhost:5173/overlay-test.html' }
const request = { type: 'options.open' }
const base = 'chrome-extension://test/options.html'
const names = ['Offline dictionaries', 'Saved vocabulary', 'Review']
let app, listener
function mount() {
  app = createApp(Popup)
  app.mount(document.body.appendChild(document.createElement('main')))
  return [...document.querySelectorAll('nav button')]
}

beforeEach(() => {
  vi.spyOn(window, 'close').mockImplementation(() => {})
  api.runtime.getURL.mockImplementation(path => 'chrome-extension://test' + path)
  register()
  listener = api.runtime.onMessage.addListener.mock.calls[0][0]
})

afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

it.each(['dictionaries','vocabulary','review'])('launches %s from a native popup button without a player', async id => {
  const buttons = mount()
  expect(buttons.map(b => b.textContent.trim())).toEqual(names)
  expect(buttons.every(b => b.tabIndex === 0 && b.type === 'button')).toBe(true)
  const button = buttons[['dictionaries','vocabulary','review'].indexOf(id)]
  button.focus()
  expect(document.activeElement).toBe(button)
  button.click()
  await vi.waitFor(() => expect(window.close).toHaveBeenCalledOnce())
  expect(api.tabs.create).toHaveBeenCalledExactlyOnceWith({ url: base + '#' + id })
  expect(api.runtime.sendMessage).not.toHaveBeenCalled()
})

it('guards pending popup launches and recovers from rejected tab creation', async () => {
  let fail
  api.tabs.create.mockImplementationOnce(() => new Promise((_, reject) => { fail = reject }))
  const buttons = mount()
  buttons[0].click()
  buttons[1].click()
  await nextTick()
  expect(buttons.every(b => b.disabled)).toBe(true)
  expect(api.tabs.create).toHaveBeenCalledOnce()
  expect(window.close).not.toHaveBeenCalled()
  fail(Error('secret/path'))
  await vi.waitFor(() => expect(buttons[0].disabled).toBe(false))
  expect(document.querySelector('[role=alert]').textContent).toContain('Unable to open')
  expect(document.body.textContent).not.toContain('secret')
  buttons[0].click()
  await vi.waitFor(() => expect(window.close).toHaveBeenCalledOnce())
})

it('handles an invalidated runtime without a tab creation attempt', async () => {
  api.runtime.getURL.mockImplementationOnce(() => { throw Error('invalid context') })
  mount()[0].click()
  await vi.waitFor(() => expect(document.querySelector('[role=alert]')).not.toBeNull())
  expect(api.tabs.create).not.toHaveBeenCalled()
})

it.each(['', '#', '#%ff', '#review?x', '#constructor', '#__proto__', '#https://example.org', '#<img>'])('falls back on unrecognized fragment %s', hash => {
  expect(initialSection(hash)).toBe('dictionaries')
})

it('rejects arbitrary navigation input before resolving an extension URL', async () => {
  await expect(openSection('https://example.org')).rejects.toThrow()
  expect(api.runtime.getURL).not.toHaveBeenCalled()
  expect(api.tabs.create).not.toHaveBeenCalled()
})

it('only requests the fixed command for a trusted activation and checks the response', async () => {
  await requestOptions(new MouseEvent('click'))
  expect(api.runtime.sendMessage).not.toHaveBeenCalled()
  api.runtime.sendMessage.mockResolvedValueOnce({ opened: true }).mockResolvedValueOnce({ opened: 'yes' })
    .mockRejectedValueOnce(Error('worker unavailable'))
  await requestOptions({ isTrusted: true })
  expect(api.runtime.sendMessage).toHaveBeenCalledExactlyOnceWith(request)
  await expect(requestOptions({ isTrusted: true })).rejects.toThrow()
  await expect(requestOptions({ isTrusted: true })).rejects.toThrow()
})

it('responds to the validated widget only after the tab API succeeds', async () => {
  const reply = vi.fn()
  let finish
  api.tabs.create.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  expect(listener(request, sender, reply)).toBe(true)
  expect(reply).not.toHaveBeenCalled()
  expect(api.tabs.create).toHaveBeenCalledExactlyOnceWith({ url: base + '#dictionaries' })
  finish()
  await vi.waitFor(() => expect(reply).toHaveBeenCalledWith({ opened: true }))
})

it('rejects extra properties, arbitrary targets, malformed messages and unsupported senders', () => {
  const reply = vi.fn()
  for (const input of [null, [], {}, { type: 'options' }, Object.create(request),
    { ...request, url: 'https://example.org' }, { ...request, destination: 'review' }]) {
    expect(listener(input, sender, reply)).toBeUndefined()
  }
  for (const change of [{ id: 'foreign' }, { tab: undefined }, { frameId: 1 }, { url: 'https://example.org' },
    { url: 'http://localhost.evil/overlay-test.html' }, { url: 'https://www.netflix.com/watch/123' }]) {
    expect(listener(request, { ...sender, ...change }, reply)).toBeUndefined()
  }
  expect(api.tabs.create).not.toHaveBeenCalled()
  expect(reply).not.toHaveBeenCalled()
})

it('uses the same watch-only sender restriction for the experimental build', () => {
  expect(overlaySender(sender, 'test', true)).toBe(false)
  expect(overlaySender({ ...sender, url:'https://www.netflix.com/watch/123' }, 'test', true)).toBe(true)
  expect(overlaySender({ ...sender, url:'https://www.netflix.com/browse' }, 'test', true)).toBe(false)
})

it('returns only a safe worker failure', async () => {
  api.tabs.create.mockRejectedValueOnce(Error('secret/path'))
  const reply = vi.fn()
  listener(request, sender, reply)
  await vi.waitFor(() => expect(reply).toHaveBeenCalledExactlyOnceWith({ opened: false }))
})
