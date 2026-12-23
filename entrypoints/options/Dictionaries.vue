<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { metadata } from '../../src/services/dictionaryStore'
import { useDictionaries } from './useDictionaries'
import DictionaryCard from './DictionaryCard.vue'

const { cards, selected, busy, ready, failed, status, progress, refresh, manage } = useDictionaries()
const notices = ref<Record<string, string>>({})
const unavailable = ref<Record<string, boolean>>({})
const versions = computed(() => selected.value.map(pack => pack.version).join())
watch(versions, () => {
  notices.value = {}
  unavailable.value = {}
})

async function inspect(event: Event) {
  if (!(event.target as HTMLDetailsElement).open) return
  for (const { version } of selected.value) {
    if (notices.value[version]) continue
    try {
      const manifest = await metadata(version)
      if (!manifest) throw Error()
      if (selected.value.some(pack => pack.version === version))
        notices.value[version] = JSON.stringify({ changes: manifest.changes, sources: manifest.sources, frequency: manifest.vocabulary?.frequency }, null, 2)
    } catch {
      unavailable.value[version] = true
    }
  }
}
</script>

<template>
  <section aria-labelledby="dictionary-title">
    <h1 id="dictionary-title">Offline dictionaries</h1>
    <p>Look up words in English while you watch. Choose a trusted local <b>.dict</b> file. Checksums detect damage but cannot verify the publisher.</p>
    <div class="overview">
      <strong v-if="ready">{{ selected.length }} of {{ cards.length }} installed</strong>
      <button :disabled="busy" @click="refresh($event.currentTarget as HTMLElement)">Refresh</button>
    </div>
    <div class="feedback" :class="{ failed, busy }">
      <div role="status">{{ status }} <b v-if="progress !== undefined">{{ progress }}%</b></div>
      <progress v-if="busy" :value="progress" max="100" :aria-label="status"></progress>
    </div>
    <template v-if="ready">
      <DictionaryCard v-for="card in cards" :key="card.code" v-bind="card" :disabled="busy" @manage="manage" />
    </template>
    <footer>
      <p>Word counts include selected headwords with definitions. Indexed spellings include word forms. Pack sizes exclude database overhead.</p>
      English Wiktionary contributors via Kaikki.org and Wiktextract (Tatu Ylonen, 2022).
      Selected fields, normalized keys and indexed forms.
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
      See each entry’s source article for contributor history.
      <details v-if="ready && selected.length" :key="versions" @toggle="inspect">
        <summary>Dictionary sources and notices</summary>
        <template v-for="{ name, pack } in cards" :key="name">
          <div v-if="pack">
            <h2>{{ name }}</h2>
            <p v-if="pack.vocabulary">{{ pack.vocabulary.frequency.attribution }} · CC BY-SA 4.0</p>
            <pre tabindex="0" :aria-label="name + ' provenance'">{{ notices[pack.version] || (unavailable[pack.version] ? 'Sources unavailable. Reopen notices to retry.' : 'Reading sources…') }}</pre>
          </div>
        </template>
      </details>
    </footer>
  </section>
</template>

<style scoped>
footer h2 { font-size: 1rem; }
</style>
