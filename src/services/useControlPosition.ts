import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Appearance, ControlPosition } from './appearance'

interface Geometry { left: number, top: number, width: number, height: number }

function fraction(offset: number, travel: number) {
  return travel > 0 && Number.isFinite(offset) ? Math.max(0, Math.min(1, offset / travel)) : 0
}

export function relativePosition(left: number, top: number, frame: Geometry, widget: Geometry) {
  return {
    x: fraction(left - frame.left, frame.width - widget.width),
    y: fraction(top - frame.top, frame.height - widget.height),
  }
}

export function useControlPosition(panel: Ref<HTMLElement | null>, appearance: Ref<Appearance>) {
  const viewport = ref<HTMLElement | null>(null)
  const keyboard = ref(false)
  let pointer: { id: number, handle: HTMLElement, x: number, y: number, frame: Geometry, widget: Geometry } | undefined
  let draft: ControlPosition | undefined

  // Matching percentages of the containing block and the widget continuously
  // account for resizing, including opening the panel at the bottom right.
  function paint(point?: ControlPosition) {
    const el = panel.value
    if (!el) return
    if (point) {
      el.style.setProperty('--control-x', point.x * 100 + '%')
      el.style.setProperty('--control-y', point.y * 100 + '%')
    } else {
      el.style.removeProperty('--control-x')
      el.style.removeProperty('--control-y')
    }
    el.toggleAttribute('data-moved', !!point)
  }

  watch([panel, () => appearance.value.controls], () => {
    if (!pointer && !keyboard.value) paint(appearance.value.controls)
  }, { flush: 'post' })

  function finish(save = false) {
    const active = pointer
    pointer = undefined
    keyboard.value = false
    if (active && active.handle.hasPointerCapture(active.id)) active.handle.releasePointerCapture(active.id)
    panel.value?.removeAttribute('data-dragging')
    if (save && draft) appearance.value.controls = draft
    draft = undefined
    paint(appearance.value.controls)
  }

  function start(event: PointerEvent) {
    const target = event.target
    if (!panel.value || !viewport.value || pointer || event.button !== 0 || event.isPrimary === false ||
        !(target instanceof Element) || !target.closest('.grip') && target !== event.currentTarget) return
    const handle = event.currentTarget as HTMLElement
    if (keyboard.value) finish()
    try { handle.setPointerCapture(event.pointerId) } catch { return }
    event.preventDefault()
    event.stopPropagation()
    pointer = { id: event.pointerId, handle, x: event.clientX, y: event.clientY,
      frame: viewport.value.getBoundingClientRect(), widget: panel.value.getBoundingClientRect() }
  }

  function move(event: PointerEvent) {
    if (!pointer || pointer.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!draft && Math.hypot(dx, dy) < 4) return
    const { frame, widget } = pointer
    draft = relativePosition(widget.left + dx, widget.top + dy, frame, widget)
    panel.value?.setAttribute('data-dragging', '')
    paint(draft)
    event.stopPropagation()
  }

  function end(event: PointerEvent) {
    if (!pointer || pointer.id !== event.pointerId) return
    if (event.type === 'pointerup') move(event)
    finish(event.type === 'pointerup')
    event.stopPropagation()
  }

  function toggleKeyboard() {
    if (pointer) return
    if (keyboard.value) finish(true)
    else keyboard.value = true
  }

  function key(event: KeyboardEvent) {
    if (!panel.value || !viewport.value || pointer) return
    const toggle = event.key === 'Enter' || event.key === ' '
    if (!toggle && (!keyboard.value || !['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))) return
    event.preventDefault()
    event.stopPropagation()
    if (toggle) {
      if (event.repeat) return
      toggleKeyboard()
      return
    }
    if (event.key === 'Escape') return finish()
    const widget = panel.value.getBoundingClientRect()
    const dx = event.key === 'ArrowLeft' ? -12 : event.key === 'ArrowRight' ? 12 : 0
    const dy = event.key === 'ArrowUp' ? -12 : event.key === 'ArrowDown' ? 12 : 0
    draft = relativePosition(widget.left + dx, widget.top + dy, viewport.value.getBoundingClientRect(), widget)
    paint(draft)
  }

  function blur() {
    if (keyboard.value) finish()
  }

  onBeforeUnmount(() => finish())
  return { viewport, keyboard, start, move, end, key, blur, toggleKeyboard }
}
