import type { DictionaryResult } from './wordLookup'
import { lexicalIdentity, snapshot, usable } from './vocabulary'
import { findSaved, saveEntry } from './vocabularyStore'

export async function handleVocabulary(result: DictionaryResult, recordId: string, version: string, word: string, save: boolean) {
  if (result.status !== 'found' || result.pack?.version !== version) throw Error('Select the word again')
  const entry = result.candidates.find(c => c.recordId === recordId)
  if (!entry?.pos || !usable(entry)) throw Error('Missing definition')
  const { language } = result.pack
  if (!save) return { saved: !!await findSaved(await lexicalIdentity(language, entry)) }
  await saveEntry(await snapshot(language, version, word, entry))
  return { saved: true }
}
