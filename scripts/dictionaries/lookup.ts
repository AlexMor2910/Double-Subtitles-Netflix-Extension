// Standalone research module. Input is prepare.py's local version 1 output.
type Translation = { word: string, tags: string[], sense: string | null }
type Link = { kind: 'form_of' | 'alt_of', word: string, key: string }
type Form = { kind: 'alternative' | 'inflection', word: string, key: string, tags: string[] }
type Sense = { id: number, definitions: string[], notes: string[], translations: Translation[], tags: string[], links: Link[] }
export type Entry = {
  id: string, word: string, key: string, lexical: boolean, pos: string | null, senses: Sense[],
  tags: string[], forms: Form[], translations: Translation[], source: string, article: string
}
type Source = { url: string, sha256: string, modified: string | null, retrieved: string }
export type Pack = {
  version: 1, language: string, target: 'en', sources: Record<string, Source>,
  license: string, attribution: string, entries: Entry[]
}
export type Query = { word: string, sourceLanguage: string, targetLanguage?: string, possibleInitial?: true }
type Match = { entry: Entry, form?: Form }
type Relation = { from: string, sense: number, link: Link, candidates: Entry[] }
type Result = { status: 'unsupported' | 'missing' } | {
  status: 'found', language: string, key: string, exact: Entry[], indexed: Match[], relations: Relation[], candidates: Entry[]
}
export interface DictionaryProvider {
  supports(sourceLanguage: string, targetLanguage?: string): boolean
  lookup(query: Query, signal?: AbortSignal): Promise<Result>
}

function validTexts(values: string[]) {
  return Array.isArray(values) && values.every(v => typeof v === 'string' && v.length <= 16384)
}

function validTranslations(values: Translation[]) {
  return Array.isArray(values) && values.every(t => !!t && typeof t.word === 'string' && t.word.length <= 16384 && validTexts(t.tags)
    && (t.sense === null || typeof t.sense === 'string' && t.sense.length <= 16384))
}

function validWord(row: { word: string, key: string }) {
  return !!row && typeof row.word === 'string' && row.word.length <= 16384 && !!row.word.trim() && row.word.normalize('NFC') === row.key
}

export function validEntry(e: Entry) {
  return validWord(e) && typeof e.id === 'string' && typeof e.lexical === 'boolean'
    && (typeof e.pos === 'string' && e.pos.length <= 16384 || e.pos === null) && validTexts(e.tags) && validTranslations(e.translations)
    && typeof e.article === 'string' && e.article.startsWith('https://en.wiktionary.org/wiki/')
    && Array.isArray(e.forms) && e.forms.every(f => validWord(f) && validTexts(f.tags) && ['alternative', 'inflection'].includes(f.kind))
    && Array.isArray(e.senses) && e.senses.every((s, i) => !!s && s.id === i && validTexts(s.tags) && validTexts(s.notes)
      && validTexts(s.definitions) && validTranslations(s.translations) && Array.isArray(s.links)
      && s.links.every(l => validWord(l) && ['form_of', 'alt_of'].includes(l.kind)))
}

function language(tag: string) {
  try {
    const locale = new Intl.Locale(tag)
    // Only region fallback is enabled for the pilot. Never discard an explicit script or variant.
    return locale.baseName === [locale.language, locale.region].filter(Boolean).join('-') ? locale.language : locale.baseName
  } catch {
    return undefined
  }
}

export class OfflineDictionary implements DictionaryProvider {
  private indexes = new Map<string, Map<string, Match[]>>()

  constructor(packs: Pack[]) {
    for (const pack of packs) {
      if (pack.version !== 1 || pack.target !== 'en' || !language(pack.language) || this.indexes.has(pack.language)
        || !Array.isArray(pack.entries) || !pack.license || !pack.attribution) throw Error('Invalid pack')
      const index = new Map<string, Match[]>()
      const ids = new Set<string>()
      function add(key: string, match: Match) {
        const bucket = index.get(key) ?? []
        bucket.push(match)
        index.set(key, bucket)
      }
      for (const entry of pack.entries) {
        if (!validEntry(entry) || ids.has(entry.id) || !Object.hasOwn(pack.sources, entry.source)) throw Error('Invalid entry')
        ids.add(entry.id)
        add(entry.key, { entry })
        for (const form of entry.forms) add(form.key, { entry, form })
      }
      this.indexes.set(pack.language, index)
    }
  }

  supports(sourceLanguage: string, targetLanguage = 'en') {
    return targetLanguage === 'en' && this.indexes.has(language(sourceLanguage) ?? '')
  }

  async lookup(query: Query, signal?: AbortSignal): Promise<Result> {
    signal?.throwIfAborted()
    const code = language(query.sourceLanguage)
    if (!code || (query.targetLanguage ?? 'en') !== 'en') return { status: 'unsupported' }
    const index = this.indexes.get(code)
    if (!index) return { status: 'unsupported' }
    const key = query.word.normalize('NFC')
    const matches = index.get(key)
    if (!matches) return { status: 'missing' }
    const exact: Entry[] = []
    const indexed: Match[] = []
    const relations: Relation[] = []
    const candidates = new Map<string, Entry>()
    for (const match of matches) {
      const { entry, form } = match
      if (entry.lexical) candidates.set(entry.id, entry)
      if (form) {
        indexed.push(match)
        continue
      }
      exact.push(entry)
      for (const sense of entry.senses) {
        for (const link of sense.links) {
          const targets = (index.get(link.key) ?? []).filter(m => !m.form && m.entry.lexical && m.entry.pos === entry.pos)
          relations.push({ from: entry.id, sense: sense.id, link, candidates: targets.map(m => m.entry) })
          for (const target of targets) candidates.set(target.entry.id, target.entry)
        }
      }
    }
    return { status: 'found', key, language: code, exact, indexed, relations, candidates: [...candidates.values()] }
  }
}
