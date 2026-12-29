// @vitest-environment node
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { test, vi } from 'vitest'
import { newReview } from '../src/services/reviewState'
import { queue, preview, rate } from '../src/services/review'
import { snapshot } from '../src/services/vocabulary'
import { captureIntent, read, transaction, saveEntry, removeSaved } from '../src/services/vocabularyStore'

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
      let entry = await sample(size+i)
      const intent = await captureIntent()
      await time('new', async () => { entry = await saveEntry(entry, intent) })
      await time('due', () => transaction('readonly',async (_,store) => {
        const index = store.index('queue')
        return Promise.all([0,1].map(b => read(index.count(IDBKeyRange.bound([b,0],[b,now])))))
      }))
      await time('queue', () => queue('',now))
      await time('preview', () => preview(newReview(entry),now))
      await time('rate', () => rate(entry.id,0,1,now,intent,()=>now))
      await time('race',async () => {
        const results = await Promise.allSettled([2,3].map(g => rate(entry.id,1,g,now+60000,intent,()=>now+60000)))
        if (results.filter(r => r.status==='fulfilled').length !== 1) throw Error('Unexpected race result')
      })
      await time('remove', () => removeSaved(entry.id, intent))
    }
    console.log('review',size,'migration',migration.toFixed(2),'bytes',Buffer.byteLength(JSON.stringify(records)),
      [...samples].map(([k,v]) => k+'='+v.sort((a,b)=>a-b)[3]!.toFixed(3)).join(' '))
    vi.unstubAllGlobals()
  }
},180000)

// M18 service timings. Keep the original M14 workload available independently.
test('mixed review sessions', async () => {
  try {
    for (const size of [100, 1000, 5000, 10000]) {
      vi.stubGlobal('indexedDB', new IDBFactory())
      const rows = await Promise.all(Array.from({ length: size }, async (_, i) => ({
        ...await sample(i), id: '10000000-0000-4000-8000-' + String(i).padStart(12, '0'), created: now + i - size, updated: now + i - size,
      })))
      const records = rows.map((row, i) => {
        const fresh = newReview(row)
        const past = now - 30 * 86400000
        switch (i % 5) {
          case 0: return fresh
          case 1: return preview(fresh, now - 60000)[0]!.next
          case 2: return preview(preview(fresh, past)[3]!.next, now - 600000)[0]!.next
          case 3: return preview(fresh, past)[3]!.next
          default: return preview(fresh, now)[3]!.next
        }
      })
      await transaction('readwrite', async (entries, reviews) => {
        for (const row of rows) entries.add(row)
        for (const record of records) reviews.add(record)
      })
      const original = new Map(records.map(r => [r.id, r]))
      const first = await queue('', now)
      if (first.learning !== size * .4 || first.review !== size * .2 || first.fresh !== size * .2) throw Error('Unexpected distribution')
      const samples = new Map<string, number[]>()
      async function measure<T>(key: string, capture: boolean, action: () => T | Promise<T>) {
        const t = performance.now()
        const value = await action()
        const ms = performance.now() - t
        if (capture) {
          if (!samples.has(key)) samples.set(key, [])
          samples.get(key)!.push(ms)
        }
        return value
      }
      for (const limit of [10, 20, 50]) {
        for (let run = 0; run <= 3; run++) {
          const capture = run > 0
          const touched: string[] = []
          await measure('de', capture, () => queue('de', now))
          await measure('session' + limit, capture, async () => {
            let result = await measure('all', capture, () => queue('', now))
            for (let i = 0; i < limit; i++) {
              const r = result.item!.review
              touched.push(r.id)
              const choice = await measure('preview', capture, () => preview(r, now)[3]!)
              const saved = await measure('rate', capture, () => rate(r.id, r.revision, choice.grade, now, result.item!.intent, () => now))
              if (saved.at !== choice.next.at || saved.revision !== r.revision + 1) throw Error('Commit mismatch')
              result = await measure('reload', capture, () => queue('', now))
            }
          })
          if (new Set(touched).size !== limit) throw Error('Unexpected repeat')
          await transaction('readwrite', async (_, store) => {
            for (const id of touched) store.put(original.get(id)!)
          })
        }
      }
      for (const [name, times] of samples) {
        times.sort((a, b) => a - b)
        const n = times.length
        const median = (times[Math.floor(n / 2)]! + times[Math.floor((n - 1) / 2)]!) / 2
        const stats = [times[0]!, median, ...(n >= 20 ? [times[Math.ceil(.95 * n) - 1]!] : []), times[n - 1]!]
        console.log('M18', size, name, n, stats.map(v => v.toFixed(3)).join(' '))
      }
    }
  } finally {
    vi.unstubAllGlobals()
  }
}, 600000)
