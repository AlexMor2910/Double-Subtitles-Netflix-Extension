import { browser } from 'wxt/browser'
import { usable, validVocabularyId } from './vocabulary'
import { segmentWords, sourceLocale } from './wordSegments'
import type { DictionaryResult, WordDictionary } from './wordLookup'

interface LookupMessage {
  type: 'dictionary.lookup'
  language: string
  word: string
  possibleInitial?: true
}

export function overlaySender(sender: { id?: string, tab?: unknown, frameId?: number, url?: string }, id: string, live: boolean) {
  if (!sender.tab || sender.frameId !== 0 || sender.id !== id || !sender.url) return false
  const valid = live ? /^https:\/\/www\.netflix\.com\/watch\/[1-9]\d*\/?(?:[?#].*)?$/
    : /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/(overlay-test|netflix-test)\.html(?:[?#].*)?$/
  return valid.test(sender.url)
}

export function allowed(message: unknown, sender: Parameters<typeof overlaySender>[0], id: string, live: boolean): message is LookupMessage {
  if (!overlaySender(sender, id, live) || !message || typeof message !== 'object') return false
  const m = message as LookupMessage
  return !Array.isArray(m) && ['type', 'language', 'word'].every(key => Object.hasOwn(m, key)) && Object.keys(m).length === (m.possibleInitial === true ? 4 : 3)
    && (!('possibleInitial' in m) || Object.hasOwn(m, 'possibleInitial') && m.possibleInitial === true) && m.type === 'dictionary.lookup' && typeof m.language === 'string'
    && sourceLocale(m.language) === m.language && typeof m.word === 'string' && m.word.length <= 128
    && !/[\s\p{Cc}]/u.test(m.word) && segmentWords(m.word, m.language).some(s => s.isWordLike && s.text === m.word)
}

interface VocabularyMessage {
  type: 'vocabulary.status' | 'vocabulary.save'
  ticket?: string
  query: LookupMessage
  recordId: string
  version: string
}

export function allowedVocabulary(message: unknown, sender: Parameters<typeof allowed>[1], id: string, live: boolean): message is VocabularyMessage {
  const m = message as VocabularyMessage
  return !!m && typeof m === 'object' && !Array.isArray(m) && (m.type === 'vocabulary.save'
      ? Object.keys(m).length === 5 && Object.hasOwn(m, 'ticket') && validVocabularyId(m.ticket)
      : Object.keys(m).length === 4 && !('ticket' in m))
    && ['type', 'recordId', 'version', 'query'].every(key => Object.hasOwn(m, key))
    && (m.type === 'vocabulary.status' || m.type === 'vocabulary.save')
    && typeof m.recordId === 'string' && /^[a-f0-9]{64}$/.test(m.recordId)
    && typeof m.version === 'string' && /^[a-f0-9]{64}$/.test(m.version)
    && allowed(m.query, sender, id, live)
}

export const installedDictionary: WordDictionary = {
  attribution: 'English Wiktionary contributors via Kaikki/Wiktextract · CC BY-SA 4.0 · Manage packs in Extension options',
  supports: language => sourceLocale(language) === language,
  async lookup({ sourceLanguage, word, possibleInitial }, signal) {
    signal.throwIfAborted()
    const message: LookupMessage = { type: 'dictionary.lookup', language: sourceLanguage, word, ...(possibleInitial && { possibleInitial }) }
    try {
      const result: DictionaryResult = await browser.runtime.sendMessage(message)
      if (signal.aborted) return { status: 'cancelled' }
      if (result?.status === 'found' && result.pack) {
        const { version } = result.pack
        for (const entry of result.candidates) {
          const recordId = entry.recordId
          if (!recordId || !entry.pos || !usable(entry)) continue
          let ticket: string | undefined
          entry.vocabulary = async action => {
            if (action === 'save' && !ticket) throw Error('Check vocabulary first')
            const request: VocabularyMessage = { type: action === 'save' ? 'vocabulary.save' : 'vocabulary.status', query: message, recordId, version }
            if (action === 'save') request.ticket = ticket
            const reply = await browser.runtime.sendMessage(request)
            if (typeof reply?.saved !== 'boolean') throw Error('Vocabulary unavailable')
            if (action === 'status') {
              if (!validVocabularyId(reply.ticket)) throw Error('Vocabulary unavailable')
              ticket = reply.ticket
            }
            return reply.saved
          }
        }
      }
      return result ?? { status: 'unavailable' }
    } catch {
      return { status: signal.aborted ? 'cancelled' : 'unavailable' }
    }
  },
}
