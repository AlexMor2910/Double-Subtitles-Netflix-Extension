import { createApp, shallowRef } from 'vue'
import { browser } from 'wxt/browser'
import { defineContentScript } from 'wxt/utils/define-content-script'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import overlayStyles from '../src/components/subtitle-overlay.css?inline'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { detectPlatform } from '../src/services/PlatformAdapter'
import { startPlayerOverlay } from '../src/services/PlayerOverlayLifecycle'
import { LocalCatalogSubtitleProvider } from '../src/services/LocalCatalogSubtitleProvider'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import type { RegisterObservedSubtitle } from '../src/services/SubtitleObservation'

export default defineContentScript({
  matches: [
    'http://localhost/overlay-test.html', 'http://127.0.0.1/overlay-test.html',
    'http://localhost/netflix-test.html*', 'http://127.0.0.1/netflix-test.html*',
  ],
  main(ctx) {
    const platform = detectPlatform(new URL(document.URL))
    if (!platform) return

    const provider = location.protocol === 'http:' && location.pathname === '/netflix-test.html'
      ? new RegisteredSubtitleProvider(new LocalCatalogSubtitleProvider(async (asset, signal) => {
        const url = new URL(`subtitle-catalog/${asset}`, browser.runtime.getURL('/'))
        const response = await fetch(url, { signal })
        if (!response.ok) throw new Error('Catalog asset is unavailable.')
        return response.text()
      }))
      : undefined

    const stop = startPlayerOverlay(document, platform, () => {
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
      let epoch = ''
      const receive: Parameters<typeof browser.runtime.onMessage.addListener>[0] = (message, sender, respond) => {
        if (!provider || sender.id !== browser.runtime.id || !contentId.value
            || platform.contentKey(document, null) !== contentId.value || location.pathname !== '/netflix-test.html') return
        if (message?.type === 'subtitle-observation-context') {
          respond({ origin: location.origin, contentId: contentId.value, epoch })
        } else if (message?.type === 'register-observed-subtitle') {
          const { track, xml, epoch: observedEpoch } = message as RegisterObservedSubtitle
          const registered = observedEpoch === epoch && typeof xml === 'string'
            && track?.contentId === contentId.value && typeof track.languageCode === 'string'
            && ['regular', 'cc', 'sdh', 'forced'].includes(track.captionType)
            && provider.register(track, xml)
          respond(registered)
        }
      }
      if (provider) browser.runtime.onMessage.addListener(receive)
      const app = createApp(SubtitleOverlay, { playback, contentRevision, contentId, provider })
      app.mount(container)

      return {
        host,
        updatePlayback: state => { playback.value = state },
        clearTracks: () => { contentRevision.value++ },
        setContent: next => {
          epoch = crypto.randomUUID()
          provider?.activate(next)
          contentId.value = next
        },
        dispose: () => {
          if (provider) browser.runtime.onMessage.removeListener(receive)
          app.unmount()
          provider?.activate(null)
        },
      }
    }, event => {
      console.debug('[Bilingual subtitles]', platform.id, event)
    })
    ctx.onInvalidated(stop)
  },
})
