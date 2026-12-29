<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { selectEntries, type SavedEntry } from '../../src/services/vocabulary'
import { vocabularyView, removeSaved, type Intent } from '../../src/services/vocabularyStore'

let intent: Intent
const rows = shallowRef<SavedEntry[]>([])
const query = ref('')
const language = ref('')
const order = ref<'recent' | 'oldest' | 'alpha'>('recent')
const limit = ref(50)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const languages = computed(() => [...new Set(rows.value.map(v => v.language))].sort())
const matches = computed(() => selectEntries(rows.value, query.value, language.value, order.value))
watch([query, language, order], () => { limit.value = 50 })
function replace(entries: SavedEntry[]) {
  rows.value = entries
  if (!languages.value.includes(language.value)) language.value = ''
}
async function load() {
  if (busy.value) return
  busy.value = true
  error.value = notice.value = ''
  try {
    const view = await vocabularyView()
    intent = view.intent
    replace(view.entries)
  } catch {
    error.value = 'Could not read vocabulary. Check local storage and extension version, then refresh.'
  } finally {
    busy.value = false
  }
}
const search = ref<HTMLInputElement>()
async function remove(entry: SavedEntry) {
  if (busy.value || !window.confirm('Remove “' + entry.lemma + '” (' + entry.language + ', ' + entry.pos + ') and its review progress?')) return
  busy.value = true
  error.value = notice.value = ''
  try {
    await removeSaved(entry.id, intent)
    replace(rows.value.filter(row => row.id !== entry.id))
    notice.value = 'Removed ' + entry.lemma + '.'
    search.value?.focus()
  } catch {
    error.value = 'Could not remove this entry. Refresh and try again.'
  } finally {
    busy.value = false
  }
}
onMounted(() => {
  void load()
  window.addEventListener('focus', load)
})
onUnmounted(() => window.removeEventListener('focus', load))
</script>

<template>
  <section aria-labelledby="saved-title">
    <h1 id="saved-title">Saved vocabulary</h1>
    <p>Saved in this browser profile. Definitions stay here even if you remove a dictionary.</p>
    <div class="filters">
      <label class="search">Search<input ref="search" v-model="query" type="search" placeholder="Lemma or encountered form"></label>
      <label>Language<select v-model="language">
        <option value="">All languages</option>
        <option v-for="code in languages" :key="code" :value="code">{{ code }}</option>
      </select></label>
      <label>Sort by<select v-model="order">
        <option value="recent">Recently saved</option><option value="oldest">Oldest saved</option><option value="alpha">Alphabetical</option>
      </select></label>
      <button :disabled="busy" @click="load">Refresh</button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <p role="status" :class="{ busy }">{{ busy ? 'Updating vocabulary…' : notice }}</p>
    <template v-if="!busy && !error && !matches.length">
      <p class="empty">{{ rows.length ? 'No matches. Try another spelling or language.' : 'No vocabulary saved yet. Choose Save vocabulary on a dictionary entry.' }}</p>
    </template>
    <p v-if="matches.length" class="count">{{ matches.length }} of {{ rows.length }} saved entries</p>
    <article v-for="v in matches.slice(0, limit)" :key="v.id">
      <h2><bdi :lang="v.language">{{ v.lemma }}</bdi> <span class="badge">{{ v.pos }}</span> <span class="badge language">{{ v.language }}</span></h2>
      <small>Saved {{ new Date(v.created).toLocaleString() }} <span v-if="v.encountered !== v.lemma">· Selected “{{ v.encountered }}”</span></small>
      <p class="gloss">{{ v.senses.find(s => s.definitions.length)?.definitions[0] }}</p>
      <details>
        <summary>Entry details for {{ v.lemma }}</summary>
        <p>Selected “{{ v.encountered }}” · {{ v.tags.join(' · ') }}</p>
        <p v-for="analysis in v.analyses" :key="analysis">{{ analysis }}</p>
        <ol>
          <li v-for="(sense, i) in v.senses" :key="i">
            <small>{{ sense.tags.join(' · ') }}</small>
            <p v-for="(definition, j) in sense.definitions" :key="j">{{ definition }}</p>
            <p class="translation" v-for="(t, j) in sense.translations" :key="'t'+j">Translation · {{ t.word }} {{ t.sense }} {{ t.tags.join(' · ') }}</p>
          </li>
        </ol>
        <p class="translation" v-for="(t, j) in v.translations" :key="j">Translation · {{ t.word }} {{ t.sense }} {{ t.tags.join(' · ') }}</p>
        <small>{{ v.attribution }} · CC BY-SA 4.0 · Selected fields<br>{{ v.source }}<br>{{ v.license }}<br>Dictionary version {{ v.version }}</small>
      </details>
      <button class="remove" :disabled="busy" :aria-label="'Remove ' + v.lemma + ' ' + v.pos + ' ' + v.language" @click="remove(v)">Remove</button>
    </article>
    <button class="primary" v-if="matches.length > limit" @click="limit += 50">Show more</button>
  </section>
</template>

<style scoped>
h2 { display: flex; gap: .5rem; flex-wrap: wrap; align-items: center; margin-bottom: .2rem; }
.gloss { margin: .7rem 0 0; }
details { border-top: 1px solid var(--line); }
.remove { margin-top: .5rem; }
</style>
