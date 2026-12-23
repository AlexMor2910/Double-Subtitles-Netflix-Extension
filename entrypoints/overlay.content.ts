import { createApp, reactive, shallowRef } from 'vue'
import { emptyCounts, panelState } from '../src/services/ObserverDiagnostics'
import { appearanceKey, type PreferenceStore } from '../src/services/appearance'
import { interactionKey } from '../src/services/interaction'
import { installedDictionary } from '../src/services/installedDictionary'
import { requestOptions } from '../src/services/optionsAccess'
import { browser } from 'wxt/browser'
import { defineContentScript } from 'wxt/utils/define-content-script'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import overlayStyles from '../src/components/subtitle-overlay.css?inline'
import type { HTMLVideoAdapter, VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { detectPlatform } from '../src/services/PlatformAdapter'
import { startPlayerOverlay } from '../src/services/PlayerOverlayLifecycle'
import { LocalCatalogSubtitleProvider } from '../src/services/LocalCatalogSubtitleProvider'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import { isSubtitleSimulator } from '../src/services/LocalSubtitleObservation'
import { createSubtitleRegistrationSession } from '../src/services/SubtitleRegistrationSession'

export default defineContentScript({
  matches: [
    'http://localhost/overlay-test.html', 'http://127.0.0.1/overlay-test.html',
    'http://localhost/netflix-test.html*', 'http://127.0.0.1/netflix-test.html*',
  ],
  main(ctx) {
    const url = new URL(document.URL)
    const live = import.meta.env.NETFLIX_EXPERIMENT === true
    if (live && (url.origin !== 'https://www.netflix.com' || !/^\/watch\/[1-9]\d*\/?$/.test(url.pathname))) return
    const platform = detectPlatform(url)
    if (!platform) return
    const platformId = platform.id
    const diagnostics = live ? reactive(panelState()) : undefined
    let timeout: number | undefined

    function report(event: string): void {
      if (diagnostics && event === 'track registered') diagnostics.registered++
      if (diagnostics && event === 'TTML parse failed') diagnostics.parseFailures++
      console.debug('[Bilingual subtitles]', platformId, event)
    }

    const stop = startPlayerOverlay(document, platform, () => {
      const provider = live ? new RegisteredSubtitleProvider(undefined, report) : isSubtitleSimulator(url)
        ? new RegisteredSubtitleProvider(new LocalCatalogSubtitleProvider(async (asset, signal) => {
          const assetUrl = new URL(`subtitle-catalog/${asset}`, browser.runtime.getURL('/'))
          const response = await fetch(assetUrl, { signal })
          if (!response.ok) throw new Error('Catalog asset is unavailable.')
          return response.text()
        }), report)
        : undefined
      const registration = provider && createSubtitleRegistrationSession(
        provider, browser.runtime.id, browser.runtime.getURL('/devtools.html'), location.origin,
        () => platform.contentKey(document, null), report,
      )
      const host = document.createElement('bilingual-subtitle-overlay')
      const root = host.attachShadow({ mode: 'closed' })
      const styles = new CSSStyleSheet()
      styles.replaceSync(overlayStyles)
      root.adoptedStyleSheets = [styles]
      const container = document.createElement('div')
      root.append(container)

      const playback = shallowRef<VideoPlaybackState | null>(null)
      const contentRevision = shallowRef(0)
      const contentId = shallowRef<string | null>(null)
      const observing = shallowRef(false)
      function toggleObservation(enabled: boolean): void {
        observing.value = enabled
        if (diagnostics) {
          diagnostics.failed = diagnostics.confirmed = diagnostics.initialized = false
          if (enabled) {
            diagnostics.counts = emptyCounts()
            diagnostics.parseFailures = 0
          }
        }
        // Rotate the epoch without clearing tracks for the same episode.
        registration?.activate(contentId.value)
        report(observing.value ? 'observation enabled' : 'observation disabled')
      }
      const receive: Parameters<typeof browser.runtime.onMessage.addListener>[0] = (message, sender, respond) => {
        const result = registration?.receive(message, sender, diagnostics, !live || observing.value)
        if (diagnostics && typeof result === 'object' && 'enabled' in result) {
          window.clearTimeout(timeout)
          timeout = window.setTimeout(() => {
            diagnostics.failed = diagnostics.connected = diagnostics.initialized = diagnostics.confirmed = false
          }, 4000)
        }
        if (result !== undefined) respond(result)
      }
      if (registration) browser.runtime.onMessage.addListener(receive)
      function localStore<T>(key: string): PreferenceStore<T> {
        return {
          read: async () => (await browser.storage.local.get(key))[key],
          write: async value => { await browser.storage.local.set({ [key]: value }) },
        }
      }
      const player = shallowRef<HTMLVideoAdapter | null>(null)
      const app = createApp(SubtitleOverlay, {
        dictionary: installedDictionary,
        openOptions: requestOptions,
        store: localStore(appearanceKey), interactionStore: localStore(interactionKey), player,
        playback, contentRevision, contentId, provider, report, diagnostics, observing: live ? observing : undefined, toggleObservation,
      })
      app.mount(container)

      return {
        host,
        setPlayer: next => { player.value = next },
        updatePlayback: state => { playback.value = state },
        clearTracks: () => { contentRevision.value++ },
        setContent: next => {
          if (diagnostics) Object.assign(diagnostics, panelState())
          observing.value = false
          registration?.activate(next)
          contentId.value = next
        },
        dispose: () => {
          window.clearTimeout(timeout)
          if (registration) browser.runtime.onMessage.removeListener(receive)
          app.unmount()
          registration?.activate(null)
        },
      }
    }, report)
    ctx.onInvalidated(stop)
  },
})
