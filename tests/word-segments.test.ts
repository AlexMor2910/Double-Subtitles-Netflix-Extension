import { afterEach, expect, it, vi } from 'vitest'
import { segmentWords, wordSegmenter } from '../src/services/wordSegments'

const examples = [
  ['de', 'Ich habe gestern gearbeitet.'], ['de-DE', 'Die Häuser stehen an der Straße.'],
  ['de', 'Das ist ein E-Mail-Konto.'], ['de', "Wie geht's?"],
  ['es', '¿Cómo estás?'], ['es', 'Los niños están jugando.'], ['es-MX', 'Él estaba comiéndolo.'],
  ['es', '¡Qué año tan extraño!'], ['en', "I don't know."], ['en', 'She is working.'],
  ['en-US', "It's a well-known problem."], ['en', 'They went home.'], ['fr', 'L’été arrive.'],
  ['ja', '私は学生です。'], ['zh', '今天是星期五。'], ['ar', 'مرحبا بالعالم!'],
  ['ar', 'abc مرحبا  שלום\n123, 456.'], ['es', '👩‍🔬  an\u0303o 🙂\n   Café!'],
] as const

afterEach(() => vi.unstubAllGlobals())

it.each(examples)('preserves all text and UTF-16 offsets in %s %s', (language, text) => {
  const parts = segmentWords(text, language)
  expect(parts.map(s => s.text).join('')).toBe(text)
  expect(parts.filter(s => s.isWordLike).length).toBeGreaterThan(1)
  let cursor = 0
  for (const part of parts) {
    expect(part.start).toBe(cursor)
    expect(text.slice(part.start, part.end)).toBe(part.text)
    cursor = part.end
  }
})

it('keeps apostrophes and splits hyphenated components without interactive punctuation or numbers', () => {
  const words = (text: string, lang: string) => segmentWords(text, lang).filter(s => s.isWordLike).map(s => s.text)
  expect(words("I don't 123, 3.14 well-known!", 'en')).toEqual(['I', "don't", 'well', 'known'])
  expect(words("geht's E-Mail-Konto", 'de')).toEqual(["geht's", 'E', 'Mail', 'Konto'])
  expect(words('l’été', 'fr')).toEqual(['l’été'])
  expect(words('  \n🙂  ', 'en')).toEqual([])
  expect(segmentWords('', 'en')).toEqual([])
  expect(segmentWords('🙂a', 'en')[1]?.start).toBe(2)
})

it('returns plain text for missing, unknown, malformed and unsupported locales and missing ICU', () => {
  const plain = [{ text: 'abc', start: 0, end: 3, isWordLike: false }]
  for (const lang of [undefined, 'und', 'bad_tag', 'zz']) expect(segmentWords('abc', lang)).toEqual(plain)
  vi.stubGlobal('Intl', { Locale: Intl.Locale })
  expect(segmentWords('abc', 'de')).toEqual(plain)
})

it('keeps at most eight segmenters and never caches cue strings', () => {
  const first = wordSegmenter('sv')
  expect(wordSegmenter('sv')).toBe(first)
  for (const locale of ['de', 'es', 'en', 'nl', 'fr', 'ar', 'it', 'ja', 'zh', 'pt', 'fi', 'da', 'pl', 'ko', 'hu', 'tr']) wordSegmenter(locale)
  expect(wordSegmenter('sv')).not.toBe(first)
})
