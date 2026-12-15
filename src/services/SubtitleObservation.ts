import type { CaptionType } from './SubtitleProvider'

export const maxObservedSubtitleLength = 1_000_000

export const rejectionCounts = {
  'Unsupported request method': 0,
  'Unsupported response status': 0,
  'Invalid response URL': 0,
  'Origin rejection': 0,
  'Missing response metadata': 0,
  'Response size rejection': 0,
  'Resource pathname rejection': 0,
  'MIME type rejection': 0,
  'Disallowed DOCTYPE': 0,
  'Missing root language': 0,
  'Invalid or undetermined language': 0,
  'Missing publisher metadata': 0,
  'Publisher namespace mismatch': 0,
  'Unsupported movieID location': 0,
  'Missing movieID': 0,
  'Conflicting publisher values': 0,
  'Unrecognized caption type': 0,
  'Content identity mismatch': 0,
}

type Rejection = keyof typeof rejectionCounts

export interface ObservedTrack {
  contentId: string
  languageCode: string
  captionType: CaptionType
  sourceTrackId?: string
}

export interface ObservationContext {
  origin: string
  contentId: string
  epoch: string
}

interface SubtitleResponseCandidate {
  accepts(context: ObservationContext): boolean
  identify(xml: string, context: ObservationContext, reject?: (reason: Rejection | 'metadata parse failed') => void): ObservedTrack | null
}

export type SubtitleResponseIdentifier = (url: URL, response: CompletedRequest['response'], reject?: (reason: Rejection) => void) => SubtitleResponseCandidate | null
export type ObservationDiagnostic = Rejection | 'request completed' | 'policy checked' | 'response matched' | 'context rejected' | 'body unavailable'
  | 'metadata parse failed' | 'track unidentified' | 'registration accepted' | 'registration declined' | 'observation failed'

export interface RegisterObservedSubtitle {
  type: 'register-observed-subtitle'
  epoch: string
  track: ObservedTrack
  xml: string
}

export interface CompletedRequest {
  request: { url: string; method: string }
  response: { status: number; content?: { mimeType?: string; size?: number } }
  getContent(callback: (body: string, encoding?: string) => void): void
}

interface CompletedRequests {
  addListener(listener: (request: CompletedRequest) => void): void
  removeListener(listener: (request: CompletedRequest) => void): void
}

interface NavigationEvents {
  addListener(listener: () => void): void
  removeListener(listener: () => void): void
}

function parseResponseUrl(value: string): URL | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
  return url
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

export function observeCompletedSubtitles(events: CompletedRequests, identify: SubtitleResponseIdentifier, getContext: () => Promise<ObservationContext | undefined>, deliver: (message: RegisterObservedSubtitle) => Promise<boolean>, report: (event: ObservationDiagnostic) => void = () => {}, navigation?: NavigationEvents): () => void {
  let active = true
  let navigationGeneration = 0
  const navigated = () => { navigationGeneration++ }

  function log(event: ObservationDiagnostic): void {
    if (active) report(event)
  }

  async function register(body: string, encoding: string | undefined, candidate: SubtitleResponseCandidate, context: ObservationContext, generation: number): Promise<void> {
    const xml = decodeBody(body, encoding)
    if (!xml) {
      log('body unavailable')
      return
    }
    const current = await getContext()
    if (!active || generation !== navigationGeneration || current?.epoch !== context.epoch
        || current.origin !== context.origin || current.contentId !== context.contentId) {
      log('context rejected')
      return
    }
    const track = candidate.identify(xml, context, log)
    if (!track || track.contentId !== context.contentId) {
      log('track unidentified')
      return
    }
    const registered = await deliver({ type: 'register-observed-subtitle', epoch: context.epoch, track, xml })
    log(registered ? 'registration accepted' : 'registration declined')
  }

  async function receive(request: CompletedRequest): Promise<void> {
    log('request completed')
    const generation = navigationGeneration
    if (request.request.method !== 'GET') return log('Unsupported request method')
    const { status } = request.response
    if (!((status >= 200 && status < 300) || status === 304)) return log('Unsupported response status')
    const url = parseResponseUrl(request.request.url)
    if (!url) return log('Invalid response URL')
    log('policy checked')
    const candidate = identify(url, request.response, log)
    if (!candidate) return
    log('response matched')
    const context = await getContext()
    if (!active || generation !== navigationGeneration || !context || !candidate.accepts(context)) {
      log('context rejected')
      return
    }

    try {
      request.getContent((body, encoding) => {
        if (!active || generation !== navigationGeneration) return
        void register(body, encoding, candidate, context, generation).catch(() => log('observation failed'))
      })
    } catch {
      log('body unavailable')
    }
  }

  const listener = (request: CompletedRequest) => { void receive(request).catch(() => log('observation failed')) }
  events.addListener(listener)
  try {
    navigation?.addListener(navigated)
  } catch (error) {
    events.removeListener(listener)
    throw error
  }
  return () => {
    active = false
    events.removeListener(listener)
    navigation?.removeListener(navigated)
  }
}
