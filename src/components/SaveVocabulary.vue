<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { Candidate } from '../services/wordLookup'

const props = defineProps<{ action: NonNullable<Candidate['vocabulary']>, label: string }>()
const state = ref<'Checking…' | 'Save vocabulary' | 'Saving…' | 'Saved' | 'Retry check' | 'Retry save'>('Checking…')
let generation = 0
async function update(action: 'status' | 'save') {
  const current = ++generation
  state.value = action === 'save' ? 'Saving…' : 'Checking…'
  try {
    const saved = await props.action(action)
    if (current !== generation) return
    if (!saved && action === 'save') throw Error('Save failed')
    state.value = saved ? 'Saved' : 'Save vocabulary'
  } catch {
    if (current === generation) state.value = action === 'save' ? 'Retry save' : 'Retry check'
  }
}
function activate() {
  if (state.value === 'Retry check') void update('status')
  if (state.value === 'Save vocabulary' || state.value === 'Retry save') void update('save')
}
function refresh() {
  if (state.value !== 'Saving…') void update('status')
}
watch(() => props.action, () => update('status'), { immediate: true, flush: 'sync' })
onMounted(() => window.addEventListener('focus', refresh))
onUnmounted(() => {
  generation++
  window.removeEventListener('focus', refresh)
})
</script>

<template>
  <div role="status" aria-live="polite">
    <button type="button" class="save-vocabulary" :aria-label="state + ' · ' + label"
      :aria-disabled="['Saving…', 'Checking…', 'Saved'].includes(state)" @click.stop="activate">{{ state }}</button>
    <small v-if="state.startsWith('Retry')">Could not {{ state === 'Retry save' ? 'save' : 'check' }} vocabulary. Check local storage or select the word again.</small>
  </div>
</template>
