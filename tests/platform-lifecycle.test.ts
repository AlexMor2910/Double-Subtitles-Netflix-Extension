import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { detectPlatform } from '../src/services/PlatformAdapter'
import { startPlayerOverlay } from '../src/services/PlayerOverlayLifecycle'

const simulate = () => detectPlatform(new URL('http://localhost/netflix-test.html'))!
let stop: (() => void) | undefined

function start(platform = simulate()) {
  const surface = {
    host: document.createElement('bilingual-subtitle-overlay'),
    updatePlayback: vi.fn(),
    clearTracks: vi.fn(),
    dispose: vi.fn(),
  }
  const mount = vi.fn(() => surface)
  const report = vi.fn()
  stop = startPlayerOverlay(document, platform, mount, report)
  return { ...surface, report, mount }
}

beforeEach(() => history.replaceState(null, '', '/netflix-test.html?episode=1'))
afterEach(() => {
  stop?.()
  stop = undefined
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'fullscreenElement')
})

describe('platform selection', () => {
  it('recognizes the loopback fixtures and Netflix HTTPS while rejecting unrelated origins', () => {
    expect(detectPlatform(new URL('http://127.0.0.1:5173/overlay-test.html'))?.id).toBe('local')
    expect(simulate().id).toBe('netflix')
    expect(detectPlatform(new URL('https://www.netflix.com/watch/123'))?.id).toBe('netflix')
    expect(detectPlatform(new URL('https://www.netflix.com.example/watch/123'))).toBeNull()
    expect(detectPlatform(new URL('http://www.netflix.com/watch/123'))).toBeNull()
    expect(detectPlatform(new URL('http://localhost/'))).toBeNull()
  })

  it('waits off watch routes and prefers the largest video by DOM bounds', () => {
    const platform = detectPlatform(new URL('https://www.netflix.com'))!
    const preview = document.createElement('video')
    const player = document.createElement('video')
    vi.spyOn(player, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 640, 480))
    document.body.append(preview, player)
    history.replaceState(null, '', '/browse')
    expect(platform.findVideo(document)).toBeNull()
    history.replaceState(null, '', '/watch/100?tracking=1')
    expect(platform.contentKey(document, player)).toBe('100')
    expect(platform.findVideo(document)).toBe(player)
  })
})

describe('player overlay lifecycle', () => {
  it('clears the registration scope while a document is in the back-forward cache and reopens it on restore', () => {
    const host = document.createElement('bilingual-subtitle-overlay')
    const setContent = vi.fn()
    const clearTracks = vi.fn()
    stop = startPlayerOverlay(document, simulate(), () => ({
      host, setContent, clearTracks, updatePlayback: vi.fn(), dispose: vi.fn(),
    }), vi.fn())
    expect(setContent).toHaveBeenLastCalledWith('1')

    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
    expect(clearTracks).toHaveBeenCalledOnce()
    expect(setContent).toHaveBeenLastCalledWith(null)
    window.dispatchEvent(new PopStateEvent('popstate'))
    expect(setContent).toHaveBeenCalledTimes(2)
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    expect(setContent).toHaveBeenLastCalledWith('1')
  })

  it('discovers delayed video and maintains one overlay across replacement and cleanup', async () => {
    const { host, report, updatePlayback, dispose, clearTracks } = start()
    const duplicateMount = vi.fn()
    startPlayerOverlay(document, simulate(), duplicateMount, vi.fn())()
    expect(duplicateMount).not.toHaveBeenCalled()
    expect(report).toHaveBeenCalledWith('waiting for video')
    expect(updatePlayback).toHaveBeenLastCalledWith(null)

    const original = document.body.appendChild(document.createElement('video'))
    await Promise.resolve()
    expect(report).toHaveBeenCalledWith('video discovered')
    const replacement = document.createElement('video')
    replacement.currentTime = 3
    original.replaceWith(replacement)
    await Promise.resolve()
    expect(report).toHaveBeenCalledWith('video replaced')
    expect(updatePlayback).toHaveBeenLastCalledWith(expect.objectContaining({ currentTime: 3 }))
    updatePlayback.mockClear()
    original.dispatchEvent(new Event('timeupdate'))
    expect(updatePlayback).not.toHaveBeenCalled()
    expect(document.querySelectorAll(host.localName)).toHaveLength(1)
    expect(clearTracks).not.toHaveBeenCalled()

    stop?.()
    replacement.dispatchEvent(new Event('timeupdate'))
    expect(updatePlayback).not.toHaveBeenCalled()
    expect(host.isConnected).toBe(false)
    expect(dispose).toHaveBeenCalledOnce()
    expect(report).toHaveBeenLastCalledWith('cleaned up')
    expect(start().host.isConnected).toBe(true)
  })

  it('clears tracks on SPA navigation even when the same video remains in place', () => {
    vi.useFakeTimers()
    const video = document.body.appendChild(document.createElement('video'))
    const { clearTracks, report, updatePlayback } = start()
    history.pushState(null, '', '?episode=1&ui=expanded')
    vi.advanceTimersByTime(250)
    expect(clearTracks).not.toHaveBeenCalled()

    history.pushState(null, '', '?episode=2')
    vi.advanceTimersByTime(250)
    expect(clearTracks).toHaveBeenCalledOnce()
    expect(report).toHaveBeenCalledWith('content changed')
    video.currentTime = 2
    video.dispatchEvent(new Event('seeked'))
    expect(updatePlayback).toHaveBeenLastCalledWith(expect.objectContaining({ currentTime: 2 }))

    stop?.()
    history.pushState(null, '', '?episode=3')
    vi.advanceTimersByTime(250)
    expect(clearTracks).toHaveBeenCalledOnce()
  })

  it('clears local tracks when the selected media source changes', async () => {
    const local = detectPlatform(new URL('http://localhost/overlay-test.html'))!
    const player = document.body.appendChild(document.createElement('div'))
    player.setAttribute('data-subtitle-player', '')
    const video = player.appendChild(document.createElement('video'))
    const { clearTracks } = start(local)
    video.setAttribute('src', 'blob:first')
    await Promise.resolve()
    expect(clearTracks).not.toHaveBeenCalled()
    video.setAttribute('src', 'blob:second')
    await Promise.resolve()
    expect(clearTracks).toHaveBeenCalledOnce()
  })

  it('repositions on resize and reparents the same host for container fullscreen', () => {
    const disconnect = vi.fn()
    let resize: (() => void) | undefined
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback }
      observe() {}
      disconnect = disconnect
    })
    const stage = document.body.appendChild(document.createElement('div'))
    const video = stage.appendChild(document.createElement('video'))
    const bounds = vi.spyOn(video, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 20, 640, 360))
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 5, 800, 600))
    let fullscreen: Element | null = null
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fullscreen })
    const { host, report, clearTracks } = start()
    expect(host.parentElement).toBe(document.body)
    expect(host.style.width).toBe('640px')
    bounds.mockReturnValue(new DOMRect(50, 25, 420, 240))
    resize?.()
    expect(host.style.width).toBe('420px')
    expect(host.style.left).toBe('50px')

    fullscreen = stage
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(host.parentElement).toBe(stage)
    expect(host.style.left).toBe('40px')
    expect(host.hasAttribute('in-fullscreen')).toBe(true)
    expect(report).toHaveBeenCalledWith('fullscreen container entered')

    fullscreen = video
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(host.hidden).toBe(true)
    fullscreen = null
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(host.parentElement).toBe(document.body)
    expect(host.hidden).toBe(false)
    expect(clearTracks).not.toHaveBeenCalled()
    disconnect.mockClear()
    stop?.()
    expect(disconnect).toHaveBeenCalledOnce()
  })
})
