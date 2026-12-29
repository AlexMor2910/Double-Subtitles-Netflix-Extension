// @vitest-environment node
import 'fake-indexeddb/auto'
import { createHash } from 'node:crypto'
import { it, expect, vi } from 'vitest'
import { install, lookup, installed, removePack } from '../src/services/dictionaryStore'
import { handleVocabulary } from '../src/services/vocabularyRequest'
import { queue, rate, preview } from '../src/services/review'
import { listSaved, captureIntent } from '../src/services/vocabularyStore'
import { validEntry } from '../scripts/dictionaries/lookup'

const hash = text => createHash('sha256').update(text).digest('hex')
const entry = { word:'Wort', key:'Wort', id:hash('Wort'), lexical:true, pos:'noun', source:'test', tags:[],
  article:'https://en.wiktionary.org/wiki/Wort', forms:[], translations:[],
  senses:[{ id:0, definitions:['word'], tags:[], notes:[], translations:[], links:[] }] }
function pack(rows, extra = {}) {
  const body = rows.map(row => JSON.stringify(row) + '\n').join('')
  const header = JSON.stringify({ format:1, schema:1, language:'de', target:'en', id:'enwiktionary-de', entries:rows.length,
    senses:rows.length, inflections:0, forward:0, changes:'synthetic', license:'https://creativecommons.org/licenses/by-sa/4.0/',
    attribution:'English Wiktionary contributors via Kaikki/Wiktextract',
    sources:{ test:{ url:'https://kaikki.org/dictionary/test', sha256:hash('test'), retrieved:'2026-01-01', modified:null } },
    blocks:[[Buffer.byteLength(body), hash(body)]], ...extra })
  return new Blob([String(Buffer.byteLength(header)).padStart(8,'0'), hash(header), header, body])
}

it('rolls back adversarial, interrupted and quota-limited replacements without changing a rated snapshot', async () => {
  const storage = { estimate: async () => ({}) }
  vi.stubGlobal('navigator',{ locks:{ request:(_,fn)=>fn(), query:async()=>({held:[]}) }, storage })
  try {
    const noop = () => {}
    await install(pack([entry]), noop)
    const active = await installed()
    const result = await lookup('de','Wort')
    await handleVocabulary(result, result.candidates[0].recordId, result.pack.version, 'Wort', true,await captureIntent())
    const saved = await listSaved()
    const now = Date.now()
    for (const [revision,grade] of [[-1,3],[0.5,3],[Number.MAX_SAFE_INTEGER+1,3],[0,0],[0,5],[0,'3']]) {
      await expect(rate(saved[0].id, revision, grade, now, await captureIntent(), () => now)).rejects.toThrow()
    }
    const rated = await rate(saved[0].id,0,3,now, await captureIntent(),()=>now)
    const next = pack([entry],{changes:'replacement'})
    for (const bad of [
      ...[{format:2},{schema:0},{attribution:''},{language:'??'},{sources:{}},{changes:[]},{other:{}}].map(m => pack([entry],m)),
      ...[null, 'wrong', { ...entry, tags:[null] }, { ...entry, extra:{nested:true} },
        { ...entry, translations:[{word:'a'.repeat(16385),tags:[],sense:null}] },
        { ...entry, senses:[{ ...entry.senses[0], links:[{word:'a',key:'b',kind:'form_of'}] }] },
        { ...entry, translations:[{word:'a',tags:[],sense:null, privateData:{}}] }].map(e => pack([e])),
      pack([entry,entry]), new Blob([next.slice(0,-1),'!']), new Blob(['00000001',hash('x'),'y'])
    ]) {
      await expect(install(bad, noop)).rejects.toThrow()
      expect(await installed()).toEqual(active)
    }
    await expect(install(next, () => { throw Error('interrupted') })).rejects.toThrow('interrupted')
    storage.estimate = async () => ({ usage:1, quota:1 })
    await expect(install(next,noop)).rejects.toThrow(/quota/)
    expect(await installed()).toEqual(active)
    expect((await lookup('de','Wort')).status).toBe('found')
    expect(await listSaved()).toEqual(saved)
    expect((await queue('de',rated.at)).item.review).toEqual(rated)
    const start = performance.now()
    for (let i=0;i<5000;i++) if (!validEntry(entry)) throw Error('Rejected valid row')
    const checked = performance.now()
    for (let i=0;i<500;i++) preview(rated,rated.at)
    console.log('validation and FSRS ms',checked-start,performance.now()-checked)
    storage.estimate = async () => ({})
    const expected = { language: 'de', version: active[0].version }
    await expect(install(next, noop, { language: 'es' })).rejects.toThrow('Wrong pack language')
    await expect(install(pack([entry], { language:'fr', id:'enwiktionary-fr' }), noop, expected)).rejects.toThrow('Unsupported pack language')
    await expect(install(next, noop, { language:'de' })).rejects.toThrow('Pack changed')
    expect(await installed()).toEqual(active)
    await install(next, noop, expected)
    const [replacement] = await installed()
    expect(replacement.packBytes).toBe(next.size)
    await expect(install(pack([entry]), noop, expected)).rejects.toThrow('Pack changed')
    await expect(removePack('de', expected.version)).rejects.toThrow('Pack changed')
    expect((await lookup('de','Wort')).pack.version).toBe(replacement.version)
    expect((await queue('de',rated.at)).item.review).toEqual(rated)
    await removePack('de', replacement.version)
    expect(await installed()).toEqual([])
    expect(await listSaved()).toEqual(saved)
    expect((await queue('de',rated.at)).item.review).toEqual(rated)
  } finally { vi.unstubAllGlobals() }
})
