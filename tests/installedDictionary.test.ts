import { describe, expect, it, vi } from 'vitest'
import { allowed, installedDictionary } from '../src/services/installedDictionary'
import { createApp } from 'vue'
import DictionaryPanel from '../src/components/DictionaryPanel.vue'

const sendMessage = vi.hoisted(() => vi.fn())
vi.mock('wxt/browser', () => ({ browser: { runtime: { sendMessage } } }))
const sender = { id: 'test', frameId: 0, tab: {}, url: 'http://localhost:5173/overlay-test.html' }
const message = { type: 'dictionary.lookup', language: 'es-MX', word: 'año' }

describe('extension lookup boundary', () => {
  it('accepts one segmented word only, preserving punctuation internal to words', () => {
    for (const word of ['one/two', '...hello', '123', 'a!b']) {
      expect(allowed({ ...message, word }, sender, 'test', false)).toBe(false)
    }
    expect(allowed({ ...message, language: 'en', word: "don't" }, sender, 'test', false)).toBe(true)
  })
  it('renders imported markup as inert text in every part of a candidate', () => {
    const payload = '<img src=x onerror="alert(1)">'
    const translation = { word: payload, sense: payload, tags: [payload] }
    const candidate = {
      word: payload, pos: payload, source: payload, tags: [payload], analyses: [payload], translations: [translation],
      senses: [{ tags: [payload], translations: [translation], definitions: [payload] }],
    }
    const container = document.createElement('div')
    const app = createApp(DictionaryPanel, {
      pauseFailed: false,
      selection: {
        cue: { id: 'cue', text: 'test', startTime: 0, endTime: 1 },
        segment: { text: 'test', start: 0, end: 4, isWordLike: true },
        result: { status: 'found', candidates: [candidate] },
      },
    })
    app.mount(container)
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain(payload)
    app.unmount()
  })
  it('limits each build to its own top frames and extension ID', () => {
    expect(allowed(message, sender, 'test', false)).toBe(true)
    const live = { ...sender, url: 'https://www.netflix.com/watch/123' }
    expect(allowed(message, live, 'test', true)).toBe(true)
    expect(allowed(message, live, 'test', false)).toBe(false)
    expect(allowed(message, sender, 'test', true)).toBe(false)
    for (const change of [{ frameId: 1 }, { tab: undefined }, { id: 'other' }, { url: 'http://localhost.other/overlay-test.html' }]) {
      expect(allowed(message, { ...sender, ...change }, 'test', false)).toBe(false)
    }
  })
  it('rejects malformed and overlong requests', () => {
    for (const change of [{ word: 3 }, { word: 'two words' }, { word: 'a'.repeat(129) }, { language: 'und' }, { type: 'remove' }, { url: 'extra' }]) {
      expect(allowed({ ...message, ...change }, sender, 'test', false)).toBe(false)
    }
  })
  it('keeps the original language and discards cancelled replies', async () => {
    const controller = new AbortController()
    const query = { word: 'año', sourceLanguage: 'es-MX', targetLanguage: 'en' as const }
    sendMessage.mockResolvedValueOnce({ status: 'missing' })
    const result = installedDictionary.lookup(query, controller.signal)
    controller.abort()
    expect(await result).toEqual({ status: 'cancelled' })
    expect(sendMessage).toHaveBeenCalledWith(message)
    sendMessage.mockRejectedValueOnce(Error('invalid context'))
    expect(await installedDictionary.lookup(query, new AbortController().signal)).toEqual({ status: 'unavailable' })
  })
})
