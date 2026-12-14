const stage = document.querySelector<HTMLElement>('#fullscreen-stage')!
const player = document.querySelector<HTMLElement>('#player')!
const status = document.querySelector<HTMLElement>('#episode')!
const error = document.querySelector<HTMLElement>('#error')!
const file = document.querySelector<HTMLInputElement>('#video-file')!

let video: HTMLVideoElement | undefined
let source: string | undefined
let pending: number | undefined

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
  } catch {
    error.textContent = 'Fullscreen is unavailable.'
  }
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
window.addEventListener('pagehide', event => {
  if (!event.persisted) {
    window.clearTimeout(pending)
    if (source) URL.revokeObjectURL(source)
  }
})
scheduleVideo()

export {}
