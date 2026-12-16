<script setup lang="ts">
import type { WordSelection } from '../services/wordLookup'

defineProps<{ selection: WordSelection, attribution?: string, pauseFailed: boolean }>()
defineEmits<{ close: [] }>()
const messages = {
  loading: 'Looking up word…',
  unknown: 'The lower track has no known language.',
  unsupported: 'This language is not supported by this dictionary.',
  missing: 'No entry for this word.',
  unavailable: 'Dictionary data is not yet available in this build.',
  failed: 'Lookup failed. Select the word to try again.',
  cancelled: 'Lookup cancelled.',
}
</script>

<template>
  <aside class="dictionary" lang="en" aria-label="Word lookup" @click.stop @dblclick.stop @pointerdown.stop @pointerup.stop @mousedown.stop @mouseup.stop>
    <div class="dictionary-head">
      <strong><bdi :lang="selection.language">{{ selection.segment.text }}</bdi></strong>
      <small>{{ selection.language || 'Unknown' }} → en</small>
      <button type="button" aria-label="Close dictionary" @click="$emit('close')" @keydown.space.stop @keydown.enter.stop @keyup.space.stop @keyup.enter.stop>×</button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <p v-if="pauseFailed">Could not pause playback.</p>
      <template v-if="selection.result.status === 'found'">
        <section v-for="(entry, index) in selection.result.candidates" :key="index">
          <div v-for="(sense, i) in entry.senses" :key="i">
            <p v-for="(definition, j) in sense.definitions" :key="j">{{ definition }}</p>
            <p v-for="(translation, j) in sense.translations" :key="'t' + j">Translation · {{ translation.word }}</p>
            <small v-if="sense.tags.length">{{ sense.tags.join(' · ') }}</small>
          </div>
          <small><bdi :lang="selection.language">{{ entry.word }}</bdi> · {{ [entry.pos, ...entry.tags].filter(Boolean).join(' · ') }}</small>
        </section>
      </template>
      <p v-else>{{ messages[selection.result.status] }}</p>
    </div>
    <small v-if="attribution">{{ attribution }}</small>
  </aside>
</template>
