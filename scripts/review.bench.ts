// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { test, vi } from 'vitest'
import { newReview } from '../src/services/reviewState'
import { queue, preview, rate } from '../src/services/review'
import { snapshot } from '../src/services/vocabulary'
import { read, transaction, saveEntry, removeSaved } from '../src/services/vocabularyStore'

const now = Date.UTC(2026, 5, 2)
async function sample(i: number) {
  const word = 'm14-synthetic-' + i
  return snapshot(['de','es','en'][i%3], 'a'.repeat(64), word, {
    word, pos: 'noun', tags: [], source: 'https://en.wiktionary.org/wiki/' + word,
    senses: [{ definitions: ['Study fixture'], tags: [], translations: [] }],
  })
}
test('isolated scheduler measurements', async () => {
  for (const size of [100,1000,5000]) {
    vi.stubGlobal('indexedDB',new IDBFactory())
    const rows = await Promise.all(Array.from({length:size}, (_,i) => sample(i)))
    const legacy = indexedDB.open('personal-vocabulary',1)
    legacy.onupgradeneeded = () => {
      const store = legacy.result.createObjectStore('entries',{ keyPath: 'id' })
      store.createIndex('identity','identity',{unique:true})
      for (const row of rows) store.add(row)
    }
    ;(await read(legacy)).close()
    const start = performance.now()
    await transaction('readonly',async (_,store) => read(store.count()))
    const migration = performance.now()-start
    const records = rows.map((row,i) => {
      const fresh = newReview(row)
      if (i%4 === 0) return fresh
      const old = now-10*86400000
      return preview(fresh, i%4 === 1 ? now : old)[i%4 === 2 ? 3 : 0]!.next
    })
    await transaction('readwrite',async (_,store) => Promise.all(records.map(r => read(store.put(r)))))
    const samples = new Map<string,number[]>()
    async function time(key: string, run: () => unknown) {
      const t = performance.now()
      await run()
      if (!samples.has(key)) samples.set(key,[])
      samples.get(key)!.push(performance.now()-t)
    }
    for (let i=0;i<7;i++) {
      const entry = await sample(size+i)
      await time('new', () => saveEntry(entry))
      await time('due', () => transaction('readonly',async (_,store) => {
        const index = store.index('queue')
        return Promise.all([0,1].map(b => read(index.count(IDBKeyRange.bound([b,0],[b,now])))))
      }))
      await time('queue', () => queue('',now))
      await time('preview', () => preview(newReview(entry),now))
      await time('rate', () => rate(entry.id,0,1,now,()=>now))
      await time('race',async () => {
        const results = await Promise.allSettled([2,3].map(g => rate(entry.id,1,g,now+60000,()=>now+60000)))
        if (results.filter(r => r.status==='fulfilled').length !== 1) throw Error('Unexpected race result')
      })
      await time('remove', () => removeSaved(entry.id))
    }
    console.log('review',size,'migration',migration.toFixed(2),'bytes',Buffer.byteLength(JSON.stringify(records)),
      [...samples].map(([k,v]) => k+'='+v.sort((a,b)=>a-b)[3]!.toFixed(3)).join(' '))
    vi.unstubAllGlobals()
  }
},180000)
