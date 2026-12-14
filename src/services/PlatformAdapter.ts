export interface PlatformAdapter {
  readonly id: 'local' | 'netflix'
  findVideo(document: Document): HTMLVideoElement | null
  contentKey(document: Document, video: HTMLVideoElement | null): string | null | undefined
}

const localVideoAdapter: PlatformAdapter = {
  id: 'local',
  findVideo: document => document.querySelector('[data-subtitle-player] video'),
  // A missing video or source can be transient while the local player is rebuilt.
  contentKey: (_, video) => video?.getAttribute('src') || video?.currentSrc || undefined,
}

function netflixContentKey(document: Document): string | null {
  const url = new URL(document.URL)
  if (url.pathname === '/netflix-test.html') return url.searchParams.get('episode') || '1'
  return /^\/watch\/([^/]+)\/?$/.exec(url.pathname)?.[1] ?? null
}

const netflixAdapter: PlatformAdapter = {
  id: 'netflix',
  contentKey: netflixContentKey,
  findVideo(document) {
    if (netflixContentKey(document) === null) return null

    const fullscreen = document.fullscreenElement
    let candidate: HTMLVideoElement | null = null
    let largestArea = 0
    for (const video of document.querySelectorAll('video')) {
      if (fullscreen && !fullscreen.contains(video)) continue
      const { width, height } = video.getBoundingClientRect()
      const area = width * height
      if (!candidate || area > largestArea) {
        candidate = video
        largestArea = area
      }
    }
    return candidate
  },
}

export function detectPlatform(url: URL): PlatformAdapter | null {
  if (url.protocol === 'https:' && url.hostname === 'www.netflix.com') return netflixAdapter
  if (url.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(url.hostname)) return null
  if (url.pathname === '/netflix-test.html') return netflixAdapter
  if (url.pathname === '/overlay-test.html') return localVideoAdapter
  return null
}
