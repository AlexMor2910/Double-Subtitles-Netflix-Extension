// @vitest-environment node
import { test, vi } from 'vitest'
import { checkIdentities, checkRecords, checkRelationships, createBackup, inspectEnvelope, validateBackup } from '../src/services/backupFormat'
import { BackupError, backupLimits, canonicalJSON, sha256 } from '../src/services/backupJSON'
import { createdAt, mixed } from '../tests/backupFixtures'
import { inspectBackup } from '../src/services/backupInspect'

test('backup contract costs on supplied synthetic records', async () => {
  for (const n of [100, 1000, 5000, 10000]) {
    const payload = await mixed(n)
    const data = await createBackup(payload, createdAt)
    const protectedText = canonicalJSON({ ...data, integrity: { algorithm: 'SHA-256' } })
    const bytes = new TextEncoder().encode(canonicalJSON(data)).length
    const samples = new Map<string, number[]>()
    async function measure<T>(key: string, action: () => T | Promise<T>) {
      const start = performance.now()
      const result = await action()
      const elapsed = performance.now() - start
      if (!samples.has(key)) samples.set(key, [])
      samples.get(key)!.push(elapsed)
      return result
    }
    for (let run = 0; run < 4; run++) {
      await measure('canonical', () => canonicalJSON(data))
      const hash = await measure('digest', () => sha256(protectedText))
      if (hash !== data.integrity.digest) throw Error('Digest mismatch')
      await measure('envelope', () => inspectEnvelope(data))
      await measure('records', () => checkRecords(data.payload))
      await measure('pairs', () => checkRelationships(data.payload))
      await measure('identities', () => checkIdentities(data.payload))
      await measure('validate', () => validateBackup(data))
    }
    console.log('contract', n, bytes, [...samples].map(([name, times]) =>
      name + '=' + times.slice(1).sort((a, b) => a - b).map(ms => ms.toFixed(2)).join('/')).join(' '))
  }
}, 300000)

test('inspect bounded adversarial input', async () => {
  for (const [name, text] of [['depth', '['.repeat(100000)], ['number', '1e' + '0'.repeat(backupLimits.string)]]) {
    const blob = new Blob([text])
    const times: number[] = []
    for (let i = 0; i < 4; i++) {
      const start = performance.now()
      try {
        await inspectBackup(blob)
        throw Error('Unexpected success')
      } catch (error) {
        if (!(error instanceof BackupError) || error.code !== 'limit') throw error
        if (i) times.push(performance.now() - start)
      }
    }
    console.log('reject', name, blob.size, times.sort((a, b) => a - b).map(ms => ms.toFixed(2)).join('/'))
  }
})

test('prepare export from synthetic IndexedDB and inspect each artifact', async () => {
  const { IDBFactory } = await import('fake-indexeddb')
  const { transaction } = await import('../src/services/vocabularyStore')
  const { createBackupExporter } = await import('../src/services/backupExport')
  try {
    for (const n of [100, 1000, 5000, 10000]) {
      vi.stubGlobal('indexedDB', new IDBFactory())
      const payload = await mixed(n)
      await transaction('readwrite', async (entries, reviews) => {
        for (const row of payload.entries) entries.add(row)
        for (const row of payload.reviews) reviews.add(row)
      })
      const prepare = createBackupExporter()
      const samples = new Map<string, number[]>()
      let bytes = 0
      for (let i = 0; i < 4; i++) {
        const start = performance.now()
        let previous = start
        let phase = ''
        function record(name: string, elapsed: number) {
          if (!i) return
          if (!samples.has(name)) samples.set(name, [])
          samples.get(name)!.push(elapsed)
        }
        const file = await prepare(stage => {
          const t = performance.now()
          if (phase) record(phase, t - previous)
          phase = stage
          previous = t
        })
        record('total', performance.now() - start)
        if (phase !== 'ready' || file.entries !== n || file.reviews !== n || (bytes && bytes !== file.bytes)) throw Error('Incomplete export')
        bytes = file.bytes
        const inspectionStart = performance.now()
        phase = ''
        const result = await inspectBackup(file.blob, stage => {
          const t = performance.now()
          if (phase) record('inspect-' + phase, t - previous)
          phase = stage
          previous = t
        })
        record('inspect-total', performance.now() - inspectionStart)
        if (phase !== 'ready' || result.summary.digest !== file.digest || result.summary.bytes !== bytes
          || result.summary.entries !== n || result.summary.reviews !== n) throw Error('Incomplete inspection')
      }
      console.log('export', n, bytes, [...samples].map(([key, times]) =>
        key + '=' + times.sort((a, b) => a - b).map(ms => ms.toFixed(2)).join('/')).join(' '))
    }
  } finally {
    vi.unstubAllGlobals()
  }
}, 300000)
