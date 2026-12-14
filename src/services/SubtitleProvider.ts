export type CaptionType = 'regular' | 'cc' | 'sdh' | 'forced'

export interface AvailableSubtitleTrack {
  readonly id: string
  readonly contentId: string
  readonly languageCode: string
  readonly label: string
  readonly captionType: CaptionType
}

export interface SubtitleProvider {
  subscribe?(listener: () => void): () => void
  discover(contentId: string, signal: AbortSignal): Promise<readonly AvailableSubtitleTrack[]>
  load(track: AvailableSubtitleTrack, signal: AbortSignal): Promise<string>
}
