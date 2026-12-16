import type { Candidate, WordDictionary } from '../services/wordLookup'

export const samples = {
  de: 'Ich habe gearbeitet. Die Bank ist offen.',
  es: 'Ayer fui al banco.\nLos niños juegan.',
  en: 'I saw a bank. Slow, error, bank.',
  ja: '私は学生です。',
  und: 'Unknown language.',
}

function entry(word: string, pos: string, tags: string[], ...definitions: string[]): Candidate {
  return { word, pos, tags, source: 'synthetic', senses: definitions.map(text => ({ definitions: [text], translations: [], tags: [] })) }
}

const data = new Map<string, Candidate[]>([
  ['de:gearbeitet', [entry('arbeiten', 'verb', ['past participle'], 'To work.')]],
  ['de:Bank', [entry('Bank', 'noun', ['feminine'], 'A long seat.', 'A financial institution.')]],
  ['de:Café', [entry('Café', 'noun', ['neuter'], 'A place serving coffee.')]],
  ['es:Saludos', [entry('saludo', 'noun', ['plural'], 'Greetings exchanged on meeting.')]],
  ['es:fui', [
    entry('ir', 'verb', ['first person', 'singular', 'preterite'], 'To go from one place to another.'),
    entry('ser', 'verb', ['first person', 'singular', 'preterite'], 'To be, expressing identity.'),
  ]],
  ['es:banco', [entry('banco', 'noun', ['masculine'], 'A bench.', 'An institution that holds money.')]],
  ['es:niños', [entry('niño', 'noun', ['plural'], 'A child.')]],
  ['en:bank', [entry('bank', 'noun', [], 'The side of a river.', 'A financial institution.')]],
  ['en:saw', [entry('see', 'verb', ['past'], 'To perceive with the eyes.'), entry('saw', 'noun', [], 'A toothed cutting tool.')]],
  ['en:Slow', [entry('slow', 'adjective', [], 'Moving at low speed.')]],
])

export const previewDictionary: WordDictionary = {
  attribution: 'Synthetic preview dictionary · limited examples',
  supports: language => ['de', 'es', 'en'].includes(language),
  async lookup({ word, sourceLanguage }, signal) {
    signal.throwIfAborted()
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, word === 'Slow' ? 1500 : 140)
      signal.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(signal.reason)
      }, { once: true })
    })
    if (word === 'error') return { status: 'failed' }
    const candidates = data.get(sourceLanguage + ':' + word.normalize('NFC'))
    return candidates ? { status: 'found', candidates } : { status: 'missing' }
  },
}
