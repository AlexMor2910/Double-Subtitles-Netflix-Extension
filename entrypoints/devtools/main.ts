import { browser } from 'wxt/browser'
import { observeCompletedSubtitles, rejectionCounts, type CompletedRequest, type ObservationContext, type ObservationDiagnostic, type RegisterObservedSubtitle } from '../../src/services/SubtitleObservation'
import { identifyLocalSubtitle } from '../../src/services/LocalSubtitleObservation'
import { identifyNetflixSubtitle } from '../../src/services/NetflixSubtitleObservation'
import { startObserverBridge, type ObserverPulse } from '../../src/services/ObserverDiagnostics'

const tabId = browser.devtools.inspectedWindow.tabId
const live = import.meta.env.NETFLIX_EXPERIMENT
const send = <T>(message: ObserverPulse | RegisterObservedSubtitle | { type: 'subtitle-observation-context' }): Promise<T> =>
  browser.tabs.sendMessage(tabId, message, { frameId: 0 })

function subscribe(epoch: string | undefined, report: (event: ObservationDiagnostic) => void) {
  const network = browser.devtools.network.onRequestFinished as unknown as {
    addListener(listener: (request: CompletedRequest) => void): void
    removeListener(listener: (request: CompletedRequest) => void): void
  }
  async function context() {
    const current = await send<ObservationContext | undefined>({ type: 'subtitle-observation-context' })
    return epoch && current?.epoch !== epoch ? undefined : current
  }
  return observeCompletedSubtitles(network, live ? identifyNetflixSubtitle : identifyLocalSubtitle, context,
    message => send<boolean>(message), report, browser.devtools.network.onNavigated)
}

console.debug('[Bilingual subtitles] DevTools initialized')
const stop = live ? startObserverBridge(message => send(message), subscribe) : subscribe(undefined, event => {
  if (event !== 'request completed' && event !== 'policy checked' && !(event in rejectionCounts)) console.debug('[Bilingual subtitles]', event)
})
window.addEventListener('pagehide', stop, { once: true })
