import { expect, it } from 'vitest'
import { fallbackKeys, resolveSpellings } from '../src/services/dictionaryStore'
import type { Entry } from '../scripts/dictionaries/lookup'
import { segmentWords } from '../src/services/wordSegments'

it('limits secondary spellings by case, locale and diacritics', () => {
  expect([...fallbackKeys('es', 'Año')]).toEqual(['año'])
  expect([...fallbackKeys('en', 'Don’t')]).toEqual(["Don't", 'don’t', "don't"])
  for (const [language, word] of [['de', 'Bank'], ['de', 'Straße'], ['en', 'US'], ['es', 'ÉL'], ['fr', 'Banque']] as const) {
    expect([...fallbackKeys(language, word)]).toEqual([])
  }
})

it('keeps Spanish clitics and regional forms intact without guessing accents', async () => {
  const words = ['dímelo', 'diciéndoselo', 'hacerlo', 'tenés', 'tenéis', 'vergüenza', 'año', 'sí', 'él', 'terminó']
  expect(segmentWords(words.join(' '), 'es-MX').filter(s => s.isWordLike).map(s => s.text)).toEqual(words)
  for (const word of [...words, 'dimelo', 'verguenza', 'ano', 'si', 'el', 'termino']) {
    const visited: string[] = []
    await resolveSpellings('es', word, true, async key => {
      visited.push(key)
      return []
    })
    expect(visited).toEqual([word])
  }
})

it('preserves contractions and enclitics and documents hyphen boundaries', () => {
  const words = (text: string, lang: string) => segmentWords(text, lang).filter(t => t.isWordLike).map(t => t.text)
  expect(words('¿Año?\n¡Comiéndolo! 12', 'es')).toEqual(['Año', 'Comiéndolo'])
  expect(words("don't… it’s well-known", 'en')).toEqual(["don't", 'it’s', 'well', 'known'])
  expect(words('Fußballstraße – Häuser', 'de')).toEqual(['Fußballstraße', 'Häuser'])
})

it('keeps an exact English reading separate from initial-capital fallback', async () => {
  for (const word of ['May', 'Polish']) {
    for (const exact of [true, false]) {
      const visited: string[] = []
      const result = await resolveSpellings('en', word, true, async key => {
        visited.push(key)
        if (!exact && key === word) return []
        return [{ id: key, word: key, key, lexical: true, pos: 'noun', senses: [], tags: [],
          forms: [], translations: [], source: '', article: '' }]
      })
      expect(visited).toEqual(exact ? [word] : [word, word.toLowerCase()])
      expect(result.status === 'found' && result.candidates.map(c => c.word))
        .toEqual([exact ? word : word.toLowerCase()])
    }
  }
})

it('distinguishes indexed English relationship misses from bounded link rejection', async () => {
  const resolve = (count: number) => resolveSpellings('en', 'XYZ', false, async key => {
    const links = Array.from({ length: count }, (_, i) => ({ kind: 'form_of' as const, word: String(i), key: String(i) }))
    return key === 'XYZ' ? [{
      id: key, word: key, key, lexical: false, pos: 'noun', tags: [], forms: [], translations: [], source: '', article: '',
      senses: [{ id: 0, definitions: [], notes: [], translations: [], tags: ['form-of'], links }],
    }] : []
  })
  expect((await resolve(0)).status).toBe('missing')
  expect((await resolve(32)).status).toBe('found')
  await expect(resolve(33)).rejects.toThrow('Invalid dictionary data')
})

it('combines German case readings only with an initial cue and retains exact order', async () => {
  for (const word of ['Morgen', 'Essen', 'Sie']) {
    const lower = word.toLowerCase()
    const read = async (key: string): Promise<Entry[]> => [{
      id: key, word: key, key, lexical: true, pos: null, senses: [], tags: [],
      forms: [], translations: [], source: '', article: '',
    }]
    for (const initial of [false, true]) {
      const result = await resolveSpellings('de', word, initial, read)
      expect(result.status === 'found' && result.candidates.map(c => c.word))
        .toEqual(initial ? [word, lower] : [word])
    }
  }
})

it('does not guess German stems, compounds, transliterations or all-caps readings', async () => {
  for (const word of ['irgendwelchen', 'irgendwelch', 'hoehlEN', 'strasse', 'SIE', 'aufgestanden']) {
    const keys: string[] = []
    const result = await resolveSpellings('de', word, true, async key => {
      keys.push(key)
      return []
    })
    expect(result.status).toBe('missing')
    expect(keys).toEqual([word])
  }
})
