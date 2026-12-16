export interface VideoPlaybackState {
  currentTime: number
  paused: boolean
  ended: boolean
  seeking: boolean
  playbackRate: number
}

const playbackEvents = [
  'loadedmetadata', 'emptied', 'timeupdate', 'play', 'pause', 'ended',
  'seeking', 'seeked', 'ratechange',
] as const

export class HTMLVideoAdapter {
  constructor(readonly element: HTMLVideoElement) {}

  pause(): boolean {
    if (!this.element.paused && !this.element.ended) this.element.pause()
    return this.element.paused || this.element.ended
  }

  get state(): VideoPlaybackState {
    const { currentTime, paused, ended, seeking, playbackRate } = this.element
    return { currentTime, paused, ended, seeking, playbackRate }
  }

  subscribe(onChange: (state: VideoPlaybackState) => void): () => void {
    const view = this.element.ownerDocument.defaultView!
    let frame: number | undefined

    const update = (event?: Event) => {
      const state = this.state
      // A short seek can complete before its queued seeking event is delivered.
      if (event?.type === 'seeking') state.seeking = true
      onChange(state)
      if (!state.paused && !state.ended) {
        frame ??= view.requestAnimationFrame(() => {
          frame = undefined
          update()
        })
      } else if (frame !== undefined) {
        view.cancelAnimationFrame(frame)
        frame = undefined
      }
    }

    for (const event of playbackEvents) this.element.addEventListener(event, update)
    update()

    return () => {
      for (const event of playbackEvents) this.element.removeEventListener(event, update)
      if (frame !== undefined) {
        view.cancelAnimationFrame(frame)
        frame = undefined
      }
    }
  }
}

export function observeVideo(document: Document, onChange: (video: HTMLVideoElement | null, state: VideoPlaybackState | null) => void): () => void {
  let currentVideo: HTMLVideoElement | null | undefined
  let unsubscribe: (() => void) | undefined

  const findVideo = () => {
    const video = document.querySelector<HTMLVideoElement>('video')
    if (video === currentVideo) return

    unsubscribe?.()
    currentVideo = video
    unsubscribe = video
      ? new HTMLVideoAdapter(video).subscribe(state => onChange(video, state))
      : undefined
    if (!video) onChange(null, null)
  }

  const observer = new MutationObserver(findVideo)
  observer.observe(document, { childList: true, subtree: true })
  findVideo()

  return () => {
    observer.disconnect()
    unsubscribe?.()
  }
}
