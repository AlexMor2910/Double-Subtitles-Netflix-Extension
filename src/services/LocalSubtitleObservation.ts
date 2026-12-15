import type { SubtitleResponseIdentifier } from './SubtitleObservation'
import type { CaptionType } from './SubtitleProvider'

const resourcePath = /^\/registered-subtitles\/([1-9]\d{0,8})\/([a-z]{1,8}(?:-[a-z0-9]{1,8}){0,6})\.(regular|cc|sdh|forced)\.ttml$/i

export function isLoopback(url: URL): boolean {
  return url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)
}

export function isSubtitleSimulator(url: URL): boolean {
  return isLoopback(url) && url.pathname === '/netflix-test.html'
}

export const identifyLocalSubtitle: SubtitleResponseIdentifier = url => {
  if (!isLoopback(url) || url.search || url.hash) return null
  const [, contentId, languageCode, type] = resourcePath.exec(url.pathname) ?? []
  if (!contentId || !languageCode || !type) return null
  return {
    accepts: context => context.origin === url.origin && context.contentId === contentId,
    identify: () => ({ contentId, languageCode, captionType: type.toLowerCase() as CaptionType }),
  }
}
