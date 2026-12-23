<script setup lang="ts">
import { ref } from 'vue'
import { sections, type SectionId } from '../../src/services/optionsSections'
import { openSection, optionsError } from '../../src/services/optionsAccess'

const paths = {
  dictionaries: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  vocabulary: 'M6 3h12v18l-6-4-6 4z',
  review: 'M7 3h14v13M3 7h14v14H3zM7 14l2 2 4-5',
}
const pending = ref(false)
const failed = ref(false)

async function launch(id: SectionId) {
  if (pending.value) return
  pending.value = true
  failed.value = false
  try {
    await openSection(id)
    window.close()
  } catch {
    failed.value = true
    pending.value = false
  }
}
</script>

<template>
  <h1>Bilingual Subtitle Overlay</h1>
  <p>Manage your language-learning tools.</p>
  <nav aria-label="Extension options" :aria-busy="pending">
    <button v-for="section in sections" :key="section.id" type="button" :disabled="pending" @click="launch(section.id)">
      <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
        <path :d="paths[section.id]" />
      </svg>
      {{ section.label }}
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
    </button>
  </nav>
  <p v-if="failed" role="alert">{{ optionsError }}</p>
</template>

<style>
body { width: 320px; margin: 0; }
main { padding: var(--space); border-top: 5px solid var(--sky); }
h1 { font-size: 1.22rem; line-height: 1.25; letter-spacing: -.025em; margin: 0; }
p { font-size: .9rem; color: var(--muted); margin: .35rem 0 0; }
nav { display: grid; gap: var(--gap); margin-top: 1rem; }
button {
  display: flex;
  align-items: center;
  gap: var(--gap);
  padding: .75rem;
  font: inherit;
  font-weight: var(--bold);
  text-align: left;
  color: var(--on-sky);
  background: var(--selected);
  border: 2px solid var(--sky-depth);
  border-radius: var(--curve);
  box-shadow: var(--depth) var(--sky-depth);
  cursor: pointer;
}
button:enabled:hover { background: var(--sky); }
button:enabled:active { box-shadow: 0 1px 0 var(--sky-depth); background: var(--sky-hover); }
button:focus-visible { outline: var(--focus); outline-offset: 3px; }
button:disabled { background: var(--disabled); color: var(--muted); border-color: var(--control-line); cursor: wait; box-shadow: none; }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; flex: none; }
svg:last-child { margin-left: auto; }
[role=alert] { color: var(--danger); margin-top: 1rem; }
</style>
