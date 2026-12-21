import { onBeforeUnmount, shallowRef } from 'vue'
import type { Entry, Query } from '../../scripts/dictionaries/lookup'
import type { SubtitleCue } from '../types/subtitles'
import type { SubtitleSegment } from './wordSegments'
import { sourceLocale } from './wordSegments'

// Small presentation projection of the research entry. Evidence belongs to a
// specific candidate (and sense), never to all meanings of the selected form.
export type Candidate = Pick<Entry, 'word' | 'pos' | 'tags' | 'source'> & {
  recordId?: string
  vocabulary?: (action: 'status' | 'save') => Promise<boolean>
  analyses?: string[]
  translations?: Entry['translations']
  senses: Pick<Entry['senses'][number], 'definitions' | 'translations' | 'tags'>[]
}
export type DictionaryResult =
  | { status: 'found', candidates: Candidate[], pack?: { language: string, version: string } }
  | { status: 'missing' | 'installing' | 'notInstalled' | 'unavailable' | 'unsupported' | 'unknown' | 'failed' | 'cancelled' }

export interface WordDictionary {
  attribution: string
  supports(language: string): boolean
  lookup(query: Query & { targetLanguage: 'en' }, signal: AbortSignal): Promise<DictionaryResult>
}

export interface WordSelection {
  cue: SubtitleCue
  segment: SubtitleSegment
  language?: string
  result: DictionaryResult | { status: 'loading' | 'unavailable' }
}

export function possibleGermanInitial(language: string, word: string, prefix: string) {
  return new Intl.Locale(language).language === 'de' && /^\p{Lu}\p{Ll}+$/u.test(word.normalize())
    && /(?:^|[.!?\u2026])[\s\p{Pi}\p{Pf}\p{Pd}"'(\u201e]*$/u.test(prefix)
}

export function useWordLookup() {
  const selection = shallowRef<WordSelection>()
  let pending: AbortController | undefined

  function close() {
    const previous = pending
    pending = undefined
    selection.value = undefined
    previous?.abort()
  }

  async function request(cue: SubtitleCue, segment: SubtitleSegment, tag?: string, provider?: WordDictionary) {
    close()
    const language = sourceLocale(tag)
    const context = { cue, segment, language }
    if (!language || !provider) {
      selection.value = { ...context, result: { status: language ? 'unavailable' : 'unknown' } }
      return
    }
    const controller = new AbortController()
    pending = controller
    selection.value = { ...context, result: { status: 'loading' } }
    try {
      const locale = new Intl.Locale(language)
      const generic = locale.region && !locale.script && language === locale.language + '-' + locale.region ? locale.language : undefined
      const sourceLanguage = provider.supports(language) ? language : generic && provider.supports(generic) ? generic : undefined
      const result: DictionaryResult = sourceLanguage
        ? await provider.lookup({ word: segment.text, sourceLanguage, targetLanguage: 'en',
          ...(possibleGermanInitial(sourceLanguage, segment.text, cue.text.slice(0, segment.start)) && { possibleInitial: true as const }) }, controller.signal)
        : { status: 'unsupported' }
      if (pending === controller) selection.value = { ...context, result }
    } catch (error) {
      const cancelled = typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
      if (pending === controller) selection.value = { ...context, result: { status: cancelled ? 'cancelled' : 'failed' } }
    } finally {
      if (pending === controller) pending = undefined
    }
  }

  onBeforeUnmount(close)
  return { selection, request, close }
}
