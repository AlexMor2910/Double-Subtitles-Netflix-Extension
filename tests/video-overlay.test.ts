import { afterEach, describe, expect, it, vi } from 'vitest'
import { observeVideo, type VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { getActiveCues } from '../src/services/SubtitleSynchronizer'
import { useLocalSubtitleTracks } from '../src/services/useLocalSubtitleTracks'
import german from './fixtures/de.ttml?raw'
import spanish from './fixtures/es.ttml?raw'

function subtitleFile(name: string, xml: string) {
  return { name, text: async () => xml }
}

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('video overlay synchronization', () => {
  it('evaluates both tracks against the video clock through playback, seeking, and rate changes', async () => {
    const { selections, load } = useLocalSubtitleTracks()
    await Promise.all([load(0, subtitleFile('de.ttml', german)), load(1, subtitleFile('es.ttml', spanish))])
    const video = document.createElement('video')
    const paused = vi.spyOn(video, 'paused', 'get').mockReturnValue(true)
    const seeking = vi.spyOn(video, 'seeking', 'get').mockReturnValue(false)
    let nextFrame: FrameRequestCallback | undefined
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      nextFrame = callback
      return 1
    })
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame')
    document.body.append(video)

    const render = vi.fn((_: HTMLVideoElement | null, state: VideoPlaybackState | null) =>
      selections.value.map(({ loaded }) => loaded && state
        ? getActiveCues(loaded.track, state.currentTime).map(cue => cue.id)
        : []),
    )
    const stop = observeVideo(document, render)
    try {
      expect(render).toHaveLastReturnedWith([[], []])
      video.currentTime = 1
      paused.mockReturnValue(false)
      video.dispatchEvent(new Event('play'))
      expect(render).toHaveLastReturnedWith([['de-first'], ['es-first']])

      video.currentTime = 2.1
      nextFrame?.(0)
      expect(render).toHaveLastReturnedWith([['de-first', 'de-overlap'], ['es-first']])

      video.playbackRate = 2
      video.dispatchEvent(new Event('ratechange'))
      expect(render).toHaveBeenLastCalledWith(video, expect.objectContaining({ playbackRate: 2 }))

      paused.mockReturnValue(true)
      video.dispatchEvent(new Event('pause'))
      expect(render).toHaveBeenLastCalledWith(video, expect.objectContaining({ paused: true }))
      expect(cancelFrame).toHaveBeenCalledWith(1)

      video.currentTime = 3
      seeking.mockReturnValue(true)
      video.dispatchEvent(new Event('seeking'))
      expect(render).toHaveBeenLastCalledWith(video, expect.objectContaining({ seeking: true }))
      seeking.mockReturnValue(false)
      video.dispatchEvent(new Event('seeked'))
      expect(render).toHaveLastReturnedWith([['de-next'], ['es-next']])

      video.currentTime = 4
      video.dispatchEvent(new Event('timeupdate'))
      expect(render).toHaveLastReturnedWith([[], ['es-next']])
    } finally {
      stop()
    }
  })

  it('reports missing video, follows insertion and replacement, and cleans up listeners and frames', async () => {
    const report = vi.fn()
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame')
    const stop = observeVideo(document, report)
    try {
      expect(report).toHaveBeenLastCalledWith(null, null)
      const original = document.createElement('video')
      document.body.append(original)
      await Promise.resolve()
      expect(report).toHaveBeenLastCalledWith(original, expect.objectContaining({ currentTime: 0 }))

      const replacement = document.createElement('video')
      vi.spyOn(replacement, 'paused', 'get').mockReturnValue(false)
      replacement.currentTime = 2
      original.replaceWith(replacement)
      await Promise.resolve()
      expect(report).toHaveBeenLastCalledWith(replacement, expect.objectContaining({ currentTime: 2 }))
      report.mockClear()
      original.dispatchEvent(new Event('timeupdate'))
      expect(report).not.toHaveBeenCalled()

      replacement.remove()
      await Promise.resolve()
      expect(report).toHaveBeenLastCalledWith(null, null)
      document.body.append(replacement)
      await Promise.resolve()
      cancelFrame.mockClear()
      stop()
      expect(cancelFrame).toHaveBeenCalledOnce()

      report.mockClear()
      replacement.dispatchEvent(new Event('timeupdate'))
      replacement.replaceWith(original)
      await Promise.resolve()
      expect(report).not.toHaveBeenCalled()
    } finally {
      stop()
    }
  })
})

describe('local overlay tracks', () => {
  it('swaps track order and clears both slots', async () => {
    const { selections, load, swap, clear } = useLocalSubtitleTracks()
    await Promise.all([load(0, subtitleFile('de.ttml', german)), load(1, subtitleFile('es.ttml', spanish))])
    swap()
    expect(selections.value.map(({ loaded }) => loaded?.track.languageCode)).toEqual(['es', 'de'])
    clear()
    expect(selections.value).toEqual([{}, {}])
  })

  it('discards pending file reads after swapping or clearing tracks', async () => {
    const { selections, load, swap, clear } = useLocalSubtitleTracks()
    await load(1, subtitleFile('es.ttml', spanish))
    const pendingSwap = load(0, subtitleFile('de.ttml', german))
    swap()
    await pendingSwap
    expect(selections.value.map(({ loaded }) => loaded?.filename)).toEqual(['es.ttml', undefined])
    const pendingClear = load(1, subtitleFile('de.ttml', german))
    clear()
    await pendingClear
    expect(selections.value).toEqual([{}, {}])
  })
})
