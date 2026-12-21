import type { Candidate } from './wordLookup'
import { sourceLocale } from './wordSegments'

type Snapshot = Pick<Candidate, 'tags' | 'senses' | 'translations' | 'analyses' | 'source'>
export interface SavedEntry extends Snapshot {
  schema: 1
  id: string
  identity: string
  language: string
  lemma: string
  encountered: string
  pos: string
  version: string
  created: number
  updated: number
  attribution: string
  license: string
}

export function validVocabularyId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

const digest = /^[a-f0-9]{64}$/
const text = (s: unknown): s is string => typeof s === 'string' && !!s.trim()
const strings = (a: unknown) => Array.isArray(a) && a.every(text)
const translations = (a: unknown) => Array.isArray(a) && a.every(t => t && text(t.word) && strings(t.tags) && (t.sense === null || typeof t.sense === 'string'))

export function usable(c: Snapshot) {
  return Array.isArray(c.senses) && c.senses.some(s => s.definitions.some(text))
}

export function validateSaved(v: SavedEntry) {
  if (v?.schema !== 1) throw Error('Unsupported vocabulary schema. Update the extension.')
  if (!validVocabularyId(v.id) || !text(v.identity) || !digest.test(v.identity) || !text(v.version) || !digest.test(v.version) || !text(v.language) || sourceLocale(v.language) !== v.language
    || !text(v.lemma) || !text(v.pos) || !text(v.encountered) || v.encountered.length > 128 || /[\s\p{Cc}]/u.test(v.encountered)
    || !Number.isSafeInteger(v.created) || v.updated !== v.created || !text(v.attribution) || !text(v.license)
    || !text(v.source) || !v.source.startsWith('https://en.wiktionary.org/wiki/') || !strings(v.tags)
    || !strings(v.analyses) || !translations(v.translations) || !Array.isArray(v.senses)
    || !v.senses.every(s => s && strings(s.tags) && strings(s.definitions) && translations(s.translations))
    || !usable(v) || JSON.stringify(v).length > 140000) throw Error('Invalid vocabulary entry')
  return v
}

// Ignore inflection tables, selected surface, order, pack IDs and timestamps.
export async function lexicalIdentity(language: string, c: Candidate) {
  const sorted = (values: string[]) => values.map(value => value.normalize()).sort()
  const senses = c.senses.map(s => JSON.stringify([sorted(s.definitions), sorted(s.tags)]))
  const key = JSON.stringify([language, c.word.normalize(), c.pos, sorted(c.tags), senses.sort()])
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

export async function snapshot(language: string, version: string, encountered: string, c: Candidate) {
  const identity = await lexicalIdentity(language, c)
  const created = Date.now()
  return validateSaved({
    schema: 1, id: crypto.randomUUID(), identity, language, version, encountered, created, updated: created,
    lemma: c.word.normalize(), pos: c.pos ?? '', source: c.source, senses: c.senses, tags: c.tags,
    analyses: c.analyses ?? [], translations: c.translations ?? [],
    attribution: 'English Wiktionary contributors via Kaikki/Wiktextract',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  })
}

export function selectEntries(rows: SavedEntry[], query: string, language: string, order: 'recent' | 'oldest' | 'alpha') {
  const term = query.trim().normalize().toLowerCase()
  return rows.filter(v => (!language || v.language === language) && (!term ||
    [v.lemma, v.encountered].some(w => w.normalize().toLowerCase().includes(term))))
    .sort((a, b) => order === 'alpha' ? a.lemma.localeCompare(b.lemma) :
      order === 'recent' ? b.created - a.created : a.created - b.created)
}
