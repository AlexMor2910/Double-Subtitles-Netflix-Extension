// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { afterEach, expect, it, vi } from 'vitest'
import { State } from 'ts-fsrs'
import { createBackup, validateBackup, verifyIntegrity, type BackupV1 } from '../src/services/backupFormat'
import { backupLimits, canonicalJSON, sha256 } from '../src/services/backupJSON'
import { preview } from '../src/services/review'
import { lexicalIdentity } from '../src/services/vocabulary'
import { createdAt, mixed, now, pair } from './backupFixtures'

afterEach(() => vi.unstubAllGlobals())

function resign(data: BackupV1) {
  const text = canonicalJSON({ ...data, integrity: { algorithm: data.integrity.algorithm } })
  data.integrity.digest = createHash('sha256').update(text).digest('hex')
  return data
}

it('reproduces the complete documented example and standard UTF-8 hash vectors', async () => {
  expect(await sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
  expect(await sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  const spec = readFileSync('docs/backup-format-v1.md', 'utf8')
  const example = JSON.parse(spec.split('```json')[1]!.split('```')[0]!)
  expect(await validateBackup(example)).toEqual(await createBackup(await mixed(1), createdAt))
  expect(example.integrity.digest).toBe('20df27a35e704ee96323d7ea139d94a365da1440d4caf23464ad68c5c4f8e835')
})

it('supports an empty collection and a later source clock', async () => {
  const payload = { entries: [], reviews: [] }
  const data = await createBackup(payload, '9999-12-31T23:59:59.999Z')
  expect(await verifyIntegrity(data)).toBe(true)
  expect((await validateBackup(data)).payload).toEqual(payload)
})

it('sorts detached rows, preserves linguistic order, all states and exact numbers across JSON formatting', async () => {
  const payload = await mixed(6)
  const [a, b] = payload.entries
  expect(a!.lemma).toBe(payload.entries[3]!.lemma)
  expect(a!.identity).not.toBe(payload.entries[3]!.identity)
  const hostile = '<script>throw 1</script> "ß"\n' + 'e\u0301'.repeat(6000)
  a!.senses.push({ definitions: [hostile, 'Case'], translations: [{ word: 'árbol', sense: null, tags: ['A', 'B'] }], tags: ['tag'] })
  a!.identity = await lexicalIdentity('de', { ...a!, word: a!.lemma })
  b!.translations = [{ word: 'Tree', tags: [], sense: 'botany' }]
  b!.analyses = ['plural']
  const expected = structuredClone(payload)
  payload.entries.reverse()
  payload.reviews.reverse()
  const source = structuredClone(payload)
  const data = await createBackup(payload, createdAt)
  expect(payload).toEqual(source)
  expect(data).toEqual(await createBackup(expected, createdAt))
  expect(data.payload.reviews.slice(0, 4).map(r => r.memory?.state)).toEqual([undefined, State.Learning, State.Review, State.Relearning])
  const pretty = JSON.stringify(data, (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).reverse()) : value, 4)
  expect((await validateBackup(JSON.parse(pretty))).payload).toStrictEqual(expected)
  expect(JSON.parse(canonicalJSON(data))).toEqual(data)
  const pending = validateBackup(data)
  data.payload.entries[0]!.lemma = 'changed'
  expect((await pending).payload).toEqual(expected)
})

it('canonicalizes nested properties without normalizing strings, numeric keys or list order', () => {
  expect(canonicalJSON({ z: { b: 1e-7, a: -0 }, a: ['Ä', null, true] })).toBe('{"a":["Ä",null,true],"z":{"a":-0,"b":1e-7}}')
  expect(canonicalJSON({ 2: 'b', 10: 'a' })).toBe('{"10":"a","2":"b"}')
  expect(canonicalJSON(['e\u0301'])).not.toBe(canonicalJSON(['é']))
  expect(canonicalJSON(['a', 'b'])).not.toBe(canonicalJSON(['b', 'a']))
})

it('rejects invalid shapes, unsupported versions, scheduler drift, impossible dates and malformed digests', async () => {
  const data = await createBackup(await mixed(0), createdAt)
  const c = data.compatibility
  const rejects = async (value: unknown, code: string) => expect(validateBackup(value)).rejects.toMatchObject({ code })
  for (const bad of [null, 1, [], {}, { ...data, extra: 1 }, { ...data, format: 'backup' }]) await rejects(bad, 'format')
  for (const formatVersion of [0, 2, '1', null]) await rejects({ ...data, formatVersion }, 'version')
  for (const date of [0, null, '2024-01-01', '2025-02-29T12:00:00.000Z', createdAt.replace('Z', '+00:00')]) {
    await rejects({ ...data, createdAt: date }, 'metadata')
  }
  for (const compatibility of [null, {}, { ...c, extra: true }]) await rejects({ ...data, compatibility }, 'metadata')
  for (const key of ['databaseVersion', 'vocabularySchemaVersion', 'reviewSchemaVersion']) {
    await rejects({ ...data, compatibility: { ...c, [key]: 42 } }, 'schema')
  }
  for (const key of Object.keys(c.scheduler)) {
    await rejects({ ...data, compatibility: { ...c, scheduler: { ...c.scheduler, [key]: 'other' } } }, 'scheduler')
  }
  for (const payload of [null, { entries: [] }, { entries: {}, reviews: [] }]) await rejects({ ...data, payload }, 'payload')
  for (const digest of ['', '0'.repeat(63), 'F'.repeat(64), '0'.repeat(65), ['a'.repeat(64)]]) {
    await rejects({ ...data, integrity: { algorithm: 'SHA-256', digest } }, 'integrity')
  }
  await rejects({ ...data, integrity: { ...data.integrity, algorithm: 'SHA-1' } }, 'integrity')
})

it('detects changed records, timestamps, nested order and digest without repairing the input', async () => {
  const data = await createBackup(await mixed(4), createdAt)
  const changes = [
    (d: BackupV1) => d.createdAt = '2026-01-01T00:00:00.000Z',
    (d: BackupV1) => d.payload.entries[0]!.encountered += 's',
    (d: BackupV1) => d.payload.reviews[1]!.at++,
    (d: BackupV1) => d.payload.entries.reverse(),
    (d: BackupV1) => d.integrity.digest = '0'.repeat(64),
  ]
  for (const change of changes) {
    const copy = structuredClone(data)
    change(copy)
    const before = structuredClone(copy)
    expect(await verifyIntegrity(copy)).toBe(false)
    await expect(validateBackup(copy)).rejects.toMatchObject({ code: 'mismatch' })
    expect(copy).toEqual(before)
  }
})

it('rejects corrupt snapshots even after an independent recomputation of the digest', async () => {
  const original = await createBackup(await mixed(1), createdAt)
  for (const patch of [{ id: 'invalid' }, { lemma: 'ähre' }, { pos: 'verb' }, { tags: ['different'] }, { identity: 'f'.repeat(64) },
    { language: 'fr' }, { encountered: 'x y' }, { updated: 1 }, { analyses: null }, { senses: [] }, { source: 'file:///test' },
    { attribution: '' }, { license: 1 }, { translations: [{ word: 'x', tags: [], sense: 1 }] }, { unexpected: 1 }]) {
    const data = structuredClone(original)
    Object.assign(data.payload.entries[0]!, patch)
    expect(await verifyIntegrity(resign(data))).toBe(true)
    await expect(validateBackup(data)).rejects.toMatchObject({ code: 'entry', index: 0 })
  }
  const row = original.payload.entries[0]!
  Reflect.deleteProperty(row, 'analyses')
  await expect(validateBackup(resign(original))).rejects.toMatchObject({ code: 'entry' })
})

it('rejects inconsistent reviews and closed-schema violations without generating previews', async () => {
  const data = await createBackup(await mixed(4), createdAt)
  const r = data.payload.reviews[2]!
  for (const patch of [{ revision: -1 }, { revision: 10 }, { at: -1 }, { at: now }, { bucket: 0 }, { memory: null }, { extra: 1 },
    ...[{ state: 99 }, { stability: 0 }, { difficulty: 11 }, { reps: 0 }, { lapses: 2 }, { scheduled_days: 36501 },
      { elapsed_days: -1 }, { learning_steps: 1 }, { last_review: -1 }, { extra: 1 }].map(fields => ({ memory: { ...r.memory, ...fields } }))]) {
    const copy = structuredClone(data)
    Object.assign(copy.payload.reviews[2]!, patch)
    await expect(validateBackup(resign(copy))).rejects.toMatchObject({ code: 'review', index: 2 })
  }
  for (const rows of [data.payload.entries, data.payload.reviews]) {
    Reflect.set(rows[0]!, 'schema', 2)
    await expect(validateBackup(resign(data))).rejects.toMatchObject({ code: 'schema' })
    rows[0]!.schema = 1
  }
  data.payload.reviews[0]!.scheduler = 'other'
  await expect(validateBackup(resign(data))).rejects.toMatchObject({ code: 'scheduler' })
})

it('preserves the last valid TD-01 state and enforces the stored 36500-day boundary independently', async () => {
  const { entry, review } = await pair(0)
  let state = review
  for (let i = 0; i < 6; i++) state = preview(state, i === 0 ? now : state.at)[3]!.next
  expect(state.memory!.scheduled_days).toBe(23933)
  expect(() => preview(state, state.at)).toThrow(/Invalid review state/)
  const data = await createBackup({ entries: [entry], reviews: [state] }, createdAt)
  expect((await validateBackup(data)).payload.reviews).toEqual([state])
  state.memory!.scheduled_days = 36500
  state.at = state.memory!.last_review + 36500 * 86400000
  expect((await createBackup({ entries: [entry], reviews: [state] }, createdAt)).payload.reviews).toEqual([state])
  state.memory!.scheduled_days++
  await expect(createBackup({ entries: [entry], reviews: [state] }, createdAt)).rejects.toMatchObject({ code: 'review' })
})

it('rejects duplicate keys and broken pairs without repairing or removing rows', async () => {
  const data = await createBackup(await mixed(2), createdAt)
  const cases: [string, (p: BackupV1['payload']) => void][] = [
    ['duplicate-entry', p => p.entries.push(p.entries[0]!)],
    ['duplicate-review', p => p.reviews.push(p.reviews[0]!)],
    ['duplicate-identity', p => p.entries.push({ ...p.entries[0]!, id: 'b0000000-0000-4000-8000-000000000000' })],
    ['missing-review', p => p.reviews.pop()],
    ['orphan', p => p.entries.pop()],
    ['association', p => p.reviews[0]!.language = 'en'],
    ['association', p => p.reviews[0]!.at++],
  ]
  for (const [code, change] of cases) {
    const copy = structuredClone(data)
    change(copy.payload)
    const before = structuredClone(resign(copy))
    await expect(validateBackup(copy)).rejects.toMatchObject({ code })
    expect(copy).toEqual(before)
  }
})

it('rejects unsupported values, accessors, sparse arrays, prototypes and cycles without invoking supplied code', async () => {
  const call = vi.fn()
  const cycle: unknown[] = []
  cycle.push(cycle)
  const cases = [undefined, NaN, Infinity, -Infinity, 1n, call, Symbol(), cycle, new Date(), new Date(NaN), new Set(),
    Array(2), Object.assign([1], { other: true }), { [Symbol()]: 1 }, { toJSON: call },
    Object.defineProperty({}, 'field', { enumerable: true, get: call }), Object.create({ inherited: true }),
    JSON.parse('{"__proto__":{"polluted":true}}'), { constructor: {} }, { prototype: {} }]
  for (const value of cases) await expect(validateBackup({ value })).rejects.toMatchObject({ code: 'value' })
  expect(call).not.toHaveBeenCalled()
  expect(Object.hasOwn(Object.prototype, 'polluted')).toBe(false)
  const payload = await mixed(2)
  payload.reviews[1]!.memory!.stability = NaN
  await expect(createBackup(payload, createdAt)).rejects.toMatchObject({ code: 'value' })
})

it('counts canonical UTF-8 including quotation marks and prevents increasing the size ceiling', () => {
  const text = 'Ä中🍎'
  const bytes = new TextEncoder().encode(JSON.stringify(text)).length
  expect(canonicalJSON(text, bytes)).toBe(JSON.stringify(text))
  expect(() => canonicalJSON(text, bytes - 1)).toThrow('Backup: limit')
  expect(() => canonicalJSON('', backupLimits.bytes + 1)).toThrow('Backup: limit')
})

it('bounds recursion, collection sizes and string processing with one content-free failure', async () => {
  let nested: unknown = 'private marker'
  for (let i = 0; i <= backupLimits.depth; i++) nested = [nested]
  for (const value of [nested, Array(backupLimits.records + 1), 'x'.repeat(backupLimits.string + 1),
    Object.fromEntries(Array.from({ length: backupLimits.keys + 1 }, (_, i) => [i, true]))]) {
    await expect(validateBackup(value)).rejects.toMatchObject({ code: 'limit', message: 'Backup: limit' })
  }
  const payload = await mixed(1)
  payload.entries[0]!.analyses = ['x'.repeat(140000)]
  await expect(createBackup(payload, createdAt)).rejects.toMatchObject({ code: 'entry', index: 0 })
})

it('separates unavailable cryptography from corrupt data for both hashing operations', async () => {
  const data = await createBackup(await mixed(1), createdAt)
  vi.stubGlobal('crypto', undefined)
  await expect(validateBackup(data)).rejects.toMatchObject({ code: 'crypto-unavailable' })
  await expect(createBackup(data.payload, createdAt)).rejects.toMatchObject({ code: 'crypto-unavailable', index: 0 })
})

it('keeps exact spelling and complete row limits through a rehashed v1 envelope', async () => {
  const data = await createBackup(await mixed(1), createdAt)
  const row = data.payload.entries[0]!
  row.encountered = 'x'.repeat(128)
  expect((await validateBackup(resign(data))).payload.entries[0]).toEqual(row)
  row.encountered += 'x'
  await expect(validateBackup(resign(data))).rejects.toMatchObject({ code: 'entry' })
  row.encountered = 'x'
  row.analyses = ['']
  row.analyses[0] = 'a'.repeat(140000 - JSON.stringify(row).length)
  expect(JSON.stringify(row).length).toBe(140000)
  expect((await validateBackup(resign(data))).payload.entries[0]).toEqual(row)
  row.analyses[0] += 'a'
  await expect(validateBackup(resign(data))).rejects.toMatchObject({ code: 'entry' })
})
