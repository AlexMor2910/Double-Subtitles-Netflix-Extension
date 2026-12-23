import { validEntry, type Entry, type Pack } from '../../scripts/dictionaries/lookup'
import { sourceLocale } from './wordSegments'
import type { Candidate, DictionaryResult } from './wordLookup'

interface Vocabulary {
  targets: number
  resolved: number
  defined: number
  forms: number
  auxiliary: number
  frequency: { attribution: string, url: string, revision: string, sha256: string, manifestHash: string, license: string, method: string }
}

interface Manifest extends Omit<Pack, 'version' | 'entries'> {
  duplicates?: number
  invalid?: number
  vocabulary?: Vocabulary
  format: number
  schema: number
  id: string
  changes: string
  entries: number
  senses: number
  inflections: number
  forward: number
  blocks: [number, string][]
}
export interface Active {
  packBytes?: number
  language: string
  version: string
  vocabulary?: Vocabulary
  entries: number
}

function check(ok: unknown, reason = 'Invalid dictionary data'): asserts ok {
  if (!ok) throw Error(reason)
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

let connection: IDBDatabase | undefined
let opening: Promise<IDBDatabase> | undefined
async function open() {
  if (connection) return connection
  if (!opening) {
    const req = indexedDB.open('dictionary', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('active')
      req.result.createObjectStore('versions')
      const entries = req.result.createObjectStore('entries')
      entries.createIndex('surface', 'surfaces', { multiEntry: true })
    }
    opening = request(req).then(db => {
      db.onclose = db.onversionchange = () => {
        db.close()
        connection = undefined
      }
      return connection = db
    }).finally(() => { opening = undefined })
  }
  return opening
}

async function write(action: (tx: IDBTransaction) => void) {
  const db = await open()
  const tx = db.transaction(['active', 'versions', 'entries'], 'readwrite')
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error ?? Error('Installation interrupted'))
    try { action(tx) } catch (error) {
      tx.abort()
      reject(error)
    }
  })
}

export async function installed(): Promise<Active[]> {
  return request((await open()).transaction('active').objectStore('active').getAll())
}

export async function metadata(version: string): Promise<Manifest> {
  return request((await open()).transaction('versions').objectStore('versions').get(version))
}

function erase(tx: IDBTransaction, version: string) {
  tx.objectStore('entries').delete(IDBKeyRange.bound([version], [version, []]))
  tx.objectStore('versions').delete(version)
}

async function discardStaging() {
    const live = new Set((await installed()).map(p => p.version))
    const keys = await request((await open()).transaction('versions').objectStore('versions').getAllKeys())
    for (const key of keys) if (!live.has(String(key))) await write(tx => erase(tx, String(key)))
}

export function recover() {
  return navigator.locks.request('dictionary-write', discardStaging)
}

export function removePack(language: string, version: string) {
  return navigator.locks.request('dictionary-write', async () => {
    check((await installed()).some(p => p.language === language && p.version === version), 'Pack changed. Refresh options.')
    await write(tx => {
      tx.objectStore('active').delete(language)
      erase(tx, version)
    })
  })
}

async function verified(blob: Blob, expected: string) {
  const bytes = await blob.arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  check(Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') === expected, 'Integrity check failed')
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

// Reject undeclared nested payloads before storing any object from a pack.
function fields(value: object, names: string) {
  const allowed = names.split(' ')
  check(value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => allowed.includes(key)))
}

function validateShape(entry: Entry) {
  fields(entry, 'id word key lexical pos senses tags forms translations source article')
  for (const form of entry.forms) fields(form, 'kind word key tags')
  for (const translation of entry.translations) fields(translation, 'word tags sense')
  for (const sense of entry.senses) {
    fields(sense, 'id definitions notes translations tags links')
    for (const link of sense.links) fields(link, 'kind word key')
    for (const translation of sense.translations) fields(translation, 'word tags sense')
  }
}

function validate(m: Manifest) {
  fields(m, 'format schema id language target license attribution changes sources vocabulary entries senses inflections forward duplicates invalid blocks')
  for (const n of [m.duplicates, m.invalid]) check(n === undefined || Number.isSafeInteger(n) && Number(n) >= 0)
  for (const count of [m.entries, m.senses, m.inflections, m.forward]) check(Number.isSafeInteger(count) && count >= 0)
  check(m.format === 1 && m.schema === 1 && m.target === 'en', 'Incompatible dictionary version or target')
  check(typeof m.language === 'string' && sourceLocale(m.language) === m.language && m.id === 'enwiktionary-' + m.language)
  check(m.license === 'https://creativecommons.org/licenses/by-sa/4.0/' && m.attribution === 'English Wiktionary contributors via Kaikki/Wiktextract')
  check(typeof m.changes === 'string' && m.changes.trim() && m.entries > 0)
  check(m.sources && typeof m.sources === 'object' && !Array.isArray(m.sources))
  for (const s of Object.values(m.sources)) {
    fields(s, 'url sha256 retrieved modified gzipHash')
    if ('gzipHash' in s) check(typeof s.gzipHash === 'string' && /^[a-f0-9]{64}$/.test(s.gzipHash))
    check(typeof s.url === 'string' && s.url.startsWith('https://kaikki.org/dictionary/') && typeof s.sha256 === 'string' && /^[a-f0-9]{64}$/.test(s.sha256))
    check(typeof s.retrieved === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.retrieved) && (s.modified === null || typeof s.modified === 'string'))
  }
  if (m.vocabulary !== undefined) {
    const v = m.vocabulary
    fields(v, 'targets resolved defined forms auxiliary frequency')
    for (const n of [v.targets, v.resolved, v.defined, v.forms, v.auxiliary]) check(Number.isSafeInteger(n) && n >= 0)
    check(v.targets > 0 && v.defined <= v.resolved && v.resolved <= v.targets && v.resolved <= m.entries - v.auxiliary && v.forms > 0)
    const f = v.frequency
    fields(f, 'license attribution method url revision sha256 manifestHash')
    check(f && f.license === m.license && typeof f.attribution === 'string' && f.attribution.trim())
    check(typeof f.method === 'string' && f.method.trim() && typeof f.url === 'string' && f.url.startsWith('https://'))
    check(typeof f.revision === 'string' && f.revision.trim())
    for (const hash of [f.sha256, f.manifestHash]) check(typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash))
  }
  check(Array.isArray(m.blocks) && m.blocks.length <= 32768)
  for (const block of m.blocks) check(Array.isArray(block) && block.length === 2 && Number.isInteger(block[0]) && block[0] > 0 && block[0] <= 262144 && typeof block[1] === 'string' && /^[a-f0-9]{64}$/.test(block[1]))
}

export const dictionaryLanguages = {
  de: { name: 'German', native: 'Deutsch' },
  es: { name: 'Spanish', native: 'Español' },
  en: { name: 'English', native: 'English' },
}

export function install(file: Blob, progress: (percent: number) => void, expected?: { language: string, version?: string }) {
  return navigator.locks.request('dictionary-write', async () => {
    const prefix = await file.slice(0, 72).text()
    check(/^\d{8}[a-f0-9]{64}$/.test(prefix), 'Invalid pack header')
    const version = prefix.slice(8)
    let offset = 72 + Number(prefix.slice(0, 8))
    check(offset <= 4194376)
    const m: Manifest = JSON.parse(await verified(file.slice(72, offset), version))
    validate(m)
    check(m.blocks.reduce((n, b) => n + b[0], offset) === file.size)
    const { language } = m
    if (expected) {
      check(Object.hasOwn(dictionaryLanguages, language), 'Unsupported pack language')
      check(language === expected.language, 'Wrong pack language')
      const current = (await installed()).find(p => p.language === language)
      check(current?.version === expected.version, 'Pack changed. Refresh options.')
    }
    await discardStaging()
    return navigator.locks.request('dictionary-install-' + language, () => stage(file, progress, version, offset, m))
  })
}

async function stage(file: Blob, progress: (percent: number) => void, version: string, offset: number, m: Manifest) {
    const { language } = m
    const old = (await installed()).find(p => p.language === language)
    check(old?.version !== version, 'Already installed')
    const { usage, quota } = await navigator.storage.estimate()
    if (usage !== undefined && quota !== undefined) check(file.size <= quota - usage, 'Insufficient storage quota')
    let entries = 0, senses = 0, inflections = 0, forward = 0
    await write(tx => tx.objectStore('versions').add(m, version))
    try {
      for (const [length, hash] of m.blocks) {
        const text = await verified(file.slice(offset, offset + length), hash)
        check(text.endsWith('\n'))
        const rows = text.slice(0, -1).split('\n').map(line => {
          const entry: Entry = JSON.parse(line)
          check(validEntry(entry) && /^[a-f0-9]{64}$/.test(entry.id) && !!entry.pos?.trim() && entry.senses.length)
          validateShape(entry)
          check(entry.lexical === entry.senses.some(s => !s.links.length && !s.tags.some(t => t === 'form-of' || t === 'alt-of')))
          check(entry.lexical || !entry.forms.length)
          check(entry.forms.length <= 4096 && entry.senses.length <= 1024)
          check(entry.senses.reduce((n, s) => n + s.links.length, 0) <= 256)
          check(typeof entry.source === 'string' && Object.hasOwn(m.sources, entry.source))
          check(decodeURIComponent(entry.article.slice('https://en.wiktionary.org/wiki/'.length)) === entry.word)
          entries++
          senses += entry.senses.length
          inflections += entry.forms.filter(f => f.kind === 'inflection').length
          for (const s of entry.senses) forward += s.links.filter(l => l.kind === 'form_of').length
          const surfaces = [...new Set([entry.key, ...entry.forms.map(f => f.key)])].map(key => [version, key])
          return { entry, surfaces }
        })
        await write(tx => {
          const store = tx.objectStore('entries')
          for (const row of rows) store.add(row, [version, row.entry.id])
        })
        offset += length
        progress(Math.floor(100 * offset / file.size))
      }
      check(entries === m.entries && senses === m.senses && inflections === m.inflections && forward === m.forward)
      await write(tx => {
        tx.objectStore('active').put({ language, version, packBytes: file.size, entries, vocabulary: m.vocabulary }, language)
        if (old) erase(tx, old.version)
      })
    } catch (error) {
      await write(tx => erase(tx, version))
      throw error
    }
}

// Only after an exact NFC miss. Preserve German noun case and all accents.
export function fallbackKeys(language: string, key: string) {
  const keys = new Set<string>()
  if (['en', 'es', 'de'].includes(language) && key.includes('’')) keys.add(key.replaceAll('’', "'"))
  if (['en', 'es'].includes(language) && /^\p{Lu}[\p{Ll}'’]+$/u.test(key)) {
    for (const spelling of [key, ...keys]) keys.add(spelling.toLocaleLowerCase(language))
  }
  return keys
}

// A single short-lived response for retries. Always read active inside the
// transaction first so replacements and removals are visible across contexts.
let recent: { version: string, key: string, result: DictionaryResult } | undefined
let expiry: ReturnType<typeof setTimeout> | undefined

export async function lookup(language: string, word: string, possibleInitial = false): Promise<DictionaryResult> {
  const locale = new Intl.Locale(language)
  const generic = language === locale.language + '-' + locale.region ? locale.language : language
  const tx = (await open()).transaction(['active', 'entries'])
  const active = tx.objectStore('active')
  const pack: Active | undefined = await request(active.get(language)) ?? (generic !== language ? await request(active.get(generic)) : undefined)
  if (!pack) {
    const { held } = await navigator.locks.query()
    if (held?.some(lock => lock.name === 'dictionary-install-' + language || lock.name === 'dictionary-install-' + generic)) {
      return { status: 'installing' }
    }
    return { status: ['de', 'es', 'en'].includes(generic) ? 'notInstalled' : 'unsupported' }
  }

  const original = word.normalize()
  const cacheKey = JSON.stringify([original, possibleInitial])
  if (recent?.version === pack.version && recent.key === cacheKey) return recent.result
  const index = tx.objectStore('entries').index('surface')
  let budget = 64
  async function read(key: string): Promise<Entry[]> {
    const rows = await request(index.getAll([pack!.version, key], budget + 1))
    budget -= rows.length
    check(budget >= 0, 'Too many matches')
    return rows.map(row => {
      check(validEntry(row.entry) && (row.entry.key === key || row.entry.forms.some((f: Entry['forms'][number]) => f.key === key)))
      return row.entry
    })
  }
  return resolveSpellings(generic, original, possibleInitial, read).then(result => {
    if (result.status === 'found') result.pack = { language: pack.language, version: pack.version }
    recent = { version: pack.version, key: cacheKey, result }
    clearTimeout(expiry)
    expiry = setTimeout(() => { recent = undefined }, 5000)
    return result
  })
}

export async function resolveSpellings(language: string, original: string, possibleInitial: boolean, read: (key: string) => Promise<Entry[]>): Promise<DictionaryResult> {
  const linked = new Map<string, Entry[]>()
  const spellings = [original, ...fallbackKeys(language, original)]
  const both = language === 'de' && possibleInitial && /^\p{Lu}\p{Ll}+$/u.test(original)
  if (both) spellings.push(original.toLocaleLowerCase('de'))
  const results = new Map<string, Candidate>()
  let evidenceBudget = 131072
  function add(e: Entry, evidence?: string) {
    if (!results.has(e.id)) results.set(e.id, {
      recordId: e.id, word: e.word, pos: e.pos, tags: e.tags, source: e.article, translations: e.translations, analyses: [],
      senses: e.senses.filter(s => !s.links.length).map(({ definitions, tags, translations }) => ({ definitions, tags, translations })),
    })
    const analyses = results.get(e.id)!.analyses!
    if (evidence && !analyses.includes(evidence)) {
      evidenceBudget -= evidence.length
      check(evidenceBudget >= 0)
      analyses.push(evidence)
    }
  }
  for (const key of spellings) {
    const matches = linked.get(key) ?? await read(key)
    linked.set(key, matches)
    for (const e of matches) {
      if (e.lexical) add(e)
      for (const f of e.forms) if (f.key === key) add(e, [f.kind, ...f.tags].join(' · '))
      if (e.key !== key) continue
      for (const s of e.senses) for (const link of s.links) {
        check(linked.size <= 32)
        if (!linked.has(link.key)) linked.set(link.key, await read(link.key))
        const targets = linked.get(link.key)!.filter(t => t.key === link.key && t.lexical && t.pos === e.pos)
        const note = [...s.notes, ...s.tags, ...s.translations.map(t => ['Translation', t.word, t.sense, ...t.tags].filter(Boolean).join(' · '))].join(' · ')
        for (const target of targets) add(target, note)
        if (!targets.length) add(e, 'Unresolved ' + link.kind + ' · ' + link.word + ' · ' + note)
      }
    }
    if (matches.length && !both) break
  }
  if (!results.size) return { status: 'missing' }
  const candidates = [...results.values()]
  check(candidates.length && JSON.stringify(candidates).length <= 131072)
  return { status: 'found', candidates }
}
