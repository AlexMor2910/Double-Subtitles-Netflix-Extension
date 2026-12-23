import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { localBox, placement } from './popoverGeometry'

export function usePopover(area: () => HTMLElement | null | undefined, selected: () => unknown, close: () => void) {
  const layer = ref<HTMLElement>()
  let dispose: (() => void) | undefined
  onMounted(() => {
    const captions = area()
    const frame = layer.value
    const group = captions?.firstElementChild
    if (!captions || !frame || !group) return
    const root = frame.getRootNode()
    const panel = frame.firstElementChild as HTMLElement
    let pending = 0
    const anchor = () => captions.querySelector<HTMLElement>('.subtitle-word[aria-pressed=true]')
    function update() {
      cancelAnimationFrame(pending)
      pending = 0
      const word = anchor()
      if (!word?.isConnected) return close()
      const rect = frame!.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const view = window.visualViewport
      const x = view?.offsetLeft ?? 0
      const y = view?.offsetTop ?? 0
      const convert = (box: Parameters<typeof localBox>[0]) => localBox(box, rect, frame!.clientWidth, frame!.clientHeight)
      const bounds = convert({ left: Math.max(rect.left,x), top: Math.max(rect.top,y),
        right: Math.min(rect.right,x+(view?.width ?? innerWidth)), bottom: Math.min(rect.bottom,y+(view?.height ?? innerHeight)) })
      const box = word.getClientRects()[0] ?? word.getBoundingClientRect()
      const p = placement(bounds, convert(group!.getBoundingClientRect()), convert(box))
      if (!p) return close()
      Object.assign(panel.style, { left: p.x+'px', top: p.y+'px', width: p.width+'px', maxHeight: p.height+'px',
        transform: p.above ? 'translateY(-100%)' : 'none', visibility: 'visible' })
      panel.dataset.side = p.above ? 'above' : 'below'
      panel.style.setProperty('--tip', (p.pointer ?? -100)+'px')
      panel.toggleAttribute('data-tip', p.pointer !== undefined)
      panel.toggleAttribute('data-compact', p.height < 155)
    }
    function schedule() {
      if (!pending && typeof requestAnimationFrame !== 'undefined') pending = requestAnimationFrame(update)
    }
    function outside(event: Event) {
      if (root instanceof ShadowRoot && event.target === root.host) return
      const path = event.composedPath()
      if (!path.includes(panel) && !path.some(node => node instanceof Element && node.matches('.subtitle-word, .toolbar .options-gear'))) close()
    }
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : undefined
    observer?.observe(frame)
    observer?.observe(group)
    const mutation = new MutationObserver(schedule)
    mutation.observe(captions, { subtree: true, childList: true, attributes: true, attributeFilter: ['style','aria-pressed'] })
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }
    window.addEventListener('click', outside, options)
    if (root instanceof ShadowRoot) root.addEventListener('click', outside, options)
    for (const target of [window, window.visualViewport]) {
      target?.addEventListener('resize', schedule, options)
      target?.addEventListener('scroll', schedule, options)
    }
    document.addEventListener('fullscreenchange', schedule, options)
    watch(selected, () => {
      panel.querySelector('.dictionary-body')!.scrollTop = 0
      update()
    }, { immediate: true, flush: 'post' })
    dispose = () => {
      controller.abort()
      observer?.disconnect()
      mutation.disconnect()
      cancelAnimationFrame(pending)
    }
  })
  onBeforeUnmount(() => dispose?.())
  return layer
}
