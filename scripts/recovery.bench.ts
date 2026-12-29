// @vitest-environment node
import { IDBFactory } from 'fake-indexeddb'
import { test, vi } from 'vitest'
import * as download from '../src/services/backupDownload'
import { createBackup } from '../src/services/backupFormat'
import { canonicalJSON } from '../src/services/backupJSON'
import { createRecoveryPreview } from '../src/services/backupRecovery'
import { captureIntent, removeSaved, saveEntry, transaction } from '../src/services/vocabularyStore'
import { createdAt, mixed } from '../tests/backupFixtures'

test('recovery preflight, simulated safety file round trip and committed writes', async () => {
  let blob: Blob | undefined
  vi.spyOn(download, 'requestBackupDownload').mockImplementation(file => {
    blob = file.blob
    return 'requested'
  })
  try {
    for (const n of [100, 1000, 5000, 10000]) {
      const rows = await mixed(n + n / 4)
      const baseline = structuredClone(rows.entries.slice(0, n))
      async function seed() {
        vi.stubGlobal('indexedDB', new IDBFactory())
        await transaction('readwrite', async (entries, reviews) => {
          for (const row of baseline) entries.add(row)
          for (const row of rows.reviews.slice(0, n)) reviews.add(row)
        })
      }
      for (const entry of rows.entries.slice(n / 4, n / 2)) entry.analyses = ['changed']
      const input = await createBackup({ entries: rows.entries.slice(n / 4), reviews: rows.reviews.slice(n / 4) }, createdAt)
      const bytes = new TextEncoder().encode(canonicalJSON(input)).length
      const samples = new Map<string, number[]>()
      let safety = 0
      for (let run = 0; run < 4; run++) {
        const service = createRecoveryPreview()
        await seed()
        const start = performance.now()
        let previous = start
        function mark(key: string, from = previous) {
          previous = performance.now()
          if (!run) return
          if (!samples.has(key)) samples.set(key, [])
          samples.get(key)!.push(previous - from)
        }
        try {
          const merge = await service.plan(input)
          mark('merge')
          async function execute(key: string, auth: { policy: 'merge' | 'replace' }) {
            mark(key + 'Confirm')
            const result = await service.execute(auth, stage => {
              if (stage === 'applying') mark(key + 'Revalidate')
              if (stage === 'committed') mark(key + 'WriteCommit')
            })
            mark(key + 'Verify')
            if (result.outcome !== 'committed' || result.verification !== 'exact') throw Error('Commit failed')
          }
          await execute('merge', await service.confirmMerge(merge))
          const reset = previous
          await seed()
          previous = performance.now()
          const excluded = previous - reset
          const replacement = await service.plan(input, 'replace')
          mark('replacement')
          if (merge.counts.inserted !== n / 4 || merge.counts.conflicting !== n / 4
            || replacement.counts.removed !== n / 4 || replacement.counts.changed !== n / 4) throw Error('Counts')
          safety = (await service.prepareSafety(replacement)).bytes
          mark('prepareAndInspect')
          await service.requestSafetyDownload(replacement)
          const file = new File([await blob!.arrayBuffer()], 'synthetic.json')
          mark('simulateFile')
          const receipt = await service.reopenSafety(replacement, file)
          mark('reopen')
          await service.confirmPossession(replacement, receipt)
          mark('recheck')
          await execute('replace', await service.confirmReplacement(replacement, receipt))
          mark('total', start + excluded)
          const intent = await captureIntent()
          mark('intent')
          const fresh = await saveEntry(baseline[0]!, intent)
          mark('save')
          await removeSaved(fresh.id, intent)
          mark('delete')
        } finally {
          service.dispose()
          blob = undefined
        }
      }
      console.log('preflight', n, bytes, safety, [...samples].map(([key, times]) =>
        key + '=' + times.sort((a, b) => a - b).map(ms => ms.toFixed(2)).join('/')).join(' '))
    }
  } finally {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
}, 1200000)
