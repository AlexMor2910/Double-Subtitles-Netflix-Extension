import { expect, it } from 'vitest'
import { fallbackKeys } from '../src/services/dictionaryStore'
import { segmentWords } from '../src/services/wordSegments'

it('limits secondary spellings by case, locale and diacritics', () => {
  expect([...fallbackKeys('es', 'Año')]).toEqual(['año'])
  expect([...fallbackKeys('en', 'Don’t')]).toEqual(["Don't", 'don’t', "don't"])
  for (const [language, word] of [['de', 'Bank'], ['de', 'Straße'], ['en', 'US'], ['es', 'ÉL'], ['fr', 'Banque']] as const) {
    expect([...fallbackKeys(language, word)]).toEqual([])
  }
})

it('preserves contractions and enclitics and documents hyphen boundaries', () => {
  const words = (text: string, lang: string) => segmentWords(text, lang).filter(t => t.isWordLike).map(t => t.text)
  expect(words('¿Año?\n¡Comiéndolo! 12', 'es')).toEqual(['Año', 'Comiéndolo'])
  expect(words("don't… it’s well-known", 'en')).toEqual(["don't", 'it’s', 'well', 'known'])
  expect(words('Fußballstraße – Häuser', 'de')).toEqual(['Fußballstraße', 'Häuser'])
})
