import { validateSaved, type SavedEntry } from './vocabulary'
import { newReview } from './reviewState'

function openVocabulary() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('personal-vocabulary', 2)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(Error('Close other extension pages and retry.'))
    }
    request.onupgradeneeded = event => {
      const tx = request.transaction!
      if (blocked) return tx.abort()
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

// Short connections work across worker restarts. Only report success on commit.
export async function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore, reviews: IDBObjectStore) => Promise<T>) {
  const db = await openVocabulary()
  try {
    const tx = db.transaction(['entries', 'reviews'], mode)
    const committed = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? Error('Vocabulary operation interrupted'))
    })
    const operation = action(tx.objectStore('entries'), tx.objectStore('reviews')).catch(error => {
      try { tx.abort() } catch { /* Already aborted by IndexedDB. */ }
      throw error
    })
    const [value] = await Promise.all([operation, committed])
    return value
  } finally {
    db.close()
  }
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

export function saveEntry(entry: SavedEntry) {
  return transaction('readwrite', async (store, reviews) => {
    validateSaved(entry)
    const existing = await read(store.index('identity').get(entry.identity))
    if (existing !== undefined) return validateSaved(existing)
    await read(store.add(entry))
    await read(reviews.add(newReview(entry)))
    return entry
  })
}

export function removeSaved(id: string) {
  return transaction('readwrite', async (store, reviews) => {
    const row = await read(store.get(id))
    if (row !== undefined) {
      validateSaved(row)
      await read(store.delete(id))
      await read(reviews.delete(id))
    }
  })
}
