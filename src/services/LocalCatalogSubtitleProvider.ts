import type { AvailableSubtitleTrack, SubtitleProvider } from './SubtitleProvider'

const catalog = [
  { id: '1:pt-BR:regular', contentId: '1', languageCode: 'pt-BR', label: 'Português (Brasil)', captionType: 'regular', asset: 'pt-BR.ttml' },
  { id: '1:pt-BR:sdh', contentId: '1', languageCode: 'pt-BR', label: 'Português (Brasil)', captionType: 'sdh', asset: 'pt-BR-sdh.ttml' },
  { id: '1:pt-PT:forced', contentId: '1', languageCode: 'pt-PT', label: 'Português (Portugal)', captionType: 'forced', asset: 'pt-PT-forced.ttml' },
  { id: '1:ja:cc', contentId: '1', languageCode: 'ja', label: '日本語', captionType: 'cc', asset: 'ja-cc.ttml' },
  { id: '1:ar:regular', contentId: '1', languageCode: 'ar', label: 'العربية', captionType: 'regular', asset: 'ar.ttml' },
  { id: '2:ja:sdh', contentId: '2', languageCode: 'ja', label: '日本語', captionType: 'sdh', asset: 'ja-sdh.ttml' },
  { id: '2:ar:regular', contentId: '2', languageCode: 'ar', label: 'العربية', captionType: 'regular', asset: 'ar-episode-2.ttml' },
] as const satisfies readonly (AvailableSubtitleTrack & { asset: string })[]

export class LocalCatalogSubtitleProvider implements SubtitleProvider {
  constructor(private readonly readAsset: (asset: string, signal: AbortSignal) => Promise<string>) {}

  async discover(contentId: string, signal: AbortSignal): Promise<readonly AvailableSubtitleTrack[]> {
    signal.throwIfAborted()
    return catalog.filter(track => track.contentId === contentId).map(({ asset, ...metadata }) => metadata)
  }

  async load(track: AvailableSubtitleTrack, signal: AbortSignal): Promise<string> {
    signal.throwIfAborted()
    const entry = catalog.find(candidate => candidate.id === track.id && candidate.contentId === track.contentId)
    if (!entry) throw new Error('Subtitle track is unavailable.')
    const xml = await this.readAsset(entry.asset, signal)
    signal.throwIfAborted()
    return xml
  }
}
