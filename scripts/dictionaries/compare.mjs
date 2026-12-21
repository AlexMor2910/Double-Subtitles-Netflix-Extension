// Runs only in the disposable benchmark profile. Compare raw surface retrieval.
export async function compare(files, queries) {
  const get = req => new Promise((ok, fail) => {
    req.onsuccess = () => ok(req.result)
    req.onerror = () => fail(req.error)
  })
  const a = await get(indexedDB.open('dictionary'))
  const active = await get(a.transaction('active').objectStore('active').getAll())
  const versions = Object.fromEntries(active.map(p => [p.language, p.version]))
  const req = indexedDB.open('shards')
  req.onupgradeneeded = () => {
    req.result.createObjectStore('blocks')
    req.result.createObjectStore('routing')
  }
  const b = await get(req)
  const before = (await navigator.storage.estimate()).usage
  const start = performance.now()
  for (const file of files) {
    let offset = Number(await file.slice(0,8).text()) + 72
    const m = JSON.parse(await file.slice(72,offset).text())
    const routing = new Map()
    for (const [i,[length]] of m.blocks.entries()) {
      const block = await file.slice(offset,offset+length).text()
      offset += length
      for (const line of block.trimEnd().split('\n')) {
        const entry = JSON.parse(line)
        for (const {key} of [entry,...entry.forms]) {
          if (!routing.has(key)) routing.set(key,new Set())
          routing.get(key).add(i)
        }
      }
      await get(b.transaction('blocks','readwrite').objectStore('blocks').put(block,[m.language,i]))
    }
    const tx = b.transaction('routing','readwrite')
    for (const [key, ids] of routing) tx.objectStore('routing').put([...ids],[m.language,key])
    await new Promise((ok,fail) => { tx.oncomplete=ok; tx.onabort=fail })
  }
  const duration = performance.now()-start
  const bytes = (await navigator.storage.estimate()).usage-before
  const cache = new Map()
  async function shard(code,key) {
    const ids = await get(b.transaction('routing').objectStore('routing').get([code,key]))
    const entries = []
    for (const i of ids ?? []) {
      if (!cache.has(code+i)) {
        const text = await get(b.transaction('blocks').objectStore('blocks').get([code,i]))
        if (cache.size === 2) cache.delete(cache.keys().next().value)
        cache.set(code+i,text.trimEnd().split('\n').map(line => JSON.parse(line)))
      }
      for (const e of cache.get(code+i)) if (e.key === key || e.forms.some(f => f.key === key)) entries.push(e)
    }
    return entries.length
  }
  async function indexed(code,key) {
    return (await get(a.transaction('entries').objectStore('entries').index('surface').getAll([versions[code],key]))).length
  }
  const results = []
  const random = []
  for (const lookup of [indexed,shard]) {
    const times = []
    for (let i=0;i<151;i++) {
      const start = performance.now()
      if (!await lookup(...queries[i%queries.length])) throw Error('missing benchmark entry')
      times.push(performance.now()-start)
    }
    results.push([times.shift(),times])
    cache.clear()
    let seed = 123
    const samples = []
    for (let i=0;i<150;i++) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0
      const query = queries[seed % queries.length]
      const start = performance.now()
      if (!await lookup(...query)) throw Error('missing random entry')
      samples.push(performance.now()-start)
    }
    random.push(samples)
  }
  a.close()
  b.close()
  await get(indexedDB.deleteDatabase('shards'))
  return {duration, bytes, results, random}
}
