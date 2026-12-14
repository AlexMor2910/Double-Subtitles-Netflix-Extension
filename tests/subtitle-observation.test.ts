import { createApp, nextTick, shallowRef } from 'vue'
import { expect, it, vi } from 'vitest'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import { observeCompletedSubtitles, type CompletedRequest, type ObservationContext } from '../src/services/SubtitleObservation'
import german from '../public/registered-subtitles/1/de-DE.regular.ttml?raw'
import spanish from '../public/registered-subtitles/1/es-419.cc.ttml?raw'

const origin = 'http://localhost:5173'
const resource = (asset: string) => `${origin}/registered-subtitles/${asset}.ttml`

function observerFixture(provider: RegisteredSubtitleProvider) {
  const listeners = new Set<(request: CompletedRequest) => void>()
  const events = {
    addListener: (listener: (request: CompletedRequest) => void) => listeners.add(listener),
    removeListener: (listener: (request: CompletedRequest) => void) => listeners.delete(listener),
  }
  let context: ObservationContext = { origin, contentId: '1', epoch: 'initial' }
  provider.activate(context.contentId)
  const getContext = vi.fn(async () => context)
  const stop = observeCompletedSubtitles(events, getContext, async message => {
    if (message.epoch === context.epoch) provider.register(message.track, message.xml)
  })

  return {
    stop,
    listeners,
    getContext,
    changeEpisode() {
      context = { ...context, contentId: '2', epoch: 'next' }
      provider.activate(context.contentId)
    },
    async emit(url: string, xml: string, status = 200, encoding?: string) {
      const getContent = vi.fn<CompletedRequest['getContent']>(callback => callback(xml, encoding))
      listeners.forEach(listener => listener({ request: { url, method: 'GET' }, response: { status }, getContent }))
      await Promise.resolve()
      return getContent
    },
    async deferRead() {
      const getContent = vi.fn<CompletedRequest['getContent']>()
      listeners.forEach(listener => listener({
        request: { url: resource('1/de-DE.regular'), method: 'GET' }, response: { status: 200 }, getContent,
      }))
      await Promise.resolve()
      return getContent.mock.calls[0]![0]
    },
  }
}

it('refreshes both selectors as German and Spanish finish loading and displays both cues at once', async () => {
  const provider = new RegisteredSubtitleProvider()
  const observer = observerFixture(provider)
  const contentId = shallowRef<string | null>('1')
  const playback = shallowRef<VideoPlaybackState | null>({
    currentTime: 1, paused: true, ended: false, seeking: false, playbackRate: 1,
  })
  const container = document.createElement('div')
  const app = createApp(SubtitleOverlay, { playback, provider, contentId })
  app.mount(container)
  try {
    const [first, second] = container.querySelectorAll('select')
    expect(first!.options).toHaveLength(1)
    await observer.emit(resource('1/de-DE.regular'), german)
    await vi.waitFor(() => expect(first!.options).toHaveLength(2))
    first!.value = 'observed:1:de-de:regular'
    first!.dispatchEvent(new Event('change'))
    await vi.waitFor(() => expect(container.querySelector('.cue')?.textContent).toBe('Der Zug kommt gleich.'))

    await observer.emit(resource('1/es-419.cc'), spanish)
    await vi.waitFor(() => expect(second!.options).toHaveLength(3))
    expect(first!.value).toBe('observed:1:de-de:regular')
    expect(second!.textContent).toContain('(es-419) · CC')
    second!.value = 'observed:1:es-419:cc'
    second!.dispatchEvent(new Event('change'))
    await vi.waitFor(() => expect(container.querySelectorAll('.cue')).toHaveLength(2))
    expect(container.querySelectorAll('.cue')[1]?.textContent).toContain('El tren está por llegar.')

    observer.changeEpisode()
    contentId.value = '2'
    await nextTick()
    expect(container.querySelectorAll('.cue')).toHaveLength(0)
    expect(first!.options).toHaveLength(1)
  } finally {
    observer.stop()
    app.unmount()
  }
})

it('accepts readable cached responses, decodes base64, and suppresses duplicate tracks', async () => {
  const provider = new RegisteredSubtitleProvider()
  const observer = observerFixture(provider)
  const signal = new AbortController().signal
  const listener = vi.fn()
  const unsubscribe = provider.subscribe(listener)
  try {
    await observer.emit(resource('1/de-DE.regular'), '', 304)
    expect(await provider.discover('1', signal)).toEqual([])
    await observer.emit(resource('1/de-DE.regular'), german, 304)
    await observer.emit(resource('1/de-DE.regular'), german)
    const base64 = btoa(Array.from(new TextEncoder().encode(spanish), byte => String.fromCharCode(byte)).join(''))
    await observer.emit(resource('1/es-419.cc'), base64, 200, 'base64')
    const tracks = await provider.discover('1', signal)
    expect(tracks.map(track => [track.languageCode, track.captionType])).toEqual([['de-DE', 'regular'], ['es-419', 'cc']])
    expect(listener).toHaveBeenCalledTimes(2)
    expect(await provider.load(tracks[1]!, signal)).toBe(spanish)
  } finally {
    unsubscribe()
    observer.stop()
  }
})

it('ignores invalid documents, mismatched languages, unrelated URLs, and inactive episodes', async () => {
  const provider = new RegisteredSubtitleProvider()
  const observer = observerFixture(provider)
  try {
    expect(await observer.emit(`${origin}/unrelated.ttml`, german)).not.toHaveBeenCalled()
    expect(await observer.emit('https://www.netflix.com/registered-subtitles/1/de-DE.regular.ttml', german)).not.toHaveBeenCalled()
    expect(await observer.emit(resource('1/de-DE.regular') + '?other=1', german)).not.toHaveBeenCalled()
    expect(await observer.emit('http://localhost:9000/registered-subtitles/1/de-DE.regular.ttml', german)).not.toHaveBeenCalled()
    expect(await observer.emit(resource('2/de-DE.regular'), german)).not.toHaveBeenCalled()
    expect(await observer.emit(resource('1/de-DE.regular'), german, 404)).not.toHaveBeenCalled()
    await observer.emit(resource('1/de-DE.regular'), '<tt><p></tt>')
    await observer.emit(resource('1/de-DE.regular'), spanish)
    expect(await provider.discover('1', new AbortController().signal)).toEqual([])
  } finally {
    observer.stop()
  }
})

it('drops delayed reads across episode changes and stops observing when DevTools closes', async () => {
  const provider = new RegisteredSubtitleProvider()
  const observer = observerFixture(provider)
  const oldBody = await observer.deferRead()
  observer.changeEpisode()
  oldBody(german)
  const signal = new AbortController().signal
  expect(await provider.discover('2', signal)).toEqual([])
  await observer.emit(resource('2/es-419.cc'), spanish)
  expect(await provider.discover('2', signal)).toHaveLength(1)

  const request = vi.fn<CompletedRequest['getContent']>()
  observer.listeners.forEach(listener => listener({
    request: { url: resource('2/de-DE.regular'), method: 'GET' }, response: { status: 200 }, getContent: request,
  }))
  await Promise.resolve()
  const lateBody = request.mock.calls[0]![0]
  observer.stop()
  lateBody(german)
  expect(observer.listeners.size).toBe(0)
  expect(await observer.emit(resource('2/de-DE.regular'), german)).not.toHaveBeenCalled()
  expect(await provider.discover('2', signal)).toHaveLength(1)
})
