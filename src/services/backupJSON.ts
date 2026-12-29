export const backupLimits = Object.freeze({
  bytes: 64 * 1024 * 1024, records: 65536, depth: 10, nodes: 4000000, string: 140000, keys: 32,
})

export type BackupCode = 'format' | 'version' | 'metadata' | 'schema' | 'scheduler' | 'payload'
  | 'entry' | 'review' | 'duplicate-entry' | 'duplicate-review' | 'duplicate-identity'
  | 'orphan' | 'missing-review' | 'association' | 'integrity' | 'mismatch'
  | 'value' | 'limit' | 'crypto-unavailable'
  | 'empty' | 'size' | 'read' | 'encoding' | 'syntax' | 'duplicate-member' | 'numeric'

export class BackupError extends Error {
  constructor(readonly code: BackupCode, readonly index?: number) {
    super('Backup: ' + code)
  }
}

function property(object: object, key: string) {
  const d = Object.getOwnPropertyDescriptor(object, key)
  if (!d?.enumerable || !Object.hasOwn(d, 'value')) throw new BackupError('value')
  return d.value as unknown
}

// Only data descriptors. Never dispatch to a supplied iterator, getter or toJSON.
export function canonicalJSON(input: unknown, byteLimit: number = backupLimits.bytes): string {
  if (!Number.isSafeInteger(byteLimit) || byteLimit < 0 || byteLimit > backupLimits.bytes) throw new BackupError('limit')
  const active = new Set<object>()
  let nodes = 0
  let remaining = byteLimit
  function charge(length: number) {
    remaining -= length
    if (remaining < 0) throw new BackupError('limit')
  }
  function quote(s: string) {
    if (s.length > backupLimits.string) throw new BackupError('limit')
    const token = JSON.stringify(s)
    charge(token.length)
    return token
  }
  function visit(value: unknown, depth: number): string {
    if (depth > backupLimits.depth || ++nodes > backupLimits.nodes) throw new BackupError('limit')
    if (typeof value === 'string') return quote(value)
    if (value === null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
      const token = Object.is(value, -0) ? '-0' : JSON.stringify(value)
      charge(token.length)
      return token
    }
    if (typeof value !== 'object' || active.has(value)) throw new BackupError('value')
    active.add(value)
    const array = Array.isArray(value)
    const proto = Object.getPrototypeOf(value)
    if (array ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) throw new BackupError('value')
    if (array && value.length > backupLimits.records) throw new BackupError('limit')
    const keys = Reflect.ownKeys(value)
    if (!array && keys.length > backupLimits.keys) throw new BackupError('limit')
    if (keys.some(k => typeof k !== 'string')) throw new BackupError('value')
    const parts: string[] = []
    if (array) {
      if (keys.length !== value.length + 1) throw new BackupError('value')
      for (let i = 0; i < value.length; i++) parts.push(visit(property(value, String(i)), depth + 1))
    } else {
      for (const key of (keys as string[]).sort()) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw new BackupError('value')
        parts.push(quote(key) + ':' + visit(property(value, key), depth + 1))
      }
      charge(parts.length)
    }
    charge(2 + Math.max(0, parts.length - 1))
    active.delete(value)
    return array ? '[' + parts.join(',') + ']' : '{' + parts.join(',') + '}'
  }
  const json = visit(input, 0)
  // UTF-8 takes at most three bytes per UTF-16 unit.
  if (json.length * 3 > byteLimit && new TextEncoder().encode(json).length > byteLimit) throw new BackupError('limit')
  return json
}

export async function sha256(text: string) {
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
  } catch {
    throw new BackupError('crypto-unavailable')
  }
}
