import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { OfflineDictionary } from './lookup.ts'

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
const cases = read('cases.json')
const open = () => new OfflineDictionary(Object.keys(cases).map(lang => read('work/' + lang + '.json')))
const queries = Object.keys(cases).flatMap(sourceLanguage => cases[sourceLanguage][1].split(' ').map((word: string) => ({ sourceLanguage, word })))

function report(label: string, samples: number[]) {
  const sorted = [...samples].sort((a, b) => a - b)
  console.log(label, sorted.length, [0.5, 0.95, 1].map(q => sorted[Math.ceil(sorted.length * q) - 1]!.toFixed(6)))
}

const init: number[] = [], first: number[] = []
for (const query of queries) {
  const start = performance.now()
  const engine = open()
  const ready = performance.now()
  await engine.lookup(query)
  first.push(performance.now() - ready)
  init.push(ready - start)
}
report('open ms', init)
report('first ms', first)
report('open + first ms', init.map((ms, i) => ms + first[i]!))
global.gc?.()
const before = process.memoryUsage().heapUsed
const dictionary = open()
global.gc?.()
console.log('heap delta bytes', process.memoryUsage().heapUsed - before)
for (const query of queries) {
  const result = await dictionary.lookup(query)
  if (result.status !== 'found') throw Error(query.word)
  const entries = result.candidates
  const defs = entries.flatMap(e => e.senses.flatMap(s => s.definitions))
  console.log(query.word, result.exact.length, entries.length, defs.length,
    entries.map(e => e.word + '/' + e.pos).join(','), result.relations.filter(r => !r.candidates.length).map(r => r.link.word))
}
for (const [label, list] of Object.entries({ mixed: queries, repeated: [queries[0]!], missing: [{ sourceLanguage: 'de', word: 'zz_no_entry' }] })) {
  const samples: number[] = []
  for (let i = 0; i < 10000; i++) {
    const query = list[i % list.length]!
    const start = performance.now()
    await dictionary.lookup(query)
    samples.push(performance.now() - start)
  }
  report(label + ' ms', samples)
}
