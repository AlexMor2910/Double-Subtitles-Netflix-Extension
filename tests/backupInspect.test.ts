// @vitest-environment node
import { IDBFactory, IDBDatabase } from 'fake-indexeddb'
import { afterEach, expect, it, vi } from 'vitest'
import { inspectBackup } from '../src/services/backupInspect'
import { createBackupExporter } from '../src/services/backupExport'
import { createBackup, type BackupV1 } from '../src/services/backupFormat'
import { BackupError, backupLimits, canonicalJSON, sha256 } from '../src/services/backupJSON'
import { lexicalIdentity } from '../src/services/vocabulary'
import { read, transaction } from '../src/services/vocabularyStore'
import * as review from '../src/services/review'
import { createdAt, mixed, now } from './backupFixtures'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function inspect(text: string) {
  return inspectBackup(new Blob([text]))
}

async function rehash(data: BackupV1) {
  data.integrity.digest = await sha256(canonicalJSON({ ...data, integrity: { algorithm: 'SHA-256' } }))
  return canonicalJSON(data)
}

it.each([0, 56])('inspects an actual export of %i pairs without database, scheduler or external activity', async n => {
  vi.spyOn(Date, 'now').mockReturnValue(now)
  vi.stubGlobal('indexedDB', new IDBFactory())
  const rows = await mixed(n)
  if (n) {
    const first = rows.entries[0]!
    first.senses.push({ tags: [], definitions: ['😀 e\u0301 � \ud800 <script>throw 1</script> https://invalid.example'], translations: [] })
    first.identity = await lexicalIdentity(first.language, { ...first, word: first.lemma })
    rows.reviews[1]!.memory!.elapsed_days = -0
    rows.reviews[2]!.memory!.stability = Number.MAX_VALUE
    rows.reviews[3]!.memory!.stability = Number.MIN_VALUE
    expect(rows.reviews[2]!.at).toBeGreaterThan(now)
  }
  await transaction('readwrite', async (entries, reviews) => {
    rows.entries.forEach(e => entries.add(e))
    rows.reviews.forEach(r => reviews.add(r))
  })
  const file = await createBackupExporter()()
  const spies = [vi.spyOn(indexedDB, 'open'), vi.spyOn(IDBDatabase.prototype, 'transaction'),
    vi.spyOn(review, 'preview'), vi.spyOn(URL, 'createObjectURL'), vi.spyOn(globalThis, 'fetch').mockRejectedValue(Error()),
    vi.spyOn(console, 'log'), vi.spyOn(console, 'error')]
  const { backup, summary } = await inspectBackup(file.blob)
  expect(backup.payload).toStrictEqual(rows)
  if (n) expect(Object.is(backup.payload.reviews[1]!.memory!.elapsed_days, -0)).toBe(true)
  expect(summary).toStrictEqual({
    format: 'linguascope-backup', formatVersion: 1, bytes: file.blob.size, entries: n, reviews: n, createdAt,
    digest: file.digest, compatible: true, authenticated: false, integrityVerified: true,
  })
  await expect(inspect('{"secret":1,"secret":1}')).rejects.toMatchObject({ code: 'duplicate-member' })
  await expect(inspect((await file.blob.text()).replace(createdAt, '2026-12-27T19:00:00.000Z'))).rejects.toMatchObject({ code: 'mismatch' })
  spies.forEach(spy => expect(spy).not.toHaveBeenCalled())
  const stored = await transaction('readonly', async (entries, reviews) => ({
    entries: await read(entries.getAll()), reviews: await read(reviews.getAll()),
  }))
  expect(stored).toStrictEqual(rows)
})

it('checks platform size before reading, including raw whitespace overhead, and rejects short reads', async () => {
  const file = new Blob([' {} '])
  const read = vi.spyOn(Blob.prototype, 'arrayBuffer')
  await expect(inspect('')).rejects.toMatchObject({ code: 'empty' })
  const size = vi.spyOn(Blob.prototype, 'size', 'get')
  size.mockReturnValueOnce(backupLimits.bytes + 1)
  await expect(inspectBackup(file)).rejects.toMatchObject({ code: 'size' })
  expect(read).not.toHaveBeenCalled()
  size.mockReturnValueOnce(backupLimits.bytes)
  await expect(inspectBackup(file)).rejects.toMatchObject({ code: 'read' })
  expect(read).toHaveBeenCalledOnce()
  size.mockRestore()
  Object.defineProperty(file, 'size', { value: 0 })
  await expect(inspectBackup(file)).rejects.toMatchObject({ code: 'format' })
  expect(() => canonicalJSON('é', 3)).toThrow(new BackupError('limit'))
  expect(canonicalJSON('é', 4)).toBe('"é"')
})

it('rejects BOMs, bad continuation, truncation, overlong encodings and encoded surrogates', async () => {
  for (const bytes of [[239,187,191,123,125], [0x80], [0xc2,32], [0xe2,130], [192,175], [237,160,128],
    [255,254,123,0], [0,0,254,255], [244,144,128,128]]) {
    await expect(inspectBackup(new Blob([Uint8Array.from(bytes)]))).rejects.toMatchObject({ code: 'encoding' })
  }
  for (const bytes of [[123,0,125,0], [0,0,0,123,0,0,0,125]]) {
    await expect(inspectBackup(new Blob([Uint8Array.from(bytes)]))).rejects.toMatchObject({ code: 'syntax' })
  }
})

it('accepts reordered formatted JSON, escapes and equivalent numbers despite misleading File hints', async () => {
  const data = await createBackup(await mixed(3), createdAt)
  const text = '\r\n' + JSON.stringify(data, null, 2).replace('Ä', '\\u00c4').replace('"formatVersion": 1,', '"formatVersion": 10e-1,') + '\t'
  const file = new File([text], 'private.zip', { type: 'image/png', lastModified: 1 })
  const result = await inspectBackup(file)
  expect(result.backup).toStrictEqual(data)
  expect(result.summary.bytes).toBe(file.size)
  await expect(inspectBackup(new File(['PK!'], 'valid.json', { type: 'application/json' }))).rejects.toMatchObject({ code: 'syntax' })
})

it('isolates observers and concurrent results, sanitizes read failure and retries afresh', async () => {
  const file = new Blob([canonicalJSON(await createBackup(await mixed(1), createdAt))])
  const read = vi.spyOn(Blob.prototype, 'arrayBuffer').mockRejectedValueOnce(Error('private'))
  const stages: string[] = []
  await expect(inspectBackup(file, stage => stages.push(stage))).rejects.toMatchObject({ code: 'read', message: 'Backup: read' })
  expect(stages).toEqual(['reading'])
  stages.length = 0
  const [a, b] = await Promise.all([inspectBackup(file, stage => {
    stages.push(stage)
    if (stage === 'reading') throw Error()
    return Promise.reject(Error())
  }), inspectBackup(file)])
  expect(stages).toEqual(['reading', 'decoding', 'parsing', 'validating', 'ready'])
  a.backup.payload.entries.length = 0
  expect(b.backup.payload.entries).toHaveLength(1)
  expect(read).toHaveBeenCalledTimes(3)
})

it('accepts canonical large binary64 stability but rejects rounded aliases even with matching digest', async () => {
  const data = await createBackup(await mixed(2), createdAt)
  data.payload.reviews[1]!.memory!.stability = 2 ** 53
  const raw = await rehash(data)
  expect((await inspect(raw)).backup).toStrictEqual(data)
  await expect(inspect(raw.replace('9007199254740992', '9007199254740993'))).rejects.toMatchObject({ code: 'numeric' })
})

it('reports compatibility, integrity and provider errors separately', async () => {
  const data = await createBackup(await mixed(1), createdAt)
  const raw = canonicalJSON(data)
  for (const [from, to, code] of [
    [data.format, 'other', 'format'], ['"formatVersion":1', '"formatVersion":2', 'version'],
    ['"databaseVersion":2', '"databaseVersion":3', 'schema'], ['5.4.2', '5.5.0', 'scheduler'],
    ['defaults-v1', 'other', 'scheduler'], [data.integrity.digest, 'bad', 'integrity'],
    ['"digest"', '"missing"', 'integrity'], ['Example 0', 'Example 1', 'mismatch'],
    ['"schema":1', '"schema":1.00000000000000001', 'numeric'],
  ] as const) await expect(inspect(raw.replace(from, to))).rejects.toMatchObject({ code })
  vi.stubGlobal('crypto', undefined)
  await expect(inspect(raw)).rejects.toMatchObject({ code: 'crypto-unavailable' })
})

it('rejects nested duplicates, additional properties and prototype names without exposing input', async () => {
  const raw = canonicalJSON(await createBackup(await mixed(1), createdAt))
  for (const key of ['format', 'scheduler', 'lemma', 'definitions']) {
    const token = '"' + key + '":'
    await expect(inspect(raw.replace(token, token + '"private",' + token))).rejects.toMatchObject({ code: 'duplicate-member' })
  }
  for (const key of ['__proto__', 'constructor', 'prototype', 'private']) {
    const code = key === 'private' ? 'format' : 'value'
    await expect(inspect('{"' + key + '":{"polluted":true},' + raw.slice(1))).rejects.toMatchObject({ code, message: 'Backup: ' + code })
    expect('polluted' in {}).toBe(false)
  }
  await expect(inspect('{"private":"private\\x"}')).rejects.toMatchObject({ message: 'Backup: syntax' })
})

it('rejects correctly rehashed semantic and relational defects', async () => {
  const original = await createBackup(await mixed(4), createdAt)
  const cases: [string, (p: BackupV1['payload']) => void][] = [
    ['duplicate-entry', p => p.entries.push(p.entries[0]!)],
    ['duplicate-review', p => p.reviews.push(p.reviews[0]!)],
    ['duplicate-identity', p => p.entries[1]!.identity = p.entries[0]!.identity],
    ['orphan', p => p.entries.pop()],
    ['missing-review', p => p.reviews.pop()],
    ['association', p => p.reviews[0]!.language = 'en'],
    ['entry', p => p.entries[0]!.language = 'xx'],
    ['entry', p => p.entries[0]!.lemma = 'changed'],
    ['entry', p => Object.assign(p.entries[0]!.senses[0]!, { extra: true })],
    ['review', p => Object.assign(p.reviews[1]!.memory!, { state: 5 })],
  ]
  for (const [code, change] of cases) {
    const data = structuredClone(original)
    change(data.payload)
    await expect(inspect(await rehash(data))).rejects.toMatchObject({ code })
  }
})

it('preserves TD-01 and rejects only the out-of-range stored interval at the boundary', async () => {
  const data = await createBackup(await mixed(1), createdAt)
  let state = data.payload.reviews[0]!
  for (let i = 0; i < 6; i++) state = review.preview(state, i ? state.at : now)[3]!.next
  data.payload.reviews[0] = state
  expect(state.memory!.scheduled_days).toBe(23933)
  expect((await inspect(await rehash(data))).backup).toStrictEqual(data)
  state.memory!.scheduled_days = 36500
  state.at = state.memory!.last_review + 36500 * 86400000
  expect((await inspect(await rehash(data))).backup).toStrictEqual(data)
  state.memory!.scheduled_days++
  await expect(inspect(await rehash(data))).rejects.toMatchObject({ code: 'review' })
})
