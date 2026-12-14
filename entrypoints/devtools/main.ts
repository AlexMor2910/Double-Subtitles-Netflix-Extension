import { browser } from 'wxt/browser'
import { observeCompletedSubtitles, type CompletedRequest, type ObservationContext } from '../../src/services/SubtitleObservation'

const tabId = browser.devtools.inspectedWindow.tabId
// Use the Chromium callback signature to support releases before promise-based DevTools APIs.
const network = browser.devtools.network.onRequestFinished as unknown as {
  addListener(listener: (request: CompletedRequest) => void): void
  removeListener(listener: (request: CompletedRequest) => void): void
}
const stop = observeCompletedSubtitles(
  network,
  (): Promise<ObservationContext | undefined> => browser.tabs.sendMessage(tabId, { type: 'subtitle-observation-context' }, { frameId: 0 }),
  message => browser.tabs.sendMessage(tabId, message, { frameId: 0 }),
)
window.addEventListener('pagehide', stop, { once: true })
