// @vitest-environment node
import 'fake-indexeddb/auto'
import { test } from 'vitest'
import { selectEntries, snapshot } from '../src/services/vocabulary'
import { captureIntent, findSaved, listSaved, removeSaved, saveEntry } from '../src/services/vocabularyStore'

async function sample(n: number) {
  const word = 'example' + n
  return snapshot(['de','es','en'][n % 3], 'a'.repeat(64), word + 's', {
    word, pos: 'noun', tags: ['singular'], analyses: ['plural'], source: 'https://en.wiktionary.org/wiki/' + word,
    senses: [{ definitions: ['A representative synthetic definition for local storage measurements.'], translations: [], tags: [] }],
  })
}
test('local vocabulary measurements', async () => {
  const intent = await captureIntent()
  let count = 0
  for (const size of [100,1000,5000]) {
    while (count < size) await saveEntry(await sample(count++), intent)
    const rows = await listSaved()
    let example = await sample(size + 1)
    const timings = new Map<string,number[]>()
    async function time(name: string, run: () => unknown) {
      const start = performance.now()
      await run()
      if (!timings.has(name)) timings.set(name,[])
      timings.get(name)!.push(performance.now()-start)
    }
    for (let i=0;i<11;i++) {
      await time('save', async () => { example = await saveEntry(example, intent) })
      await time('duplicate', () => saveEntry(example, intent))
      await time('find', () => findSaved(example.identity))
      await time('remove', () => removeSaved(example.id, intent))
      await time('list', () => listSaved())
      await time('search', () => selectEntries(rows,'ple9','','recent'))
      await time('filter', () => selectEntries(rows,'','es','recent'))
    }
    console.log('sample', size, Buffer.byteLength(JSON.stringify(rows)), [...timings].map(([name,t]) => name+'='+t.sort((a,b)=>a-b)[5]!.toFixed(3)).join(' '))
  }
}, 180000)
