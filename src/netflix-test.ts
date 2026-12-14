import { observeVideo } from './services/HTMLVideoAdapter'
import { getActiveCues } from './services/SubtitleSynchronizer'
import { parseTTML } from './services/TTMLParser'
import type { SubtitleTrack } from './types/subtitles'

const stage = document.querySelector<HTMLElement>('#fullscreen-stage')!
const player = document.querySelector<HTMLElement>('#player')!
const status = document.querySelector<HTMLElement>('#episode')!
const error = document.querySelector<HTMLElement>('#error')!
const fullscreenStatus = document.querySelector<HTMLElement>('#fullscreen-status')!
const file = document.querySelector<HTMLInputElement>('#video-file')!
const subtitleMenu = document.querySelector<HTMLSelectElement>('#player-subtitles')!
const playerCaptions = document.querySelector<HTMLElement>('#player-captions')!

let video: HTMLVideoElement | undefined
let source: string | undefined
let pending: number | undefined
let playerTrack: SubtitleTrack | undefined
let subtitleRequest: AbortController | undefined

function renderPlayerCaptions(): void {
  playerCaptions.textContent = playerTrack && video
    ? getActiveCues(playerTrack, video.currentTime).map(cue => cue.text).join('\n')
    : ''
}

function clearPlayerSubtitles(): void {
  subtitleRequest?.abort()
  playerTrack = undefined
  renderPlayerCaptions()
}

subtitleMenu.addEventListener('change', async () => {
  clearPlayerSubtitles()
  error.textContent = ''
  if (!subtitleMenu.value) return

  const request = new AbortController()
  subtitleRequest = request
  try {
    const response = await fetch(`/registered-subtitles/${episode()}/${subtitleMenu.value}.ttml`, { signal: request.signal })
    if (!response.ok) throw new Error('Player subtitles are unavailable for this episode.')
    const xml = await response.text()
    if (request.signal.aborted) return
    playerTrack = parseTTML(xml)
    renderPlayerCaptions()
  } catch {
    if (!request.signal.aborted) error.textContent = 'Player subtitles are unavailable for this episode.'
  }
})

function episode(): number {
  return Number(new URL(location.href).searchParams.get('episode')) || 1
}

function insertVideo(): void {
  const replacement = document.createElement('video')
  replacement.controls = true
  replacement.playsInline = true
  if (source) replacement.src = source
  video?.pause()
  video?.remove()
  video = replacement
  player.prepend(video)
  status.textContent = `Episode ${episode()}`
}

function scheduleVideo(): void {
  window.clearTimeout(pending)
  subtitleMenu.value = ''
  subtitleMenu.disabled = episode() !== 1 && episode() !== 2
  clearPlayerSubtitles()
  video?.pause()
  video?.remove()
  video = undefined
  status.textContent = `Episode ${episode()} is loading…`
  pending = window.setTimeout(insertVideo, 900)
}

document.querySelector('#next')!.addEventListener('click', () => {
  history.pushState(null, '', `?episode=${episode() + 1}`)
  scheduleVideo()
})

document.querySelector('#replace')!.addEventListener('click', () => {
  window.clearTimeout(pending)
  insertVideo()
})

document.querySelector('#resize')!.addEventListener('click', () => player.classList.toggle('narrow'))
document.querySelector('#page-caption')!.addEventListener('click', () => {
  document.querySelector('.player-timedtext')!.classList.toggle('caption-hidden')
})

document.querySelector('#fullscreen')!.addEventListener('click', async () => {
  error.textContent = ''
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await stage.requestFullscreen()
  } catch (reason) {
    error.textContent = reason instanceof Error
      ? `Fullscreen request rejected: ${reason.message}`
      : 'Fullscreen request rejected.'
  }
})

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) fullscreenStatus.textContent = ''
  else if (document.fullscreenElement === stage) fullscreenStatus.textContent = 'Container fullscreen is active.'
  else if (document.fullscreenElement === video) fullscreenStatus.textContent = 'Video-only fullscreen is active.'
})

file.addEventListener('change', () => {
  const selected = file.files?.[0]
  if (!selected) return
  const previous = source
  source = URL.createObjectURL(selected)
  if (video) video.src = source
  if (previous) URL.revokeObjectURL(previous)
})

window.addEventListener('popstate', scheduleVideo)
const stopObservingVideo = observeVideo(document, renderPlayerCaptions)
window.addEventListener('pagehide', event => {
  if (!event.persisted) {
    stopObservingVideo()
    clearPlayerSubtitles()
    window.clearTimeout(pending)
    if (source) URL.revokeObjectURL(source)
  }
})
scheduleVideo()
