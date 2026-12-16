import { HTMLVideoAdapter, type VideoPlaybackState } from './HTMLVideoAdapter'
import type { PlatformAdapter } from './PlatformAdapter'

type Diagnostic = 'waiting for video' | 'video discovered' | 'video replaced' | 'overlay mounted'
  | 'content changed' | 'fullscreen container entered' | 'fullscreen exited' | 'video-only fullscreen' | 'cleaned up'

interface OverlaySurface {
  host: HTMLElement
  updatePlayback(state: VideoPlaybackState | null): void
  setPlayer?(player: HTMLVideoAdapter | null): void
  clearTracks(): void
  setContent?(contentId: string | null): void
  dispose(): void
}

const activeDocuments = new WeakSet<Document>()

export function startPlayerOverlay(document: Document, platform: PlatformAdapter, mount: () => OverlaySurface, report: (event: Diagnostic) => void): () => void {
  if (activeDocuments.has(document)) return () => {}
  activeDocuments.add(document)

  const view = document.defaultView!
  const surface = mount()
  let currentVideo: HTMLVideoElement | null | undefined
  let contentKey: string | null | undefined
  let fullscreen: Element | null = null
  let suspended = false
  let lastUrl = document.URL
  let unsubscribe: (() => void) | undefined
  const resizeObserver = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(position)

  function position(): void {
    const { host } = surface
    const activeFullscreen = currentVideo && fullscreen?.contains(currentVideo) ? fullscreen : null
    const parent = activeFullscreen !== currentVideo && activeFullscreen ? activeFullscreen : document.body
    if (host.parentElement !== parent) parent.append(host)

    host.hidden = contentKey === null || (!!fullscreen && (!activeFullscreen || activeFullscreen === currentVideo))
    const inContainer = parent !== document.body && parent !== document.documentElement
    host.toggleAttribute('in-fullscreen', inContainer)
    const bounds = currentVideo?.getBoundingClientRect()
    const origin = inContainer ? parent.getBoundingClientRect() : null
    const offsetX = origin ? origin.left + parent.clientLeft - parent.scrollLeft : 0
    const offsetY = origin ? origin.top + parent.clientTop - parent.scrollTop : 0
    host.style.left = bounds ? `${bounds.left - offsetX}px` : '0px'
    host.style.top = bounds ? `${bounds.top - offsetY}px` : '0px'
    host.style.width = bounds?.width ? `${bounds.width}px` : '100vw'
    host.style.height = bounds?.height ? `${bounds.height}px` : '100vh'
  }

  function discover(): void {
    if (suspended) return
    lastUrl = document.URL
    const video = platform.findVideo(document)
    const nextContent = platform.contentKey(document, video)
    if (nextContent !== undefined && nextContent !== contentKey) {
      if (contentKey !== undefined && contentKey !== null) {
        surface.clearTracks()
        report('content changed')
      }
      contentKey = nextContent
      surface.setContent?.(nextContent)
    }

    if (video !== currentVideo) {
      report(video ? (currentVideo ? 'video replaced' : 'video discovered') : 'waiting for video')
      unsubscribe?.()
      currentVideo = video
      resizeObserver?.disconnect()
      const adapter = video ? new HTMLVideoAdapter(video) : null
      surface.setPlayer?.(adapter)
      if (video && adapter) {
        resizeObserver?.observe(video)
        if (video.parentElement) resizeObserver?.observe(video.parentElement)
        unsubscribe = adapter.subscribe(surface.updatePlayback)
      } else {
        unsubscribe = undefined
        surface.updatePlayback(null)
      }
    }
    position()
  }

  function fullscreenChanged(): void {
    fullscreen = document.fullscreenElement
    discover()
    report(!fullscreen ? 'fullscreen exited' : fullscreen === currentVideo ? 'video-only fullscreen' : 'fullscreen container entered')
  }

  const mutations = new MutationObserver(records => {
    const videoChanged = records.some(record => {
      if (record.type === 'attributes') return record.target instanceof HTMLVideoElement
      return [...record.addedNodes, ...record.removedNodes].some(node =>
        node instanceof Element && (node.matches('video') || !!node.querySelector('video')),
      )
    })
    if (videoChanged || !surface.host.isConnected || document.URL !== lastUrl) discover()
  })
  mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
  document.addEventListener('fullscreenchange', fullscreenChanged)
  document.addEventListener('loadedmetadata', discover, true)
  view.addEventListener('popstate', discover)
  view.addEventListener('resize', position)
  view.addEventListener('scroll', position, true)
  // pushState in the page world does not emit popstate in the isolated world.
  const navigationCheck = view.setInterval(() => {
    if (document.URL !== lastUrl) discover()
  }, 250)

  fullscreen = document.fullscreenElement
  discover()
  report('overlay mounted')

  let stopped = false
  function stop(): void {
    if (stopped) return
    stopped = true
    view.clearInterval(navigationCheck)
    view.removeEventListener('popstate', discover)
    view.navigation?.removeEventListener('currententrychange', discover)
    view.removeEventListener('resize', position)
    view.removeEventListener('scroll', position, true)
    view.removeEventListener('pagehide', handlePageHide)
    view.removeEventListener('pageshow', handlePageShow)
    document.removeEventListener('fullscreenchange', fullscreenChanged)
    document.removeEventListener('loadedmetadata', discover, true)
    mutations.disconnect()
    resizeObserver?.disconnect()
    unsubscribe?.()
    surface.dispose()
    surface.host.remove()
    activeDocuments.delete(document)
    report('cleaned up')
  }

  function handlePageHide(event: PageTransitionEvent): void {
    if (!event.persisted) {
      stop()
      return
    }
    suspended = true
    contentKey = undefined
    surface.clearTracks()
    surface.setContent?.(null)
  }

  function handlePageShow(event: PageTransitionEvent): void {
    if (!event.persisted || !suspended) return
    suspended = false
    discover()
  }

  view.navigation?.addEventListener('currententrychange', discover)
  view.addEventListener('pagehide', handlePageHide)
  view.addEventListener('pageshow', handlePageShow)
  return stop
}
