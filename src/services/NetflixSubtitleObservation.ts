import { readNetflixTtmlMetadata } from './NetflixTtmlMetadata'
import { maxObservedSubtitleLength, type SubtitleResponseIdentifier } from './SubtitleObservation'
import type { CaptionType } from './SubtitleProvider'

// Experimental contract. Never infer episode ownership from timing or a CDN URL.
const namespace = 'http://www.netflix.com/ns/ttml#metadata'
const types = new Map<string, CaptionType>([
  ['subs', 'regular'], ['subtitles', 'regular'], ['subtitle', 'regular'], ['regular', 'regular'],
  ['closedcaptions', 'cc'], ['cc', 'cc'], ['sdh', 'sdh'], ['forced', 'forced'], ['forcednarrative', 'forced'],
])

function reject<T extends string>(report: ((reason: T) => void) | undefined, reason: T): null {
  report?.(reason)
  return null
}

export const identifyNetflixSubtitle: SubtitleResponseIdentifier = (url, response, report) => {
  const { content, status } = response
  if (status !== 200) return reject(report, 'Unsupported response status')
  if (url.protocol !== 'https:' || url.port || url.username || url.password || !url.hostname.endsWith('.nflxvideo.net')) return reject(report, 'Origin rejection')
  if (!content || typeof content.size !== 'number' || typeof content.mimeType !== 'string' || !content.mimeType.trim()) {
    return reject(report, 'Missing response metadata')
  }
  if (!(content.size > 0 && content.size <= maxObservedSubtitleLength)) return reject(report, 'Response size rejection')
  const mime = content.mimeType.split(';')[0]?.trim().toLowerCase() ?? ''
  const named = /\.(ttml|dfxp)$/i.test(url.pathname)
  const range = /^\/range\/0-\d+$/.test(url.pathname)
  const root = url.pathname === '/'
  if (!named && !range && !root) return reject(report, 'Resource pathname rejection')
  const acceptedMime = root ? mime === 'text/xml'
    : ['application/ttml+xml', 'application/xml', 'text/xml'].includes(mime) || (named && mime === 'text/plain')
  if (!acceptedMime) return reject(report, 'MIME type rejection')

  return {
    accepts: context => context.origin === 'https://www.netflix.com' && /^[1-9]\d*$/.test(context.contentId),
    identify(xml, context, report) {
      if (/<!DOCTYPE/i.test(xml)) return reject(report, 'Disallowed DOCTYPE')
      let metadata
      try {
        metadata = readNetflixTtmlMetadata(xml, namespace)
      } catch {
        return reject(report, 'metadata parse failed')
      }
      const { languageCode, candidates, conflicts } = metadata
      if (!languageCode) return reject(report, 'Missing root language')
      if (languageCode === 'und') return reject(report, 'Invalid or undetermined language')
      if (conflicts.length) return reject(report, 'Conflicting publisher values')
      if (!candidates.movieID) return reject(report, metadata.publisherIssue ?? 'Missing movieID')
      if (candidates.movieID !== context.contentId) return reject(report, 'Content identity mismatch')
      try {
        if (!Intl.getCanonicalLocales(languageCode).length) return reject(report, 'Invalid or undetermined language')
      } catch {
        return reject(report, 'Invalid or undetermined language')
      }
      const captionType = types.get((candidates.textType ?? 'regular').replace(/[ _-]/g, '').toLowerCase())
      if (!captionType) return reject(report, 'Unrecognized caption type')
      return { contentId: context.contentId, languageCode, captionType }
    },
  }
}
