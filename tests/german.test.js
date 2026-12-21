import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { resolveSpellings } from '../src/services/dictionaryStore'
import { possibleGermanInitial } from '../src/services/wordLookup'
import { segmentWords } from '../src/services/wordSegments'

it('treats cue starts as possible and internal line breaks as insufficient', () => {
  for (const prefix of ['', '– „', 'Ja! ', 'Was? »', 'Los. ']) expect(possibleGermanInitial('de-DE', 'Fahr', prefix)).toBe(true)
  for (const prefix of ['mein ', 'mein\n', 'Hallo, ']) expect(possibleGermanInitial('de', 'Morgen', prefix)).toBe(false)
  for (const word of ['FAHR', 'fahr', 'FaHr']) expect(possibleGermanInitial('de', word, '')).toBe(false)
  expect(possibleGermanInitial('es', 'Das', '')).toBe(false)
})

const base = 'scripts/dictionaries/work/de-top3000'
it.skipIf(!existsSync(base + '.dict'))('checks German pack against user selections and conversational cues', async () => {
  const data = readFileSync(base + '.dict')
  const index = new Map()
  for (const line of data.subarray(72 + Number(data.subarray(0, 8).toString())).toString().trim().split('\n')) {
    const entry = JSON.parse(line)
    for (const key of new Set([entry.key, ...entry.forms.map(f => f.key)])) {
      if (!index.has(key)) index.set(key, [])
      index.get(key).push(entry)
    }
  }
  async function lookup(word, prefix = '') {
    const result = await resolveSpellings('de', word, possibleGermanInitial('de', word, prefix), async k => index.get(k) ?? [])
    return result.candidates?.filter(c => c.senses.some(s => s.definitions.length)).map(c => c.word) ?? []
  }
  const ranks = new Map(JSON.parse(readFileSync(base + '.targets.json')).ranking.map(r => [r.lemma, r.rank]))
  for (const [word, lemma, rank] of [
    ['irgendwelchen','irgendwelche',1362], ['Licht','Licht',1388], ['Also','also',82], ['Fahr','fahren',155],
    ['Hausbesetzer','Hausbesetzer'], ['Das','das',4], ['Klaue','Klaue'], ['potenziell','potenziell'],
    ['Er','er',10], ['Kratzer','Kratzer'], ['Hals','Hals',2066], ['abgetupft','abtupfen'],
  ]) {
    expect(segmentWords(word, 'de')).toMatchObject([{ text: word, isWordLike: true }])
    expect(ranks.get(lemma)).toBe(rank)
    if (rank && word !== 'irgendwelchen') expect(await lookup(word), word).toContain(lemma)
    else if (word === 'Klaue') expect(await lookup(word)).toEqual(['klauen'])
    else expect(await lookup(word), word).toEqual([])
  }
  for (const noun of ['Morgen','Essen','Sie','Arm','Laut','Weg','Er']) {
    expect(await lookup(noun)).toEqual(expect.arrayContaining([noun, noun.toLowerCase()]))
    expect(await lookup(noun, 'der ')).not.toContain(noun.toLowerCase())
  }
  expect(await lookup('Händen')).toContain('Hand')
  expect(await lookup('gegangen')).toContain('gehen')
  expect(await lookup('Fahr', 'ein ')).toEqual([])
  const { text, lemmas } = JSON.parse(readFileSync('scripts/dictionaries/conversation.json')).de
  const words = segmentWords(text, 'de').filter(w => w.isWordLike)
  const misses = []
  for (const [i, w] of words.entries()) {
    if (!(await lookup(w.text, text.slice(0, w.start))).includes(lemmas.split(' ')[i])) misses.push(w.text)
  }
  console.log('German expected lemma misses', words.length, misses)
  expect(misses.length).toBeLessThanOrEqual(1)
}, 30000)
