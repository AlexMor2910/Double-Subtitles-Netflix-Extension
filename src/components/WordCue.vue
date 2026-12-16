<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SubtitleCue } from '../types/subtitles'
import { segmentWords, type SubtitleSegment } from '../services/wordSegments'

const props = defineProps<{ cue: SubtitleCue, language?: string, selected?: number }>()
const emit = defineEmits<{ pick: [segment: SubtitleSegment] }>()
const parts = computed(() => segmentWords(props.cue.text, props.language))
const current = ref<number>()
watch(parts, list => { current.value = list.find(part => part.isWordLike)?.start }, { immediate: true })

function pick(part: SubtitleSegment) {
  current.value = part.start
  emit('pick', part)
}

function keydown(event: KeyboardEvent, part: SubtitleSegment) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return
  if (!['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  event.stopPropagation()
  if (event.key === 'Enter' || event.key === ' ') {
    if (!event.repeat) pick(part)
    return
  }
  const target = event.currentTarget as HTMLElement
  const words = Array.from(target.parentElement!.querySelectorAll<HTMLElement>('.subtitle-word'))
  const offset = event.key === 'ArrowRight' ? 1 : -1
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? words.length - 1 : words.indexOf(target) + offset
  words[index]?.focus({ preventScroll: true })
}

function keyup(event: KeyboardEvent) {
  if (['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) event.stopPropagation()
}
</script>

<template>
  <span dir="auto"><template v-for="part in parts" :key="part.start"><span
    v-if="part.isWordLike"
    class="subtitle-word"
    role="button"
    :aria-pressed="selected === part.start"
    :tabindex="current === part.start ? 0 : -1"
    title="Look up word · Enter or Space"
    @focus="current = part.start"
    @keydown="keydown($event, part)"
    @keyup="keyup"
    @pointerdown.stop @pointerup.stop @mousedown.stop @mouseup.stop @touchstart.stop @touchend.stop @dblclick.stop
    @click.stop="pick(part)"
  >{{ part.text }}</span><template v-else>{{ part.text }}</template></template></span>
</template>
