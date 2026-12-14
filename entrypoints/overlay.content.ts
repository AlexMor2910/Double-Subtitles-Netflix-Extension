import { createApp, shallowRef } from 'vue'
import { defineContentScript } from 'wxt/utils/define-content-script'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import overlayStyles from '../src/components/subtitle-overlay.css?inline'
import type { VideoPlaybackState } from '../src/services/HTMLVideoAdapter'
import { detectPlatform } from '../src/services/PlatformAdapter'
import { startPlayerOverlay } from '../src/services/PlayerOverlayLifecycle'

export default defineContentScript({
  matches: [
    'http://localhost/overlay-test.html', 'http://127.0.0.1/overlay-test.html',
    'http://localhost/netflix-test.html*', 'http://127.0.0.1/netflix-test.html*',
  ],
  main(ctx) {
    const platform = detectPlatform(new URL(document.URL))
    if (!platform) return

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
      const app = createApp(SubtitleOverlay, { playback, contentRevision })
      app.mount(container)

      return {
        host,
        updatePlayback: state => { playback.value = state },
        clearTracks: () => { contentRevision.value++ },
        dispose: () => app.unmount(),
      }
    }, event => {
      console.debug('[Bilingual subtitles]', platform.id, event)
    })
    ctx.onInvalidated(stop)
  },
})
