import { afterEach, expect, it, vi } from 'vitest'
import { createApp, nextTick, shallowRef } from 'vue'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import { HTMLVideoAdapter, type VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { useWordLookup, type DictionaryResult, type WordDictionary } from '../src/services/wordLookup'
import { validateInteraction, type Interaction } from '../src/services/interaction'
import type { PreferenceStore } from '../src/services/appearance'
import * as parser from '../src/services/TTMLParser'
import * as segmentation from '../src/services/wordSegments'
import { previewDictionary } from '../src/preview/wordDictionary'

let dispose: (() => void) | undefined
afterEach(() => {
  dispose?.()
  dispose = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const example = 'fui  fui, ¿banco?<br/>¡niños! 👋'
const xml = (lang: string, text: string) => '<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttp="http://www.w3.org/ns/ttml#parameter" ttp:tickRate="1000" xml:lang="' + lang + '"><body><div><p begin="0t" end="5000t">' + text + '</p></div></body></tt>'

function setup(dictionary?: WordDictionary, interactionStore?: PreferenceStore<Interaction>, openOptions?: () => Promise<void>) {
  const host = document.createElement('test-player')
  const container = document.createElement('div')
  host.attachShadow({ mode: 'closed' }).append(container)
  document.body.append(host)
  const pause = vi.fn(() => true)
  const player = shallowRef<{ pause(): boolean } | null>({ pause })
  const contentId = shallowRef('one')
  const playback = shallowRef<VideoPlaybackState>({ currentTime: 1, paused: false, ended: false, seeking: false, playbackRate: 1 })
  const app = createApp(SubtitleOverlay, { playback, contentId, player, dictionary, interactionStore, openOptions })
  const vm = app.mount(container) as unknown as InstanceType<typeof SubtitleOverlay>
  dispose = () => app.unmount()
  const find = (css: string) => container.querySelector<HTMLElement>(css)!
  const words = () => Array.from(container.querySelectorAll<HTMLElement>('.subtitle-word'))
  const panel = () => find('.dictionary')?.textContent
  async function load(slot: 0 | 1 = 1, lang = 'es-MX', text = example) {
    await vm.load(slot, { name: 'synthetic.ttml', text: async () => xml(lang, text) })
    await nextTick()
  }
  async function update(change: Partial<VideoPlaybackState>) {
    playback.value = { ...playback.value, ...change }
    await nextTick()
  }
  return { load, find, words, panel, pause, player, contentId, update, host }
}

function key(target: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, composed: true })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

function delayed() {
  const responses: ((value: DictionaryResult) => void)[] = []
  const lookup = vi.fn<WordDictionary['lookup']>(() => new Promise(resolve => responses.push(resolve)))
  return { provider: { lookup, attribution: 'Fixture', supports: () => true }, responses, lookup }
}

it('preserves lower-only inline text and UTF-16 occurrences, with one keyboard stop and no hover lookup', async () => {
  const { provider, lookup } = delayed()
  const { load, words, find, pause, host, update } = setup(provider)
  const parse = vi.spyOn(parser, 'parseTTML')
  const segment = vi.spyOn(segmentation, 'segmentWords')
  await load()
  expect(find('.primary')).toBeNull()
  expect(find('.secondary').textContent).toBe('fui  fui, ¿banco?\n¡niños! 👋')
  expect(words().map(w => w.textContent)).toEqual(['fui', 'fui', 'banco', 'niños'])
  expect(words().map(w => w.tabIndex)).toEqual([0, -1, -1, -1])
  expect(words().every(w => w.getAttribute('role') === 'button' && !w.style.font)).toBe(true)
  const clicked = vi.fn()
  host.addEventListener('click', clicked)
  const first = words()[0]!
  first.dispatchEvent(new MouseEvent('mouseover'))
  await update({ currentTime: 1.1 })
  expect(words()[0]).toBe(first)
  expect(lookup).not.toHaveBeenCalled()
  expect(pause).not.toHaveBeenCalled()
  first.focus()
  expect(key(first, 'ArrowRight')).toBe(true)
  const second = words()[1]!
  expect((second.getRootNode() as ShadowRoot).activeElement).toBe(second)
  expect(key(second, 'Enter')).toBe(true)
  await nextTick()
  expect(second.getAttribute('aria-pressed')).toBe('true')
  expect(first.getAttribute('aria-pressed')).toBe('false')
  expect(lookup.mock.calls[0]![0]).toEqual({ sourceLanguage: 'es-MX', word: 'fui', targetLanguage: 'en' })
  expect(key(second, ' ')).toBe(true)
  second.click()
  expect(clicked).not.toHaveBeenCalled()
  expect(lookup).toHaveBeenCalledTimes(3)
  expect(lookup.mock.calls[0]![1].aborted).toBe(true)
  expect(key(second, 'Escape')).toBe(true)
  await nextTick()
  expect(find('.dictionary')).toBeNull()
  expect(parse).toHaveBeenCalledTimes(1)
  expect(segment).toHaveBeenCalledTimes(1)
})

it('uses the logical secondary language after swap and ignores the upper track', async () => {
  const { provider, lookup } = delayed()
  const { load, find, words, panel } = setup(provider)
  await load(0, 'de', 'Die Bank')
  expect(words()).toHaveLength(0)
  await load()
  words()[0]!.click()
  await nextTick()
  expect(panel()).toContain('Looking up')
  find('.quick').click()
  await nextTick()
  expect(panel()).toBeUndefined()
  expect(find('.primary .subtitle-word')).toBeNull()
  words()[1]!.click()
  expect(lookup.mock.calls[1]![0]).toEqual({ sourceLanguage: 'de', word: 'Bank', targetLanguage: 'en' })
})

it('keeps only the latest response even when the provider ignores cancellation', async () => {
  const { provider, lookup, responses } = delayed()
  const { load, panel, words } = setup(provider)
  await load()
  words()[0]!.click()
  words()[2]!.click()
  responses[1]!({ status: 'missing' })
  await vi.waitFor(() => expect(panel()).toContain('No entry'))
  responses[0]!({ status: 'failed' })
  await nextTick()
  await nextTick()
  expect(panel()).toContain('banco')
  expect(panel()).not.toContain('failed')
  expect(lookup.mock.calls[0]![1].aborted).toBe(true)
})

it.each(['resume', 'seek', 'expiry', 'replacement', 'episode', 'track', 'hide', 'disable', 'unmount'])('invalidates pending selections on %s', async reason => {
  const { provider, lookup, responses } = delayed()
  const { load, panel, words, player, contentId, find, update } = setup(provider)
  await load()
  if (reason === 'resume') await update({ paused: true })
  if (reason === 'expiry') {
    find('.interaction label:last-of-type input').click()
    await nextTick()
  }
  words()[0]!.click()
  await nextTick()
  expect(panel()).toContain('Looking up')
  switch (reason) {
    case 'resume': await update({ paused: false }); break
    case 'seek': await update({ seeking: true, currentTime: 2 }); break
    case 'expiry': await update({ currentTime: 5 }); break
    case 'replacement': player.value = { pause: () => true }; break
    case 'episode': contentId.value = 'two'; break
    case 'track': await load(1, 'en', 'bank'); break
    case 'hide': find('.visibility').click(); break
    case 'disable': find('.interaction input').click(); break
    case 'unmount': dispose!(); dispose = undefined
  }
  responses[0]!({ status: 'failed' })
  await nextTick()
  await nextTick()
  expect(lookup.mock.calls[0]![1].aborted).toBe(true)
  expect(panel()).toBeUndefined()
  if (reason === 'disable') expect(words()).toHaveLength(0)
})

it('pauses playing video once, never resumes and handles unavailable operations', async () => {
  const { load, pause, player, update, panel, words, find } = setup()
  await load()
  words()[0]!.click()
  await nextTick()
  expect(pause).toHaveBeenCalledOnce()
  expect(panel()).toContain('not yet available')
  await update({ paused: true })
  find('.dictionary button').click()
  await nextTick()
  expect(panel()).toBeUndefined()
  words()[1]!.click()
  expect(pause).toHaveBeenCalledOnce()
  await update({ paused: false })
  player.value = { pause: () => { throw Error() } }
  words()[0]!.click()
  await nextTick()
  expect(panel()).toContain('Could not pause')
  find('.interaction label:last-of-type input').click()
  await nextTick()
  words()[0]!.click()
  await nextTick()
  expect(panel()).not.toContain('Could not pause')
  const video = document.createElement('video')
  const playSpy = vi.spyOn(video, 'play')
  const pauseSpy = vi.spyOn(video, 'pause').mockImplementation(() => {})
  const adapter = new HTMLVideoAdapter(video)
  adapter.pause()
  expect(pauseSpy).not.toHaveBeenCalled()
  Object.defineProperty(video, 'paused', { value: false })
  adapter.pause()
  expect(pauseSpy).toHaveBeenCalledOnce()
  expect(playSpy).not.toHaveBeenCalled()
})

it('renders synthetic candidates, senses, missing, unsupported, error and unknown states', async () => {
  vi.useFakeTimers()
  const { load, panel, words, find } = setup(previewDictionary)
  await load()
  words()[0]!.click()
  await vi.advanceTimersByTimeAsync(200)
  expect(panel()).toContain('To go')
  expect(panel()).toContain('To be')
  expect(panel()).toContain('preterite')
  expect(panel()).not.toContain('Translation')
  await load(1, 'en-US', 'bank error unknown')
  for (const [i, expected] of ['river', 'Lookup failed', 'No entry'].entries()) {
    words()[i]!.click()
    await vi.advanceTimersByTimeAsync(200)
    expect(panel()).toContain(expected)
    if (!i) expect(panel()).toContain('financial')
  }
  await load(1, 'ja', '私は学生です。')
  words()[0]!.click()
  await nextTick()
  expect(panel()).toContain('not supported')
  await load(1, 'und', 'Unknown')
  expect(words()).toHaveLength(0)
  expect(find('.interaction').textContent).toContain('Unknown lower')
})

it('reports unknown metadata, cancellation and failures without assuming a default language', async () => {
  let state!: ReturnType<typeof useWordLookup>
  const app = createApp({ setup() { state = useWordLookup(); return () => null } })
  app.mount(document.createElement('div'))
  dispose = () => app.unmount()
  const cue = { id: '1', text: 'word', startTime: 0, endTime: 1 }
  const segment = segmentation.segmentWords('word', 'en')[0]!
  const provider = { ...previewDictionary, lookup: vi.fn(async () => { throw new Error('private') }) }
  await state.request(cue, segment, undefined, provider)
  expect(state.selection.value?.result.status).toBe('unknown')
  expect(provider.lookup).not.toHaveBeenCalled()
  await state.request(cue, segment, 'en', provider)
  expect(state.selection.value?.result.status).toBe('failed')
  provider.lookup.mockRejectedValueOnce(new DOMException('cancelled', 'AbortError'))
  await state.request(cue, segment, 'en', provider)
  expect(state.selection.value?.result.status).toBe('cancelled')
})

it('preserves independent interaction preferences across appearance reset and saves only configuration', async () => {
  vi.useFakeTimers()
  const write = vi.fn()
  const { load, find, words } = setup(undefined, { read: async () => ({ version: 1, enabled: false, pause: false }), write })
  await load()
  expect(words()).toHaveLength(0)
  find('.interaction input').click()
  await nextTick()
  expect(words()).toHaveLength(4)
  find('.tabs button:last-child').click()
  await nextTick()
  find('.settings button').click()
  await vi.advanceTimersByTimeAsync(300)
  expect(write).toHaveBeenCalledExactlyOnceWith({ version: 1, enabled: true, pause: false })
  for (const raw of [undefined, null, { version: 2, enabled: false }, { version: 1, enabled: 0, pause: 'false' }]) {
    expect(validateInteraction(raw)).toEqual({ version: 1, enabled: true, pause: true })
  }
})

it('keeps interaction available when preference storage fails', async () => {
  const fail = async () => { throw Error() }
  const { load, words, find } = setup(undefined, { read: fail, write: fail })
  await load()
  expect(words().length).toBeGreaterThan(0)
  expect(find('.panel').textContent).toContain('Storage unavailable')
})

it('handles fast seek notifications and unsubscribes the adapter', () => {
  const video = document.createElement('video')
  const changed = vi.fn()
  const stop = new HTMLVideoAdapter(video).subscribe(changed)
  video.dispatchEvent(new Event('seeking'))
  expect(changed.mock.lastCall?.[0].seeking).toBe(true)
  video.dispatchEvent(new Event('seeked'))
  expect(changed.mock.lastCall?.[0].seeking).toBe(false)
  stop()
  video.dispatchEvent(new Event('seeking'))
  expect(changed).toHaveBeenCalledTimes(3)
})

it('leaves playback alone with pause disabled and closes the request on a shortcut swap', async () => {
  const { words, load, pause, find, panel } = setup(previewDictionary)
  await load()
  find('.interaction label:last-of-type input').click()
  await nextTick()
  words()[0]!.focus()
  words()[0]!.click()
  await nextTick()
  expect(pause).not.toHaveBeenCalled()
  expect(panel()).toContain('Looking up')
  words()[0]!.dispatchEvent(new KeyboardEvent('keydown', {
    bubbles: true, composed: true, ctrlKey: true, shiftKey: true, altKey: true, code: 'Digit1',
  }))
  await nextTick()
  expect(panel()).toBeUndefined()
  expect(words()).toHaveLength(0)
})

it('shows only explicit translations and renders dictionary strings as text', async () => {
  const { words, load, find, panel } = setup({
    attribution: 'Synthetic',
    supports: () => true,
    async lookup() {
      return { status: 'found', candidates: [{
        word: 'example', pos: null, tags: [], source: 'test', senses: [{
          definitions: ['<b>Sample</b>'], tags: [], translations: [{ word: 'explicit', sense: null, tags: [] }],
        }],
      }] }
    },
  })
  await load()
  words()[0]!.click()
  await nextTick()
  await nextTick()
  expect(panel()).toContain('<b>Sample</b>')
  expect(panel()).toContain('Translation · explicit')
  expect(find('.dictionary b')).toBeNull()
})

it('keeps a pending lookup and playback state untouched when opening Options', async () => {
  const { provider, lookup } = delayed()
  const open = vi.fn(async () => {})
  const { load, words, panel, find, pause } = setup(provider, undefined, open)
  await load()
  words()[0]!.click()
  await nextTick()
  const pauses = pause.mock.calls.length
  find('[aria-label="Open extension options"]').click()
  await nextTick()
  expect(open).toHaveBeenCalledOnce()
  expect(pause).toHaveBeenCalledTimes(pauses)
  expect(lookup).toHaveBeenCalledOnce()
  expect(panel()).toContain('Looking up')
})

it('keeps inside clicks, retries the same word and dismisses outside', async () => {
  const { provider, lookup } = delayed()
  const { load, words, panel, find } = setup(provider)
  await load()
  words()[0]!.click()
  await nextTick()
  find('.dictionary-body').click()
  await nextTick()
  expect(panel()).toContain('Looking up')
  words()[0]!.click()
  await nextTick()
  expect(panel()).toContain('Looking up')
  expect(lookup).toHaveBeenCalledTimes(2)
  words()[1]!.click()
  await nextTick()
  document.body.click()
  await nextTick()
  expect(panel()).toBeUndefined()
})

it('distinguishes pack states and retains every synthetic sense', async () => {
  vi.useFakeTimers()
  const { load, words, panel } = setup(previewDictionary)
  await load(1,'en','unpacked installing unavailable Dense')
  for (const [index, text] of ['No dictionary installed','Installation in progress','not yet available','Preview sense 40'].entries()) {
    words()[index]!.click()
    await vi.advanceTimersByTimeAsync(200)
    expect(panel()).toContain(text)
  }
})

it('repositions on fullscreen and disconnects after losing its anchor', async () => {
  const { load, words, panel, find } = setup(delayed().provider)
  await load()
  const disconnect = vi.fn()
  const observe = vi.fn()
  vi.stubGlobal('ResizeObserver', class { observe = observe; disconnect = disconnect })
  try {
    words()[0]!.click()
    await nextTick()
    const layer = find('.dictionary-layer')
    Object.defineProperties(layer, {clientWidth:{value:600},clientHeight:{value:400}})
    layer.getBoundingClientRect = () => new DOMRect(0,0,600,400)
    find('.caption-group').getBoundingClientRect = () => new DOMRect(0,300,600,50)
    words()[0]!.getBoundingClientRect = () => new DOMRect(20,300,50,20)
    document.dispatchEvent(new Event('fullscreenchange'))
    await vi.waitFor(() => expect(find('.dictionary').style.left).toBe('6px'))
    expect(observe).toHaveBeenCalledWith(layer)
    words()[0]!.remove()
    await vi.waitFor(() => expect(panel()).toBeUndefined())
    expect(disconnect).toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})
