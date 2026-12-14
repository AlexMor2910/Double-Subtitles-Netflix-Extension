import { expect, it } from 'vitest'
import { createApp, nextTick, shallowRef } from 'vue'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import english from './fixtures/en.ttml?raw'

it('clears the overlay files and captions when the content revision changes', async () => {
  const playback = shallowRef<VideoPlaybackState | null>({
    currentTime: 1, paused: true, ended: false, seeking: false, playbackRate: 1,
  })
  const contentRevision = shallowRef(0)
  const container = document.createElement('div')
  const app = createApp(SubtitleOverlay, { playback, contentRevision })
  app.mount(container)

  try {
    const input = container.querySelector<HTMLInputElement>('input[type=file]')!
    Object.defineProperty(input, 'files', { value: [{ name: 'en.ttml', text: async () => english }] })
    input.dispatchEvent(new Event('change'))
    await Promise.resolve()
    await nextTick()
    expect(container.querySelector('.cue')).not.toBeNull()

    contentRevision.value++
    await nextTick()
    expect(container.querySelector('.cue')).toBeNull()
    expect(container.textContent).not.toContain('en.ttml')
  } finally {
    app.unmount()
  }
})

it('renders selected TTML as text and follows playback, visibility, and clear controls', async () => {
  const playback = shallowRef<VideoPlaybackState | null>(null)
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp(SubtitleOverlay, { playback })
  app.mount(container)

  try {
    expect(container.querySelector('[role="status"]')?.textContent).toContain('Waiting for a video')

    const input = container.querySelector<HTMLInputElement>('input[type=file]')!
    const xml = english.replace('Greetings from the café!', '&lt;b&gt;A subtitle&lt;/b&gt;')
    Object.defineProperty(input, 'files', { value: [{ name: 'en.ttml', text: async () => xml }] })
    input.dispatchEvent(new Event('change'))
    await Promise.resolve()
    playback.value = { currentTime: 1, paused: true, ended: false, seeking: false, playbackRate: 1 }
    await nextTick()

    expect(container.querySelector('.cue')?.textContent).toBe('<b>A subtitle</b>\nSee you later.')
    expect(container.querySelector('.cue b')).toBeNull()

    const toggle = container.querySelector<HTMLInputElement>('input[type=checkbox]')!
    toggle.checked = false
    toggle.dispatchEvent(new Event('change'))
    await nextTick()
    expect(container.querySelector('.cue')).toBeNull()

    toggle.checked = true
    toggle.dispatchEvent(new Event('change'))
    await nextTick()
    expect(container.querySelector('.cue')).not.toBeNull()

    Array.from(container.querySelectorAll('button')).find(button => button.textContent === 'Clear tracks')!.click()
    await nextTick()
    expect(container.querySelector('.cue')).toBeNull()
    expect(container.textContent).not.toContain('en.ttml')
  } finally {
    app.unmount()
    container.remove()
  }
})
