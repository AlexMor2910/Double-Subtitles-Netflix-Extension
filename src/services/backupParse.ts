import { BackupError, backupLimits as limits } from './backupJSON'

function syntax(): never { throw new BackupError('syntax') }
function limit(): never { throw new BackupError('limit') }

// Internal to inspection. Input has already passed the raw UTF-8 byte ceiling.
export function parseBackup(text: string): unknown {
  let pos = 0
  let nodes = 0
  const path: (string | number)[] = []

  function space() {
    while (' \t\r\n'.includes(text[pos] ?? '!')) pos++
  }
  function take(c: string) {
    if (text[pos] !== c) return false
    pos++
    return true
  }
  function string(): string {
    const start = pos
    if (!take('"')) syntax()
    let units = 0
    let escaped = false
    while (pos < text.length) {
      if (take('"')) {
        if (!escaped) return text.slice(start + 1, pos - 1)
        // Only an individual bounded string literal reaches the native decoder.
        try { return JSON.parse(text.slice(start, pos)) }
        catch { syntax() }
      }
      if (++units > limits.string) limit()
      if (text.charCodeAt(pos) < 32) syntax()
      if (take('\\')) {
        escaped = true
        if (take('u')) {
          for (let i = 0; i < 4; i++) {
            if (!/[0-9a-fA-F]/.test(text[pos++] ?? '')) syntax()
          }
        } else if (!'"\\/bfnrt'.includes(text[pos++] ?? '!')) syntax()
      } else pos++
    }
    return syntax()
  }

  function digit() {
    const c = text.charCodeAt(pos)
    return c >= 48 && c <= 57
  }
  function number() {
    const start = pos
    take('-')
    let trailingZeros = 0
    let nonzero = false
    function digits() {
      if (!digit()) syntax()
      do {
        if (pos - start >= limits.string) limit()
        if (text[pos++] === '0') trailingZeros++
        else {
          trailingZeros = 0
          nonzero = true
        }
      } while (digit())
    }
    if (!take('0')) digits()
    let fraction = 0
    if (take('.')) {
      const point = pos
      digits()
      fraction = pos - point
    }
    let exponent = 0
    if (take('e') || take('E')) {
      const negative = take('-')
      if (!negative) take('+')
      if (!digit()) syntax()
      // Larger exponents cannot be cancelled by any admitted mantissa.
      do {
        if (pos - start >= limits.string) limit()
        exponent = Math.min(limits.string + 1, exponent * 10 + text.charCodeAt(pos++) - 48)
      } while (digit())
      if (negative) exponent = -exponent
    }
    if (pos - start > limits.string) limit()
    const token = text.slice(start, pos)
    const value = Number(token)
    if (!Number.isFinite(value) || (nonzero && value === 0)) throw new BackupError('numeric')
    if (Number.isInteger(value)) {
      // An exact decimal fraction must not become an integer by rounding.
      if (nonzero && trailingZeros + exponent < fraction) throw new BackupError('numeric')
      if (!Number.isSafeInteger(value)) {
        // Stability is binary64 with no integer ceiling. Preserve its exact exporter spelling.
        const stability = path.length === 5 && path[0] === 'payload' && path[1] === 'reviews'
          && typeof path[2] === 'number' && path[3] === 'memory' && path[4] === 'stability'
        if (!stability || token !== String(value)) throw new BackupError('numeric')
      }
    }
    return value
  }

  function visit(): unknown {
    if (path.length > limits.depth || ++nodes > limits.nodes) limit()
    space()
    if (text[pos] === '"') return string()
    if (take('{')) {
      const object: Record<string, unknown> = Object.create(null)
      space()
      if (take('}')) return object
      let count = 0
      do {
        if (++count > limits.keys) limit()
        space()
        const key = string()
        if (Object.hasOwn(object, key)) throw new BackupError('duplicate-member')
        space()
        if (!take(':')) syntax()
        path.push(key)
        object[key] = visit()
        path.pop()
        space()
      } while (take(','))
      if (!take('}')) syntax()
      return object
    }
    if (take('[')) {
      const array: unknown[] = []
      space()
      if (take(']')) return array
      do {
        if (array.length >= limits.records) limit()
        path.push(array.length)
        array.push(visit())
        path.pop()
        space()
      } while (take(','))
      if (!take(']')) syntax()
      return array
    }
    if (text.startsWith('null', pos)) { pos += 4; return null }
    if (text.startsWith('true', pos)) { pos += 4; return true }
    if (text.startsWith('false', pos)) { pos += 5; return false }
    return number()
  }

  const result = visit()
  space()
  if (pos !== text.length) syntax()
  return result
}
