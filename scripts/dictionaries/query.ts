import { readFileSync } from 'node:fs'
import { OfflineDictionary } from './lookup.ts'

const [sourceLanguage, word] = process.argv.slice(2)
if (!sourceLanguage || !word) throw Error('Usage: node query.ts <language> <word>')
const languages = Object.keys(JSON.parse(readFileSync('cases.json', 'utf8')))
const packs = languages.map(code => JSON.parse(readFileSync('work/' + code + '.json', 'utf8')))
const result = await new OfflineDictionary(packs).lookup({ word, sourceLanguage })
// Print each entry once, keeping references for grammatical evidence.
if (result.status === 'found') {
  const entries = new Map([...result.exact, ...result.candidates].map(e => [e.id, e]))
  console.log(JSON.stringify({
    ...result,
    exact: result.exact.map(e => e.id),
    candidates: result.candidates.map(e => e.id),
    indexed: result.indexed.map(m => ({ entry: m.entry.id, form: m.form })),
    relations: result.relations.map(r => ({ ...r, candidates: r.candidates.map(e => e.id) })),
    entries: [...entries.values()].map(({ forms, ...entry }) => entry),
  }, null, 2))
} else console.log(result.status)
