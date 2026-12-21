import { defineBackground } from 'wxt/utils/define-background'
import { browser } from 'wxt/browser'
import { lookup } from '../src/services/dictionaryStore'
import { allowed, allowedVocabulary } from '../src/services/installedDictionary'
import { handleVocabulary } from '../src/services/vocabularyRequest'

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender, respond) => {
    if (allowedVocabulary(message, sender, browser.runtime.id, import.meta.env.NETFLIX_EXPERIMENT === true)) {
      const { query, recordId, version, type } = message
      void lookup(query.language, query.word, query.possibleInitial)
        .then(result => handleVocabulary(result, recordId, version, query.word, type === 'vocabulary.save'))
        .then(respond, () => respond({ status: 'failed' }))
      return true
    }
    if (!allowed(message, sender, browser.runtime.id, import.meta.env.NETFLIX_EXPERIMENT === true)) return
    void lookup(message.language, message.word, message.possibleInitial).then(respond, () => respond({ status: 'failed' }))
    return true
  })
})
