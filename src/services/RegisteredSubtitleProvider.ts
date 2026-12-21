import { parseTTML } from './TTMLParser'
import { maxObservedSubtitleLength, type ObservedTrack } from './SubtitleObservation'
import type { AvailableSubtitleTrack, SubtitleProvider } from './SubtitleProvider'

type RegistrationDiagnostic = 'scope rejected' | 'duplicate track' | 'TTML parse failed'
  | 'TTML parsed' | 'track metadata rejected' | 'track registered'

export class RegisteredSubtitleProvider implements SubtitleProvider {
  private contentId: string | null = null
  private readonly documents = new Map<string, { metadata: AvailableSubtitleTrack; xml: string; sourceTrackId?: string }>()
  private readonly listeners = new Set<() => void>()
  private readonly languageLabels = new Intl.DisplayNames(['en'], { type: 'language' })

  constructor(private readonly catalog?: SubtitleProvider, private readonly report: (event: RegistrationDiagnostic) => void = () => {}) {}

  activate(contentId: string | null): void {
    if (this.contentId === contentId) return
    this.contentId = contentId
    this.documents.clear()
    this.notify()
  }

  register(track: ObservedTrack, xml: string): boolean {
    if (this.documents.size >= 64 || !this.contentId || track.contentId !== this.contentId || xml.length > maxObservedSubtitleLength) {
      this.report('scope rejected')
      return false
    }
    const language = track.languageCode.toLowerCase()
    const siblings = Array.from(this.documents.values()).filter(entry =>
      entry.metadata.languageCode.toLowerCase() === language && entry.metadata.captionType === track.captionType)
    const duplicate = siblings.some(entry => track.sourceTrackId ? entry.sourceTrackId === track.sourceTrackId : entry.xml === xml)
    if (duplicate) {
      this.report('duplicate track')
      return false
    }
    let parsed
    try {
      parsed = parseTTML(xml)
    } catch {
      this.report('TTML parse failed')
      return false
    }
    this.report('TTML parsed')
    if (!parsed.cues.length || parsed.languageCode.toLowerCase() !== language) {
      this.report('track metadata rejected')
      return false
    }
    const base = `observed:${encodeURIComponent(track.contentId)}:${encodeURIComponent(language)}:${track.captionType}`
    const variant = siblings.length + 1
    const id = variant === 1 ? base : `${base}:variant:${variant}`
    const label = this.labelFor(parsed.languageCode)
    this.documents.set(id, {
      metadata: {
        id, contentId: track.contentId, languageCode: parsed.languageCode, captionType: track.captionType,
        label: variant === 1 ? label : `${label} · Alternative ${variant}`,
      },
      sourceTrackId: track.sourceTrackId,
      xml,
    })
    this.notify()
    this.report('track registered')
    return true
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  async discover(contentId: string, signal: AbortSignal): Promise<readonly AvailableSubtitleTrack[]> {
    signal.throwIfAborted()
    const catalog = await this.catalog?.discover(contentId, signal) ?? []
    signal.throwIfAborted()
    if (this.contentId !== contentId) return catalog
    return [...Array.from(this.documents.values(), entry => entry.metadata), ...catalog]
  }

  async load(track: AvailableSubtitleTrack, signal: AbortSignal): Promise<string> {
    signal.throwIfAborted()
    const entry = this.documents.get(track.id)
    if (entry && entry.metadata.contentId === track.contentId) return entry.xml
    if (this.catalog && !track.id.startsWith('observed:')) return this.catalog.load(track, signal)
    throw new Error('Subtitle track is unavailable.')
  }

  private notify(): void {
    for (const listener of this.listeners) listener()
  }

  private labelFor(languageCode: string): string {
    try {
      return this.languageLabels.of(languageCode) ?? languageCode
    } catch {
      return languageCode
    }
  }
}
