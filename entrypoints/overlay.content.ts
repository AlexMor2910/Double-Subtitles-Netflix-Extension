import { createApp, shallowRef } from 'vue'
import { defineContentScript } from 'wxt/utils/define-content-script'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import overlayStyles from '../src/components/subtitle-overlay.css?inline'
import { observeVideo, type VideoPlaybackState } from '../src/services/HTMLVideoAdapter'

export default defineContentScript({
  matches: ['http://localhost/overlay-test.html', 'http://127.0.0.1/overlay-test.html'],
  main(ctx) {
    const host = document.createElement('bilingual-subtitle-overlay')
    const root = host.attachShadow({ mode: 'closed' })
    const styles = new CSSStyleSheet()
    styles.replaceSync(overlayStyles)
    root.adoptedStyleSheets = [styles]
    const container = document.createElement('div')
    root.append(container)

    const playback = shallowRef<VideoPlaybackState | null>(null)
    let video: HTMLVideoElement | null = null

    function positionOverlay(): void {
      const player = video?.closest('[data-subtitle-player]')
      const fullscreen = document.fullscreenElement
      const parent = fullscreen?.contains(video) && fullscreen !== video
        ? fullscreen
        : player ?? document.body
      host.toggleAttribute('in-player', parent !== document.body)
      if (host.parentElement !== parent) parent.append(host)
    }

    const app = createApp(SubtitleOverlay, { playback })
    app.mount(container)
    const stop = observeVideo(document, (nextVideo, state) => {
      if (nextVideo !== video || !host.isConnected) {
        video = nextVideo
        positionOverlay()
      }
      playback.value = state
    })
    document.addEventListener('fullscreenchange', positionOverlay)

    ctx.onInvalidated(() => {
      stop()
      document.removeEventListener('fullscreenchange', positionOverlay)
      app.unmount()
      host.remove()
    })
  },
})
