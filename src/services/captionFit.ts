import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type { Appearance } from './appearance'

// Fit only on layout or text changes, never on the playback clock.
export function useCaptionFit(appearance: Ref<Appearance>) {
  const area = ref<HTMLElement | null>(null)
  let resize: ResizeObserver | undefined
  let text: MutationObserver | undefined

  function fit() {
    const box = area.value
    const group = box?.firstElementChild
    if (!box || !group?.childElementCount || !box.clientHeight) return
    box.style.setProperty('--fit', '1')
    const fits = () => group.scrollHeight <= box.clientHeight && group.scrollWidth <= box.clientWidth &&
      Array.from(group.children).every(track => track.scrollHeight <= track.clientHeight && track.scrollWidth <= track.clientWidth)
    if (fits()) return

    // Preserve the size ratio until a slot reaches the readability floor.
    let low = 0
    let high = 1
    for (let i = 0; i < 5; i++) {
      const scale = (low + high) / 2
      box.style.setProperty('--fit', String(scale))
      if (fits()) low = scale
      else high = scale
    }
    box.style.setProperty('--fit', String(low))
  }

  onMounted(() => {
    if (!area.value || typeof ResizeObserver === 'undefined') return
    resize = new ResizeObserver(fit)
    resize.observe(area.value)
    text = new MutationObserver(fit)
    text.observe(area.value, { childList: true, subtree: true, characterData: true })
  })
  watch(appearance, fit, { deep: true, flush: 'post' })
  onBeforeUnmount(() => {
    resize?.disconnect()
    text?.disconnect()
  })
  return area
}
