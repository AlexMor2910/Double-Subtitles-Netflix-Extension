// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import 'fake-indexeddb/auto'
import { expect, it, vi } from 'vitest'
import { install, recover, lookup, installed, removePack } from '../src/services/dictionaryStore'
import { listSaved, captureIntent } from '../src/services/vocabularyStore'
import { handleVocabulary } from '../src/services/vocabularyRequest'
import { queue, rate } from '../src/services/review'

const path = 'scripts/dictionaries/work/de'
it.skipIf(!existsSync(path + '.dict') || !existsSync(path + '-pilot.dict'))('retains a real snapshot through replacement, removal, recovery and reinstallation', async () => {
  vi.stubGlobal('navigator', {
    locks: { request: (_, run) => run(), query: async () => ({ held: [] }) },
    storage: { estimate: async () => ({}) },
  })
  try {
    const small = new Blob([readFileSync(path + '.dict')])
    await install(small, () => {})
    const result = await lookup('de-DE','gegangen')
    expect(result.pack.language).toBe('de')
    const selected = result.candidates.find(c => c.word === 'gehen')
    await handleVocabulary(result,selected.recordId,result.pack.version,'gegangen',true,await captureIntent())
    const [snapshot] = await listSaved()
    const now = Date.now()
    const progress = await rate(snapshot.id, 0, 3, now, await captureIntent(), () => now)
    expect(snapshot).toMatchObject({ language: 'de', lemma: 'gehen', encountered: 'gegangen' })
    const replacementBytes = readFileSync(path + '-pilot.dict')
    const damaged = Buffer.from(replacementBytes)
    damaged[damaged.length - 1] ^= 1
    await expect(install(new Blob([damaged]), () => {})).rejects.toThrow('Integrity check failed')
    expect((await installed())[0].version).toBe(result.pack.version)
    expect((await lookup('de','gehen')).status).toBe('found')
    expect((await queue('de', progress.at)).item.review).toEqual(progress)
    await install(new Blob([replacementBytes]), () => {})
    const [replacement] = await installed()
    expect(replacement.version).not.toBe(result.pack.version)
    await removePack('de', replacement.version)
    await recover()
    expect(await installed()).toEqual([])
    expect(await listSaved()).toEqual([snapshot])
    expect((await queue('de', progress.at)).item.review).toEqual(progress)
    await install(small, () => {})
    const next = await lookup('de','ging')
    expect((await queue('de', progress.at)).item.review).toEqual(progress)
    const verb = next.candidates.find(c => c.word === 'gehen')
    expect(await handleVocabulary(next,verb.recordId,next.pack.version,'ging',false,await captureIntent())).toEqual({ saved: true })
  } finally {
    vi.unstubAllGlobals()
  }
}, 60000)
