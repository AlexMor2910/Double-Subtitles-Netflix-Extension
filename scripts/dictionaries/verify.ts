import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { OfflineDictionary, type Pack } from './lookup.ts'

const codes = ['de', 'es', 'en']
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const packs: Pack[] = codes.map(code => read('work/' + code + '.json'))
const db = new OfflineDictionary(packs)
async function find(sourceLanguage: string, word: string) {
  const result = await db.lookup({ sourceLanguage, word })
  assert.equal(result.status, 'found')
  return result
}

test('real sample provenance, exact spelling and usable English definitions for every query', async () => {
  const cases = read('cases.json')
  for (const code of codes) {
    for (const word of cases[code][1].split(' ')) {
      const hit = await find(code, word)
      assert.ok(hit.exact.some(e => e.word === word && e.article.includes('en.wiktionary.org')))
      assert.ok(hit.candidates.some(e => e.senses.some(s => s.definitions.length)))
    }
  }
})

test('preserves case, accents, NFC and regional fallback without crossing languages', async () => {
  assert.equal((await find('es-MX', 'an\u0303o')).key, 'año')
  assert.equal((await find('de-DE', 'Bank')).language, 'de')
  assert.equal((await find('en-US', 'bank')).language, 'en')
  for (const [sourceLanguage, word] of [['es', 'ano'], ['de', 'bank'], ['en', 'zzmissing']]) {
    assert.equal((await db.lookup({ sourceLanguage, word })).status, 'missing')
  }
  for (const sourceLanguage of ['fr', 'und', 'es-Cyrl', 'bad_tag']) {
    assert.equal((await db.lookup({ sourceLanguage, word: 'bank' })).status, 'unsupported')
  }
  assert.equal(db.supports('es', 'de'), false)
})

test('keeps grammatical analyses separate, including the clitic and same-spelling verb', async () => {
  const fui = await find('es', 'fui')
  assert.deepEqual(fui.relations.flatMap(r => r.candidates.map(e => e.word)).sort(), ['ir', 'ser'])
  assert.ok(fui.exact[0].senses.every(s => s.tags.includes('preterite') && !s.definitions.length))
  assert.ok((await find('es', 'comiéndolo')).exact[0].senses[0].tags.includes('object-singular'))
  assert.ok((await find('en', 'read')).relations.some(r => r.candidates.some(e => e.word === 'read' && e.pos === 'verb')))
})

test('indexes paradigms independently and retains multiple lexical senses', async () => {
  const hit = await find('de', 'gearbeitet')
  assert.ok(hit.indexed.some(m => m.entry.word === 'arbeiten' && m.form?.tags.includes('participle')))
  assert.ok((await find('de', 'gehn')).indexed.some(m => m.form?.kind === 'alternative'))
  const saw = await find('en', 'saw')
  assert.ok(saw.candidates.some(e => e.word === 'see'))
  assert.ok(saw.candidates.some(e => e.pos === 'noun' && e.senses.length > 1))
  const better = await find('en', 'better')
  assert.ok(better.relations.some(r => !r.candidates.length))
  assert.ok(better.indexed.some(m => m.entry.word === 'good'))
})

test('rejects malformed packs and respects cancellation', async () => {
  assert.throws(() => new OfflineDictionary([{ ...packs[0], entries: [{ ...packs[0].entries[0], key: 'wrong' }] }]))
  await assert.rejects(db.lookup({ word: 'bank', sourceLanguage: 'en' }, AbortSignal.abort()))
})
