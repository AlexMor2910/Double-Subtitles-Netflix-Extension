import { parseTTML } from './TTMLParser'
import { maxObservedSubtitleLength, type ObservedTrack } from './SubtitleObservation'
import type { AvailableSubtitleTrack, SubtitleProvider } from './SubtitleProvider'

export class RegisteredSubtitleProvider implements SubtitleProvider {
  private contentId: string | null = null
  private readonly documents = new Map<string, { metadata: AvailableSubtitleTrack; xml: string }>()
  private readonly listeners = new Set<() => void>()
  private readonly languageLabels = new Intl.DisplayNames(['en'], { type: 'language' })

  constructor(private readonly catalog?: SubtitleProvider) {}

  activate(contentId: string | null): void {
    if (this.contentId === contentId) return
    this.contentId = contentId
    this.documents.clear()
    this.notify()
  }

  register(track: ObservedTrack, xml: string): boolean {
    if (!this.contentId || track.contentId !== this.contentId || xml.length > maxObservedSubtitleLength) return false
    const id = `observed:${track.contentId}:${track.languageCode.toLowerCase()}:${track.captionType}`
    if (this.documents.has(id)) return false
    try {
      const parsed = parseTTML(xml)
      if (!parsed.cues.length || parsed.languageCode.toLowerCase() !== track.languageCode.toLowerCase()) return false
      this.documents.set(id, {
        metadata: { ...track, id, languageCode: parsed.languageCode, label: this.labelFor(parsed.languageCode) },
        xml,
      })
    } catch {
      return false
    }
    this.notify()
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
