// @vitest-environment node
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { lexicalIdentity, selectEntries, snapshot, validateSaved } from '../src/services/vocabulary'
import { findSaved, listSaved, saveEntry, removeSaved, captureIntent } from '../src/services/vocabularyStore'
import { handleVocabulary } from '../src/services/vocabularyRequest'
import type { Candidate, DictionaryResult } from '../src/services/wordLookup'

const version = 'a'.repeat(64)
const candidate = (word = 'gehen', meaning = 'to go', pos = 'verb'): Candidate => ({
  word, pos, tags: [], source: 'https://en.wiktionary.org/wiki/' + encodeURIComponent(word),
  recordId: 'b'.repeat(64), senses: [{ definitions: [meaning], tags: [], translations: [] }],
})
beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()))
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

it('keeps languages, parts of speech, readings, accents and case distinct while normalizing NFC', async () => {
  const key = (word: string, lang = 'de', gloss = 'bank', pos = 'noun') => lexicalIdentity(lang, candidate(word, gloss, pos))
  expect(await key('cafe\u0301')).toBe(await key('café'))
  const ids = await Promise.all([key('Bank'), key('bank'), key('Bank','en'), key('Bank','de','bench'),
    key('Bank','de','bank','verb'), key('cafe'), key('café')])
  expect(new Set(ids).size).toBe(ids.length)
})

it('serializes simultaneous saves, preserves the first snapshot and opens fresh connections', async () => {
  const a = await snapshot('de', version, 'gegangen', candidate())
  const b = await snapshot('de', 'c'.repeat(64), 'ging', { ...candidate(), analyses: ['past'], recordId: 'f'.repeat(64) })
  const token = await captureIntent()
  vi.spyOn(crypto, 'randomUUID').mockReturnValueOnce(a.id as ReturnType<Crypto['randomUUID']>)
  const [one, two] = await Promise.all([saveEntry(a, token), saveEntry(b, token)])
  expect(one).toEqual(a)
  expect(one).toEqual(two)
  expect(await saveEntry(b, await captureIntent())).toEqual(a)
  expect(await findSaved(a.identity)).toEqual(a)
  expect(await listSaved()).toEqual([a])
  await removeSaved(a.id, await captureIntent())
  expect(await findSaved(a.identity)).toBeUndefined()
  const next = await saveEntry(b, await captureIntent())
  await removeSaved(a.id, await captureIntent())
  expect(await listSaved()).toEqual([next])
})

it('rechecks the selected record, rejects stale packs, and retains snapshots independently', async () => {
  const ir = candidate('ir')
  const ser = { ...candidate('ser','to be'), recordId: 'c'.repeat(64) }
  const result: DictionaryResult = { status: 'found', pack: { language: 'es', version }, candidates: [ir,ser] }
  const request = async (c: Candidate, save = false) => handleVocabulary(result,c.recordId!,version,'fui',save,await captureIntent())
  expect(await request(ir)).toEqual({ saved: false })
  expect(await listSaved()).toEqual([])
  await request(ir,true)
  expect(await request(ser)).toEqual({ saved: false })
  await request(ser,true)
  await expect(handleVocabulary({ status: 'notInstalled' },ir.recordId!,version,'fui',true,await captureIntent())).rejects.toThrow()
  result.pack!.version = 'd'.repeat(64)
  await expect(request(ir,true)).rejects.toThrow()
  expect(await handleVocabulary(result,ir.recordId!,result.pack!.version,'fui',false,await captureIntent())).toEqual({ saved: true })
  expect((await listSaved()).map(v => v.lemma).sort()).toEqual(['ir','ser'])
})

it('rejects missing glosses and unsupported records without replacing existing data', async () => {
  const a = await saveEntry(await snapshot('de',version,'geht',candidate()), await captureIntent())
  await expect(snapshot('de',version,'geht',candidate('gehen',''))).rejects.toThrow()
  expect(() => validateSaved({ ...a, schema: 2 as 1 })).toThrow(/schema/)
  await expect(saveEntry({ ...a, senses: [] }, await captureIntent())).rejects.toThrow()
  expect(await listSaved()).toEqual([a])
})

it('reports aborted writes and failed removals, leaving earlier records intact', async () => {
  const a = await saveEntry(await snapshot('de',version,'geht',candidate()), await captureIntent())
  const b = await snapshot('es',version,'fui',candidate('ir'))
  const add = IDBObjectStore.prototype.add
  vi.spyOn(IDBObjectStore.prototype,'add').mockImplementationOnce(function (this: IDBObjectStore, row: unknown) {
    const req = add.call(this,row)
    this.transaction.abort()
    return req
  })
  await expect(saveEntry(b, await captureIntent())).rejects.toBeDefined()
  vi.spyOn(IDBObjectStore.prototype,'delete').mockImplementationOnce(() => { throw Error('blocked') })
  await expect(removeSaved(a.id, await captureIntent())).rejects.toThrow()
  expect(await listSaved()).toEqual([a])
})

it('fails closed on a newer database or unavailable storage', async () => {
  const open = indexedDB.open('personal-vocabulary', 4)
  await new Promise<void>(resolve => { open.onsuccess = () => { open.result.close(); resolve() } })
  await expect(listSaved()).rejects.toMatchObject({ name: 'VersionError' })
  vi.stubGlobal('indexedDB', undefined)
  await expect(listSaved()).rejects.toThrow()
})

it('searches encountered forms and lemmas and sorts a filtered copy', async () => {
  const a = { ...await snapshot('de',version,'gegangen',candidate()), created: 1 }
  const b = { ...await snapshot('es',version,'fui',candidate('andar')), created: 2 }
  const rows = [a,b]
  expect(selectEntries(rows,'GEG','', 'recent')).toEqual([a])
  expect(selectEntries(rows,'gehen','de','recent')).toEqual([a])
  expect(selectEntries(rows,'','es','alpha')).toEqual([b])
  expect(selectEntries(rows,'','','recent')).toEqual([b,a])
  expect(selectEntries(rows,'','','alpha')).toEqual([b,a])
  expect(selectEntries(rows,'','','oldest')).toEqual([a,b])
  expect(selectEntries(rows,'xyz','','alpha')).toEqual([])
})
