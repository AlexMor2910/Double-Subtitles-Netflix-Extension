import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export function useOverlayShortcuts(panel: Ref<HTMLElement | null>, active: () => boolean, swap: () => void, visible: Ref<boolean>, expanded: Ref<boolean>) {
  function handle(event: KeyboardEvent) {
    if (!event.ctrlKey || !event.altKey || !event.shiftKey || event.metaKey || event.repeat || event.isComposing || event.defaultPrevented) return
    if (!panel.value?.isConnected || !active()) return
    const root = panel.value.getRootNode()
    if (root instanceof ShadowRoot && (root.host.hasAttribute('hidden') ||
      (root.activeElement && !root.activeElement.matches('.subtitle-word')))) return
    if (event.composedPath().some(node => node instanceof Element &&
      (node.matches('input,textarea,select,button,summary,[contenteditable],[role="textbox"],[role="combobox"],[role="slider"]') || panel.value?.contains(node)))) return
    switch (event.code) {
      case 'Digit1': swap(); break
      case 'Digit2': visible.value = !visible.value; break
      case 'Digit3': expanded.value = !expanded.value; break
      default: return
    }
    event.preventDefault()
    event.stopPropagation()
  }
  onMounted(() => window.addEventListener('keydown', handle))
  onBeforeUnmount(() => window.removeEventListener('keydown', handle))
}
