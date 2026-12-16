import { createApp, nextTick, shallowRef } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import * as parser from '../src/services/TTMLParser'
import { startPlayerOverlay } from '../src/services/PlayerOverlayLifecycle'
import { detectPlatform } from '../src/services/PlatformAdapter'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import de from './fixtures/de.ttml?raw'
import es from './fixtures/es.ttml?raw'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.replaceChildren()
  Reflect.deleteProperty(document, 'fullscreenElement')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function mount() {
  const host = document.createElement('test-overlay')
  const root = host.attachShadow({ mode: 'closed' })
  const container = document.createElement('div')
  root.append(container)
  document.body.append(host)
  const playback = shallowRef<VideoPlaybackState | null>({ currentTime: 1, paused: true, ended: false, playbackRate: 1, seeking: false })
  const contentId = shallowRef<string | null>('1')
  const contentRevision = shallowRef(0)
  const app = createApp(SubtitleOverlay, { playback, contentId, contentRevision })
  app.mount(container)
  const dispose = () => app.unmount()
  cleanup = dispose
  const find = (css: string) => container.querySelector<HTMLElement>(css)!
  for (const [index, xml] of [de, es].entries()) {
    const file = find('#subtitle-file-' + index)
    Object.defineProperty(file, 'files', { value: [{ name: index + '.ttml', text: async () => xml }] })
    file.dispatchEvent(new Event('change'))
  }
  await Promise.resolve()
  await nextTick()
  async function edit() {
    find('.brand').click()
    await nextTick()
    find('.tabs button:last-child').click()
    await nextTick()
  }
  return { host, root, find, edit, playback, contentId, dispose, contentRevision }
}

function shortcut(n: number, target: EventTarget = document.body, extra: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    bubbles: true, composed: true, cancelable: true, ctrlKey: true, shiftKey: true, altKey: true, code: 'Digit' + n, ...extra,
  })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

function change(input: HTMLElement, value: string) {
  const control = input as HTMLInputElement | HTMLSelectElement
  control.value = value
  input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'))
}

it('shrinks overflowing lines and restores the requested size when space returns', async () => {
  let resize!: () => void
  const disconnect = vi.fn()
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resize = callback }
    observe() {}
    disconnect = disconnect
  })
  const { find } = await mount()
  const area = find('.captions')
  const track = find('.primary')
  const group = find('.caption-group')
  Object.defineProperty(area, 'clientHeight', { value: 160 })
  let available = 60
  Object.defineProperty(track, 'clientHeight', { get: () => available })
  Object.defineProperty(track, 'scrollHeight', { get: () => 100 * Number(area.style.getPropertyValue('--fit') || 1) })
  Object.defineProperty(group, 'scrollHeight', { get: () => 320 * Number(area.style.getPropertyValue('--fit') || 1), configurable: true })
  resize()
  expect(area.style.getPropertyValue('--fit')).toBe('0.5')
  Reflect.deleteProperty(group, 'scrollHeight')
  resize()
  expect(Number(area.style.getPropertyValue('--fit'))).toBeCloseTo(0.6, 1)
  available = 120
  resize()
  expect(area.style.getPropertyValue('--fit')).toBe('1')
  cleanup!()
  cleanup = undefined
  expect(disconnect).toHaveBeenCalledOnce()
})

it('updates display slots without re-parsing, preserves style on swap and resets only appearance', async () => {
  const parse = vi.spyOn(parser, 'parseTTML')
  const { find, edit, playback } = await mount()
  expect(find('.primary').textContent).toContain('Café!\nBis später.')
  await edit()
  for (const [name, value] of Object.entries({
    'primary font size': '44', 'secondary font size': '16', 'primary color': '#ff0000', 'secondary color': '#0000ff',
    'primary weight': '400', 'secondary weight': '800', Opacity: '50', 'Track spacing': '23', 'Height from bottom': '75',
  })) change(find('[aria-label="' + name + '"]'), value)
  change(find('.settings > .row input'), '#abcdef')
  await nextTick()
  const style = find('.captions').style
  expect(style.getPropertyValue('--back')).toBe('#abcdef80')
  expect(style.getPropertyValue('--gap')).toBe('23px')
  expect(style.getPropertyValue('--lift')).toBe('75%')
  expect(find('.primary').style.color).toBe('rgb(255, 0, 0)')
  expect(find('.secondary').style.color).toBe('rgb(0, 0, 255)')
  expect(find('.primary').style.fontWeight).toBe('400')
  expect(find('.secondary').style.fontWeight).toBe('800')
  find('.quick').click()
  await nextTick()
  expect(find('.primary').lang).toBe('es')
  expect(find('.primary').style.getPropertyValue('--size')).toBe('44px')
  expect(find('.secondary').style.getPropertyValue('--size')).toBe('16px')
  find('.settings button').click()
  await nextTick()
  expect(style.getPropertyValue('--lift')).toBe('10%')
  expect(style.getPropertyValue('--gap')).toBe('8px')
  expect(find('.primary').lang).toBe('es')
  expect(find('.secondary').lang).toBe('de')
  expect(playback.value?.currentTime).toBe(1)
  expect(parse).toHaveBeenCalledTimes(2)
  playback.value = { ...playback.value!, currentTime: 2.35 }
  await nextTick()
  expect(find('.caption-group').children).toHaveLength(1)
  expect(find('.secondary').lang).toBe('de')
})

it('runs shortcuts once, retains selections when hidden and removes listeners', async () => {
  const { find, host, playback } = await mount()
  expect(find('.brand').getAttribute('aria-expanded')).toBe('false')
  expect(shortcut(3)).toBe(true)
  shortcut(1)
  await nextTick()
  expect(find('.brand').getAttribute('aria-expanded')).toBe('true')
  expect(find('.primary').lang).toBe('es')
  shortcut(2)
  await nextTick()
  expect(find('.cue')).toBeNull()
  find('.visibility').click()
  await nextTick()
  expect(find('.primary').lang).toBe('es')
  host.hidden = true
  expect(shortcut(2)).toBe(false)
  host.hidden = false
  playback.value = null
  expect(shortcut(3)).toBe(false)
  playback.value = { currentTime: 1, paused: true, ended: false, playbackRate: 1, seeking: false }
  const remove = vi.spyOn(window, 'removeEventListener')
  cleanup!()
  cleanup = undefined
  expect(remove).toHaveBeenCalledWith('keydown', expect.any(Function))
  expect(shortcut(2)).toBe(false)
})

it('ignores editing, selectors, closed-root focus, repeats, composition and unrelated keys', async () => {
  const { find, edit } = await mount()
  await edit()
  for (const tag of ['input', 'textarea', 'select', 'button', 'div']) {
    const node = document.createElement(tag)
    if (tag === 'div') node.setAttribute('contenteditable', 'true')
    document.body.append(node)
    expect(shortcut(1, node)).toBe(false)
  }
  for (const extra of [{ repeat: true }, { isComposing: true }, { ctrlKey: false }, { metaKey: true }]) {
    expect(shortcut(1, document.body, extra)).toBe(false)
  }
  expect(shortcut(8)).toBe(false)
  for (const css of ['input[type=range]', 'select', 'input[type=color]']) {
    const control = find(css)
    control.focus()
    expect(shortcut(2, control)).toBe(false)
  }
})

it('keeps one styled surface through resize, replacement, fullscreen and episode changes', async () => {
  history.replaceState(null, '', '/netflix-test.html?episode=1')
  const { find, edit, host, playback, dispose, contentId, contentRevision } = await mount()
  const stage = document.createElement('div')
  let video = document.createElement('video')
  video.currentTime = 1
  stage.append(video)
  document.body.append(stage)
  const platform = detectPlatform(new URL('http://localhost/netflix-test.html'))!
  const factory = vi.fn(() => ({
    host, dispose, updatePlayback(state: VideoPlaybackState | null) { playback.value = state },
    clearTracks() { contentRevision.value++ }, setContent(id: string | null) { contentId.value = id },
  }))
  cleanup = startPlayerOverlay(document, platform, factory, vi.fn())
  await edit()
  change(find('[aria-label="Height from bottom"]'), '66')
  await nextTick()
  const replacement = document.createElement('video')
  replacement.currentTime = 1
  video.replaceWith(replacement)
  video = replacement
  vi.spyOn(video, 'getBoundingClientRect').mockReturnValue(new DOMRect(4, 8, 480, 270))
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.dispatchEvent(new Event('resize'))
  expect(host.style.width).toBe('480px')
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: stage })
  document.dispatchEvent(new Event('fullscreenchange'))
  expect(host.parentElement).toBe(stage)
  expect(find('.captions').style.getPropertyValue('--lift')).toBe('66%')
  Reflect.deleteProperty(document, 'fullscreenElement')
  document.dispatchEvent(new Event('fullscreenchange'))
  expect(host.parentElement).toBe(document.body)
  shortcut(1)
  await nextTick()
  expect(find('.primary').lang).toBe('es')
  history.pushState(null, '', '?episode=2')
  window.dispatchEvent(new PopStateEvent('popstate'))
  await nextTick()
  expect(find('.cue')).toBeNull()
  expect(find('.captions').style.getPropertyValue('--lift')).toBe('66%')
  expect(factory).toHaveBeenCalledOnce()
})
