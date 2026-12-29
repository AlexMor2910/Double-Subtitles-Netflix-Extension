import { validVocabularyId, validateSaved, type SavedEntry } from './vocabulary'
import { newReview } from './reviewState'

export const physicalVersion = 3
export interface Coordination { instance: string, generation: number, change: number }
export type Intent = Readonly<Pick<Coordination, 'instance' | 'generation'>>
export interface Context { meta: Coordination, store: IDBObjectStore, intent: Intent }
const issued = new WeakSet<Intent>()

export class StaleIntent extends Error {
  constructor() { super('Learning data changed. Reload and select again.') }
}

export function requireIntent(token: Intent, meta: Coordination) {
  if (!issued.has(token) || token.instance !== meta.instance || token.generation !== meta.generation) throw new StaleIntent()
}

export function advance(meta: Coordination, recovery = false): Coordination {
  if (meta.change >= Number.MAX_SAFE_INTEGER || meta.generation >= Number.MAX_SAFE_INTEGER) throw Error('Learning storage counter exhausted.')
  return { instance: meta.instance, change: meta.change + 1, generation: meta.generation + Number(recovery) }
}

async function context(store: IDBObjectStore): Promise<Context> {
  const meta: Coordination = await read(store.get('state'))
  if (!meta || !validVocabularyId(meta.instance) || Object.keys(meta).length !== 3
    || !Number.isSafeInteger(meta.generation) || meta.generation < 0 || !Number.isSafeInteger(meta.change)
    || meta.change < meta.generation || await read(store.count()) !== 1) throw Error('Invalid learning storage metadata.')
  const intent = Object.freeze({ instance: meta.instance, generation: meta.generation })
  issued.add(intent)
  return { meta: Object.freeze(meta), store, intent }
}

function openVocabulary() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('personal-vocabulary', physicalVersion)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(Error('Close other extension pages and retry.'))
    }
    request.onupgradeneeded = event => {
      const tx = request.transaction!
      if (blocked) return tx.abort()
      try {
        request.result.createObjectStore('recoveryMeta').add({ instance: crypto.randomUUID(), generation: 0, change: 0 }, 'state')
      } catch { return tx.abort() }
      if (event.oldVersion >= 2) return
      if (event.oldVersion === 0) {
        const entries = request.result.createObjectStore('entries', { keyPath: 'id' })
        entries.createIndex('identity', 'identity', { unique: true })
      }
      const reviews = request.result.createObjectStore('reviews', { keyPath: 'id' })
      reviews.createIndex('queue', ['bucket', 'at'])
      reviews.createIndex('language', ['language', 'bucket', 'at'])
      const cursor = tx.objectStore('entries').openCursor()
      cursor.onsuccess = () => {
        const row = cursor.result
        if (!row) return
        try {
          reviews.add(newReview(validateSaved(row.value)))
          row.continue()
        } catch {
          tx.abort()
        }
      }
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      if (blocked) request.result.close()
      else resolve(request.result)
    }
  })
}

export class UnknownCommit extends Error {}

// Wait for terminal evidence even if an operation fails before the abort event.
export async function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore, reviews: IDBObjectStore, context: Context) => Promise<T>) {
  const db = await openVocabulary()
  try {
    const tx = db.transaction(['entries', 'reviews', 'recoveryMeta'], mode)
    const terminal = new Promise<boolean>(resolve => {
      tx.oncomplete = () => resolve(true)
      tx.onabort = () => resolve(false)
    })
    let result: T
    try {
      const ctx = await context(tx.objectStore('recoveryMeta'))
      result = await action(tx.objectStore('entries'), tx.objectStore('reviews'), ctx)
    } catch (error) {
      try { tx.abort() } catch { /* Inspect the terminal event below. */ }
      if (await terminal && mode === 'readwrite') throw new UnknownCommit()
      if (error instanceof Error && error.name === 'AbortError' && tx.error) throw tx.error
      throw error
    }
    if (!await terminal) throw tx.error ?? new DOMException('Vocabulary operation interrupted', 'AbortError')
    return result
  } finally {
    db.close()
  }
}

export function captureIntent() {
  return transaction('readonly', async (_, __, ctx) => ctx.intent)
}

export function read<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function findSaved(identity: string) {
  return transaction('readonly', async store => {
    const row = await read(store.index('identity').get(identity))
    return row === undefined ? undefined : validateSaved(row)
  })
}

export function listSaved() {
  return transaction('readonly', async store => (await read(store.getAll())).map(validateSaved))
}

export function vocabularyView() {
  return transaction('readonly', async (store, _, ctx) => ({
    entries: (await read(store.getAll())).map(validateSaved), intent: ctx.intent,
  }))
}

export async function saveEntry(input: SavedEntry, intent: Intent) {
  const entry = validateSaved(structuredClone(input))
  return transaction('readwrite', async (store, reviews, ctx) => {
    requireIntent(intent, ctx.meta)
    const existing = await read(store.index('identity').get(entry.identity))
    if (existing !== undefined) return validateSaved(existing)
    const next = advance(ctx.meta)
    // Only recovery may insert a previously used ID. Ordinary callers supply a draft.
    entry.id = crypto.randomUUID()
    await read(store.add(entry))
    await read(reviews.add(newReview(entry)))
    await read(ctx.store.put(next, 'state'))
    return entry
  })
}

export function removeSaved(id: string, intent: Intent) {
  return transaction('readwrite', async (store, reviews, ctx) => {
    requireIntent(intent, ctx.meta)
    const row = await read(store.get(id))
    if (row !== undefined) {
      validateSaved(row)
      const next = advance(ctx.meta)
      await read(store.delete(id))
      await read(reviews.delete(id))
      await read(ctx.store.put(next, 'state'))
    }
  })
}
