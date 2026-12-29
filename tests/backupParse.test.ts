// @vitest-environment node
import { expect, it } from 'vitest'
import { parseBackup as parse } from '../src/services/backupParse'
import { BackupError, backupLimits as limits, canonicalJSON } from '../src/services/backupJSON'

function reject(input: string, code: string) {
  expect(() => parse(input)).toThrow(expect.objectContaining({ code }))
}

it('matches native JSON on 512 seeded documents and rejects their trailing and truncated variants', () => {
  let seed = 193
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  function generate(depth: number): unknown {
    const value = ['a\t\n"\\/\u0000', 'é😀\ud800', false, true, null, random(), random() * 1e-20][Math.floor(random() * 7)]
    if (!depth || random() < .25) return value
    const a = generate(depth - 1)
    const b = generate(depth - 1)
    return random() < .5 ? [a, b] : { a, b }
  }
  for (let i = 0; i < 512; i++) {
    const input = JSON.stringify([generate(4)], null, i % 3)
    expect(parse(input)).toEqual(JSON.parse(input))
    for (const bad of [input + 'x', input.slice(0, -1)]) {
      expect(() => JSON.parse(bad)).toThrow()
      reject(bad, 'syntax')
    }
  }
})

it('uses only JSON whitespace, separators, escapes, literals and number syntax', () => {
  const input = ' \t\r\n[ -0.0e+3, 1E-2, true,false,null,"\\/\\b\\f\\r\\n\\t\\u0041" ] '
  expect(parse(input)).toEqual(JSON.parse(input))
  for (const bad of ['', ' ', '[1 2]', '[,]', '[0,]', '{"a":0,}', '{"a" 1}', '{a:1}', '{"a":0 "b":1}',
    '/*a*/0', '0//x', '0 1', '\u00a00', '0\u2028', '"\\q"', '"\\u000x"', '"\\u0"', '"\n"', '"abc', '"\\',
    '00', '-', '-01', '+1', '.1', '1.', '1e', '1e-', 'NaN', 'Infinity', '0x10', 'TRUE', 'undefined']) reject(bad, 'syntax')
})

it('compares decoded own keys locally and leaves prototypes inert', () => {
  for (const key of ['a', '\\u0061']) {
    for (const prefix of ['', '{"metadata":', '{"payload":{"entries":[{"senses":[', '{"unknown":']) {
      reject(prefix + '{"a":1,"' + key + '":1}', 'duplicate-member')
    }
  }
  expect(parse('[{"a":0},{"a":1,"é":2,"e\\u0301":3}]')).toEqual([{ a: 0 }, { a: 1, é: 2, 'e\u0301': 3 }])
  const obj = parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{}}}') as object
  expect(Object.getPrototypeOf(obj)).toBeNull()
  expect(Object.hasOwn(obj, '__proto__')).toBe(true)
  expect('polluted' in obj || 'polluted' in {}).toBe(false)
  expect(() => canonicalJSON(obj)).toThrow(BackupError)
})

it('preserves signed zero, safe integers, fractions and representable subnormals', () => {
  for (const input of ['-0', '-0.00e-100000', '-0E999999']) expect(Object.is(parse(input), -0)).toBe(true)
  for (const input of ['9007199254740991', '-9007199254740991', '90071992547409910e-1', '1.2500e2',
    '1.234567891234567891', '5e-324', '0.01e+2', '1000e-3', '1e' + '0'.repeat(1000) + '1']) {
    expect(parse(input)).toBe(JSON.parse(input))
  }
  for (const input of ['9007199254740992', '9007199254740993', '-9007199254740993', '9.007199254740993e15',
    '9007199254740991.1', '1.00000000000000001', '1e-324', '-1e-9999999', '1e309', '1e99999999']) reject(input, 'numeric')
  expect(parse('0.' + '1'.repeat(limits.string - 2))).toBeCloseTo(1 / 9)
  for (const prefix of ['0.', '1e']) reject(prefix + '0'.repeat(limits.string), 'limit')
})

it('charges decoded keys, strings, object members and root-zero depth before descending', () => {
  const s = '😀'.repeat(limits.string / 2)
  const escaped = '\\u0000'.repeat(limits.string)
  expect(parse('"' + s + '"')).toBe(s)
  expect(Object.keys(parse('{"' + escaped + '":1}') as object)[0]).toHaveLength(limits.string)
  reject('"' + s + 'x', 'limit')
  reject('{"' + escaped + 'x', 'limit')
  const fields = Array.from({ length: limits.keys }, (_, i) => '"' + i + '":0').join(',')
  expect(Object.keys(parse('{' + fields + '}') as object)).toHaveLength(32)
  reject('{' + fields + ',', 'limit')
  expect(parse('['.repeat(10) + '0' + ']'.repeat(10))).toBeDefined()
  reject('['.repeat(100000), 'limit')
})

it('bounds each array including both record collections before reading an extra element', () => {
  const items = '0,'.repeat(limits.records - 1) + '0'
  expect(parse('[' + items + ']')).toHaveLength(limits.records)
  for (const prefix of ['', '{"payload":{"entries":', '{"payload":{"reviews":']) reject(prefix + '[' + items + ',', 'limit')
})

it('counts containers and values but excludes keys at the real node ceiling', () => {
  // Root plus 61 full arrays and a final partial array.
  const partial = limits.nodes - 2 - 61 * (limits.records + 1)
  const prefix = '[' + ('[' + '0,'.repeat(limits.records - 1) + '0],').repeat(61) + '[' + '0,'.repeat(partial - 1) + '0'
  expect(parse(prefix + ']]')).toHaveLength(62)
  reject(prefix + ',', 'limit')
}, 30000)
