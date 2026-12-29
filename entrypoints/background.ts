import { defineBackground } from 'wxt/utils/define-background'
import { browser } from 'wxt/browser'
import { lookup } from '../src/services/dictionaryStore'
import { allowed, allowedVocabulary, overlaySender } from '../src/services/installedDictionary'
import { openSection } from '../src/services/optionsAccess'
import { handleVocabulary, vocabularyAction } from '../src/services/vocabularyRequest'

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender, respond) => {
    if (message?.type === 'options.open') {
      if (typeof message !== 'object' || Array.isArray(message) || !Object.hasOwn(message, 'type') ||
          Object.keys(message).length !== 1 || !overlaySender(sender, browser.runtime.id, import.meta.env.NETFLIX_EXPERIMENT === true)) return
      void openSection('dictionaries').then(() => respond({ opened: true }), () => respond({ opened: false }))
      return true
    }
    if (allowedVocabulary(message, sender, browser.runtime.id, import.meta.env.NETFLIX_EXPERIMENT === true)) {
      const { query, recordId, version, type } = message
      const key = JSON.stringify([recordId, version, query.language, query.word, query.possibleInitial, sender.tab?.id])
      void vocabularyAction(key, message.ticket, async intent => {
        const result = await lookup(query.language, query.word, query.possibleInitial)
        return handleVocabulary(result, recordId, version, query.word, type === 'vocabulary.save', intent)
      })
        .then(respond, () => respond({ status: 'failed' }))
      return true
    }
    if (!allowed(message, sender, browser.runtime.id, import.meta.env.NETFLIX_EXPERIMENT === true)) return
    void lookup(message.language, message.word, message.possibleInitial).then(respond, () => respond({ status: 'failed' }))
    return true
  })
})
