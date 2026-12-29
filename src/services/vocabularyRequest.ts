import type { DictionaryResult } from './wordLookup'
import { lexicalIdentity, snapshot, usable } from './vocabulary'
import { captureIntent, findSaved, saveEntry, type Intent } from './vocabularyStore'

export async function handleVocabulary(result: DictionaryResult, recordId: string, version: string, word: string, save: boolean, intent: Intent | undefined) {
  if (result.status !== 'found' || result.pack?.version !== version) throw Error('Select the word again')
  const entry = result.candidates.find(c => c.recordId === recordId)
  if (!entry?.pos || !usable(entry)) throw Error('Missing definition')
  const { language } = result.pack
  if (!save) return { saved: !!await findSaved(await lexicalIdentity(language, entry)) }
  if (!intent) throw Error('Select the word again')
  await saveEntry(await snapshot(language, version, word, entry), intent)
  return { saved: true }
}

// Worker-private handles keep coordination data out of content scripts. Restart or
// eviction loses the handle, so the user must check the selection again.
const pending = new Map<string, { key: string, intent: Intent }>()

export async function vocabularyAction(key: string, ticket: string | undefined, action: (intent: Intent) => Promise<{ saved: boolean }>) {
  if (ticket !== undefined) {
    const saved = pending.get(ticket)
    if (!saved || saved.key !== key) throw Error('Select the word again')
    const result = await action(saved.intent)
    pending.delete(ticket)
    return result
  }
  const intent = await captureIntent()
  const result = await action(intent)
  const handle = crypto.randomUUID()
  if (pending.size >= 512) pending.delete(pending.keys().next().value!)
  pending.set(handle, { key, intent })
  return { ...result, ticket: handle }
}
