import { createApp, nextTick, shallowRef } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import { LocalCatalogSubtitleProvider } from '../src/services/LocalCatalogSubtitleProvider'
import type { AvailableSubtitleTrack, SubtitleProvider } from '../src/services/SubtitleProvider'
import { useLocalSubtitleTracks } from '../src/services/useLocalSubtitleTracks'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import english from './fixtures/en.ttml?raw'

const fixtures = import.meta.glob<string>('../public/subtitle-catalog/*.ttml', { eager: true, query: '?raw', import: 'default' })
const catalogReader = () => vi.fn(async (asset: string) => fixtures[`../public/subtitle-catalog/${asset}`]!)

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

function metadata(contentId: string, languageCode: string): AvailableSubtitleTrack {
  return { id: `${contentId}:${languageCode}`, contentId, languageCode, label: languageCode, captionType: 'regular' }
}

describe('local subtitle catalog', () => {
  it('discovers all variants and caption types without reading a subtitle file', async () => {
    const read = catalogReader()
    const provider = new LocalCatalogSubtitleProvider(read)
    const { catalog, setContent, select, selections, swap } = useLocalSubtitleTracks(provider)
    await setContent('1')
    expect(catalog.value.tracks.map(({ languageCode, captionType }) => [languageCode, captionType])).toEqual([
      ['pt-BR', 'regular'], ['pt-BR', 'sdh'], ['pt-PT', 'forced'], ['ja', 'cc'], ['ar', 'regular'],
    ])
    expect(new Set(catalog.value.tracks.map(track => track.id)).size).toBe(5)
    expect(read).not.toHaveBeenCalled()

    await Promise.all([select(0, '1:ja:cc'), select(1, '1:ar:regular')])
    expect(read.mock.calls).toEqual([['ja-cc.ttml', expect.any(AbortSignal)], ['ar.ttml', expect.any(AbortSignal)]])
    expect(selections.value[0].loaded?.track.cues[0]?.text).toContain('ランタン')
    swap()
    expect(selections.value.map(slot => slot.loaded?.track.languageCode)).toEqual(['ar', 'ja'])
    expect(read).toHaveBeenCalledTimes(2)
  })

  it('renders discovered choices and updates the overlay and selectors as episodes change', async () => {
    const provider = new LocalCatalogSubtitleProvider(catalogReader())
    const contentId = shallowRef<string | null>('1')
    const playback = shallowRef<VideoPlaybackState | null>({
      currentTime: 1, paused: true, ended: false, seeking: false, playbackRate: 1,
    })
    const container = document.createElement('div')
    const app = createApp(SubtitleOverlay, { provider, contentId, playback })
    app.mount(container)
    try {
      await Promise.resolve()
      await nextTick()
      const [first, second] = container.querySelectorAll('select')
      expect(first!.options).toHaveLength(6)
      expect(first!.textContent).toContain('(pt-PT) · Forced')
      first!.value = '1:ja:cc'
      first!.dispatchEvent(new Event('change'))
      await vi.waitFor(() => expect(container.querySelector('.cue')?.textContent).toContain('ランタン'))

      Array.from(container.querySelectorAll('button')).find(button => button.textContent === 'Swap tracks')!.click()
      await nextTick()
      expect(second!.value).toBe('1:ja:cc')
      expect(first!.value).toBe('')

      contentId.value = '2'
      await Promise.resolve()
      await nextTick()
      expect(container.querySelector('.cue')).toBeNull()
      expect(first!.options).toHaveLength(3)
      expect(first!.textContent).toContain('(ja) · SDH')
      expect(second!.value).toBe('')
    } finally {
      app.unmount()
    }
  })
})

describe('subtitle provider request lifecycle', () => {
  it('handles empty catalogs, discovery errors, unavailable tracks, load errors, and malformed responses', async () => {
    const track = metadata('1', 'sr-Latn-RS')
    const discover = vi.fn<SubtitleProvider['discover']>()
      .mockRejectedValueOnce(new Error('private diagnostics'))
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([track])
    const load = vi.fn<SubtitleProvider['load']>()
      .mockRejectedValueOnce(new Error('bad response'))
      .mockResolvedValueOnce('<tt><body></tt>')
      .mockResolvedValueOnce(english)
    const tracks = useLocalSubtitleTracks({ discover, load })
    await tracks.setContent('unreachable')
    expect(tracks.catalog.value.error).toBe('Could not discover subtitle tracks.')
    await tracks.setContent('empty')
    expect(tracks.catalog.value).toEqual({ tracks: [], loading: false })
    await tracks.setContent('1')
    await tracks.select(0, 'missing')
    expect(tracks.selections.value[0].error).toBe('Subtitle track is unavailable.')
    expect(load).not.toHaveBeenCalled()
    await tracks.select(0, track.id)
    expect(tracks.selections.value[0].error).toBe('Could not load the selected subtitle track.')
    await tracks.select(0, track.id)
    expect(tracks.selections.value[0].error).toBe('The provider returned invalid TTML.')
    await tracks.select(0, track.id)
    expect(tracks.selections.value[0].loaded?.track.languageCode).toBe('sr-Latn-RS')
  })

  it('aborts replacement selections without affecting the other slot and ignores late results', async () => {
    const first = metadata('1', 'cy')
    const second = metadata('1', 'ko')
    const pending = deferred<string>()
    const load = vi.fn<SubtitleProvider['load']>().mockReturnValueOnce(pending.promise).mockResolvedValue(english)
    const tracks = useLocalSubtitleTracks({ discover: async () => [first, second], load })
    await tracks.setContent('1')
    const original = tracks.select(0, first.id)
    expect(tracks.selections.value[0].loading).toBe(true)
    await tracks.select(1, first.id)
    expect(load.mock.calls[0]![1].aborted).toBe(false)
    await tracks.select(0, second.id)
    expect(load.mock.calls[0]![1].aborted).toBe(true)
    pending.resolve(english)
    await original
    expect(tracks.selections.value.map(slot => slot.loaded?.track.languageCode)).toEqual(['ko', 'cy'])
  })

  it('aborts discovery and track loading on episode changes even if the provider ignores the signal', async () => {
    const old = metadata('1', 'ca')
    const current = metadata('3', 'eu')
    const lateCatalog = deferred<AvailableSubtitleTrack[]>()
    const lateTrack = deferred<string>()
    const discover = vi.fn<SubtitleProvider['discover']>().mockResolvedValueOnce([old])
      .mockReturnValueOnce(lateCatalog.promise).mockResolvedValueOnce([current])
    const load = vi.fn<SubtitleProvider['load']>().mockReturnValueOnce(lateTrack.promise)
    const tracks = useLocalSubtitleTracks({ discover, load })
    await tracks.setContent('1')
    const firstLoad = tracks.select(0, old.id)
    const secondCatalog = tracks.setContent('2')
    expect(tracks.catalog.value.loading).toBe(true)
    await tracks.setContent('3')
    expect(load.mock.calls[0]![1].aborted).toBe(true)
    expect(discover.mock.calls[1]![1].aborted).toBe(true)
    lateCatalog.resolve([metadata('2', 'pl')])
    lateTrack.reject(new Error('late provider failure'))
    await Promise.all([firstLoad, secondCatalog])
    expect(tracks.catalog.value.tracks).toEqual([current])
    expect(tracks.selections.value).toEqual([{}, {}])
  })
})
