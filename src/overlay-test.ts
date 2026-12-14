const player = document.querySelector<HTMLElement>('[data-subtitle-player]')!
const fileInput = document.querySelector<HTMLInputElement>('#video-file')!
const rateInput = document.querySelector<HTMLSelectElement>('#playback-rate')!
const error = document.querySelector<HTMLParagraphElement>('#player-error')!

let video = player.querySelector('video')!
let source: string | undefined

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0]
  if (!file) return

  const previous = source
  source = URL.createObjectURL(file)
  video.src = source
  if (previous) URL.revokeObjectURL(previous)
})

rateInput.addEventListener('change', () => {
  video.playbackRate = Number(rateInput.value)
})

document.querySelector('#replace-video')!.addEventListener('click', () => {
  const replacement = document.createElement('video')
  replacement.controls = true
  replacement.playsInline = true
  replacement.playbackRate = Number(rateInput.value)
  if (source) replacement.src = source
  video.pause()
  video.replaceWith(replacement)
  video = replacement
})

document.querySelector('#fullscreen-player')!.addEventListener('click', async () => {
  error.textContent = ''
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await player.requestFullscreen()
  } catch {
    error.textContent = 'Fullscreen is unavailable.'
  }
})

window.addEventListener('pagehide', event => {
  if (!event.persisted && source) URL.revokeObjectURL(source)
})

export {}
