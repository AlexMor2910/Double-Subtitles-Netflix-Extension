<script setup lang="ts">
import { usePopover } from '../services/usePopover'
import SaveVocabulary from './SaveVocabulary.vue'
import type { WordSelection } from '../services/wordLookup'

const props = defineProps<{ selection: WordSelection, attribution?: string, pauseFailed: boolean, area?: HTMLElement | null }>()
const emit = defineEmits<{ close: [], outside: [] }>()
const layer = usePopover(() => props.area, () => props.selection.segment, () => emit('outside'))
function jump(index: number) {
  const body = layer.value?.querySelector<HTMLElement>('.dictionary-body')
  const section = body?.querySelectorAll('section')[index]
  if (!body || !section) return
  body.scrollTop = section.offsetTop
  section.focus({ preventScroll: true })
}
const messages = {
  loading: 'Looking up word…',
  unknown: 'The subtitle language could not be determined.',
  unsupported: 'This language is not supported by the dictionary.',
  missing: 'No entry found for this word in the installed dictionary.',
  installing: 'Installation in progress. Select this word again when it finishes.',
  notInstalled: 'No dictionary installed for this language. Open Extension options to install a local pack.',
  unavailable: 'Dictionary not yet available. Try reloading this page.',
  failed: 'Lookup failed. Select the word to try again.',
  cancelled: 'Lookup cancelled.',
}
</script>

<template>
  <div ref="layer" class="dictionary-layer">
    <aside class="dictionary" lang="en" aria-label="Word lookup" @click.stop @dblclick.stop @pointerdown.stop @pointerup.stop
      @mousedown.stop @mouseup.stop @wheel.stop @keydown.stop @keyup.stop @touchstart.stop @touchend.stop>
      <div class="dictionary-head">
        <strong><bdi :lang="selection.language">{{ selection.segment.text }}</bdi></strong>
        <small>{{ selection.language || 'Unknown' }} → en</small>
        <button type="button" aria-label="Close dictionary" @click="emit('close')">×</button>
      </div>
      <div :key="selection.segment.start" class="dictionary-body" tabindex="0" role="region" aria-label="Dictionary results">
        <p v-if="pauseFailed">Could not pause playback.</p>
        <template v-if="selection.result.status === 'found'">
          <small role="status">{{ selection.result.candidates.length }} {{ selection.result.candidates.length === 1 ? 'entry' : 'entries' }}</small>
          <nav v-if="selection.result.candidates.length > 1" aria-label="Jump to entry">
            <button v-for="(entry,index) in selection.result.candidates" :key="index" @click="jump(index)">
              <bdi :lang="selection.language">{{ entry.word }}</bdi> · {{ entry.pos }}
            </button>
          </nav>
          <section v-for="(entry,index) in selection.result.candidates" :key="index" tabindex="-1">
            <h3><bdi :lang="selection.language">{{ entry.word }}</bdi> <span>{{ entry.pos }}</span></h3>
            <SaveVocabulary v-if="entry.vocabulary" :action="entry.vocabulary" :label="entry.word + ' · ' + entry.pos + ' · entry ' + (index + 1)" />
            <small v-if="entry.tags.length">{{ entry.tags.join(' · ') }}</small>
            <small v-if="entry.analyses?.length">{{ entry.analyses[0] }}</small>
            <details v-if="entry.analyses && entry.analyses.length > 1">
              <summary>More grammatical forms ({{ entry.analyses.length - 1 }})</summary>
              <small v-for="analysis in entry.analyses.slice(1)" :key="analysis">{{ analysis }}</small>
            </details>
            <ol>
              <li v-for="(sense, i) in entry.senses" :key="i">
                <small v-if="sense.tags.length">{{ sense.tags.join(' · ') }}</small>
                <p v-for="(definition, j) in sense.definitions" :key="j">{{ definition }}</p>
                <p v-for="(translation, j) in sense.translations" :key="'t' + j">Translation · {{ translation.word }} {{ translation.sense }} {{ translation.tags.join(' · ') }}</p>
              </li>
            </ol>
            <p v-for="(translation, i) in entry.translations" :key="'entry' + i">Translation · {{ translation.word }} {{ translation.sense }} {{ translation.tags.join(' · ') }}</p>
            <details v-if="entry.source.startsWith('https://en.wiktionary.org/wiki/')">
              <summary>Source article</summary>
              <small>{{ entry.source }}</small>
            </details>
          </section>
        </template>
        <p v-else role="status">{{ messages[selection.result.status] }}</p>
        <small v-if="attribution">{{ attribution }}</small>
      </div>
    </aside>
  </div>
</template>
