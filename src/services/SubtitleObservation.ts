import type { CaptionType } from './SubtitleProvider'

const resourcePath = /^\/registered-subtitles\/([1-9]\d{0,8})\/([a-z]{1,8}(?:-[a-z0-9]{1,8}){0,6})\.(regular|cc|sdh|forced)\.ttml$/i
export const maxObservedSubtitleLength = 1_000_000

export interface ObservedTrack {
  contentId: string
  languageCode: string
  captionType: CaptionType
}

export interface ObservationContext {
  origin: string
  contentId: string
  epoch: string
}

export interface RegisterObservedSubtitle {
  type: 'register-observed-subtitle'
  epoch: string
  track: ObservedTrack
  xml: string
}

export interface CompletedRequest {
  request: { url: string; method: string }
  response: { status: number }
  getContent(callback: (body: string, encoding?: string) => void): void
}

interface CompletedRequests {
  addListener(listener: (request: CompletedRequest) => void): void
  removeListener(listener: (request: CompletedRequest) => void): void
}

export function parseSubtitleResource(value: string): (ObservedTrack & { origin: string }) | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(url.hostname)
      || url.username || url.password || url.search || url.hash) return null
  const [, contentId, languageCode, type] = resourcePath.exec(url.pathname) ?? []
  if (!contentId || !languageCode || !type) return null
  return { origin: url.origin, contentId, languageCode, captionType: type.toLowerCase() as CaptionType }
}

function decodeBody(body: string, encoding?: string): string | null {
  if (typeof body !== 'string' || !body.length) return null
  if (!encoding) return body.length <= maxObservedSubtitleLength ? body : null
  if (encoding !== 'base64' || body.length > Math.ceil(maxObservedSubtitleLength / 3) * 4) return null
  try {
    const bytes = Uint8Array.from(atob(body), character => character.charCodeAt(0))
    return bytes.length <= maxObservedSubtitleLength ? new TextDecoder('utf-8', { fatal: true }).decode(bytes) : null
  } catch {
    return null
  }
}

export function observeCompletedSubtitles(events: CompletedRequests, getContext: () => Promise<ObservationContext | undefined>, deliver: (message: RegisterObservedSubtitle) => Promise<unknown>): () => void {
  let active = true

  async function receive(request: CompletedRequest): Promise<void> {
    const { status } = request.response
    if (request.request.method !== 'GET' || !((status >= 200 && status < 300) || status === 304)) return
    const resource = parseSubtitleResource(request.request.url)
    if (!resource) return
    const { origin, ...track } = resource
    const context = await getContext()
    if (!active || !context || context.origin !== origin || context.contentId !== track.contentId) return

    request.getContent((body, encoding) => {
      if (!active) return
      const xml = decodeBody(body, encoding)
      if (!xml) return
      // The isolated receiver verifies the document and the current episode before retaining it.
      void deliver({ type: 'register-observed-subtitle', epoch: context.epoch, track, xml }).catch(() => {})
    })
  }

  const listener = (request: CompletedRequest) => { void receive(request).catch(() => {}) }
  events.addListener(listener)
  return () => {
    active = false
    events.removeListener(listener)
  }
}
