export interface SubtitleSegment {
  text: string
  start: number
  end: number
  isWordLike: boolean
}

export function sourceLocale(tag?: string) {
  if (!tag || tag.length > 128) return
  try {
    const locale = new Intl.Locale(tag)
    if (locale.language && locale.language !== 'und') return locale.baseName
  } catch {
    // Unverified metadata must never fall back to the browser's language.
  }
}

// Cache only ICU segmenters. Cue text stays with its mounted component.
const cache = new Map<string, Intl.Segmenter>()
export function wordSegmenter(tag?: string) {
  const locale = sourceLocale(tag)
  if (!locale || typeof Intl.Segmenter !== 'function') return
  try {
    const existing = cache.get(locale)
    if (existing) return existing
    if (!Intl.Segmenter.supportedLocalesOf(locale, { localeMatcher: 'lookup' }).length) return
    const segmenter = new Intl.Segmenter(locale, { granularity: 'word' })
    if (cache.size >= 8) cache.delete(cache.keys().next().value!)
    cache.set(locale, segmenter)
    return segmenter
  } catch {
    return
  }
}

export function segmentWords(text: string, tag?: string): SubtitleSegment[] {
  if (!text) return []
  // Bound DOM amplification on very long cues while retaining the full text.
  const segmenter = text.length <= 8192 && wordSegmenter(tag)
  if (segmenter) {
    try {
      return Array.from(segmenter.segment(text), ({ segment, index, isWordLike }) => ({
        text: segment, start: index, end: index + segment.length,
        isWordLike: !!isWordLike && /\p{L}/u.test(segment),
      }))
    } catch {
      // A partial ICU implementation can fail during iteration.
    }
  }
  return [{ text, start: 0, end: text.length, isWordLike: false }]
}
