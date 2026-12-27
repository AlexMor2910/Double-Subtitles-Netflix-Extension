<script setup lang="ts">
import { ref, watch } from 'vue'
import type { SavedEntry } from '../../src/services/vocabulary'

const props = defineProps<{ entry: SavedEntry, shown: boolean }>()
defineEmits<{ reveal: [] }>()
const languages: Record<string, string> = { de: 'German', es: 'Spanish', en: 'English' }
const meaning = ref<HTMLElement>()
watch(() => props.shown, shown => {
  if (shown) meaning.value?.focus()
}, { flush: 'post' })
</script>

<template>
  <article class="flashcard" aria-labelledby="review-word">
    <header>
      <span class="badge language">{{ languages[entry.language] ?? entry.language }}</span>
      <span v-if="entry.pos" class="badge">{{ entry.pos }}</span>
      <h2 id="review-word"><bdi :lang="entry.language">{{ entry.lemma }}</bdi></h2>
      <p v-if="!shown">Can you recall the meaning in English?</p>
    </header>
    <template v-if="shown">
      <h3 ref="meaning" tabindex="-1">English meaning</h3>
      <ol>
        <li v-for="(sense, i) in entry.senses" :key="i">
          <small v-if="sense.tags.length">{{ sense.tags.join(' · ') }}</small>
          <p v-for="(definition, j) in sense.definitions" :key="j" class="definition" lang="en">{{ definition }}</p>
          <p v-for="(t, j) in sense.translations" :key="'t'+j" class="translation">
            Translation · <bdi>{{ t.word }}</bdi><template v-if="t.sense"> · {{ t.sense }}</template><template v-if="t.tags.length"> · {{ t.tags.join(' · ') }}</template>
          </p>
        </li>
      </ol>
      <p v-for="(t, i) in entry.translations" :key="i" class="translation">
        Translation · <bdi>{{ t.word }}</bdi><template v-if="t.sense"> · {{ t.sense }}</template><template v-if="t.tags.length"> · {{ t.tags.join(' · ') }}</template>
      </p>
      <footer>
        <div>Selected “<bdi :lang="entry.language">{{ entry.encountered }}</bdi>”<template v-if="entry.tags.length"> · {{ entry.tags.join(' · ') }}</template></div>
        <div v-for="(analysis, i) in entry.analyses" :key="i">{{ analysis }}</div>
        <div class="source">{{ entry.attribution }} · CC BY-SA 4.0 · Selected fields · {{ entry.source }}</div>
      </footer>
    </template>
    <button v-else class="primary" aria-keyshortcuts="Space" @click="$emit('reveal')">Reveal answer <kbd aria-hidden="true">Space</kbd></button>
  </article>
</template>

<style scoped>
.flashcard { overflow-wrap: anywhere; }
header { text-align: center; padding: clamp(1rem, 4vw, 2rem) 0; }
.badge + .badge { margin-inline-start: .4rem; }
h2 { margin: 1rem 0 0; font-size: clamp(2rem, 6vw, 3rem); }
header p { color: var(--muted); margin: 1rem 0 0; }
button { width: 100%; padding-block: .85rem; }
h3, footer { border-top: 2px solid var(--line); padding-top: var(--space); }
.definition { font-size: 1.15rem; line-height: 1.6; white-space: pre-wrap; }
.source { margin-top: var(--gap); }
</style>
