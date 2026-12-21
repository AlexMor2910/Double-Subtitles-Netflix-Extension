<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import Vocabulary from './Vocabulary.vue'
import Review from './Review.vue'
const page = ref('Offline dictionaries')
import { installed, install, metadata, recover, removePack } from '../../src/services/dictionaryStore'

const packs = shallowRef<Awaited<ReturnType<typeof installed>>>([])
const details = ref('')
const busy = ref(false)
const progress = ref(0)
const status = ref('')
const file = ref<File>()

async function run(action: () => Promise<unknown>, success: string) {
  busy.value = true
  progress.value = 0
  status.value = 'Working…'
  details.value = ''
  try {
    await action()
    packs.value = await installed()
    status.value = success
  } catch (error) {
    status.value = error instanceof Error ? error.name + ' · ' + error.message : 'Dictionary operation failed'
  } finally {
    busy.value = false
  }
}

function inspect(version: string) {
  void run(async () => { details.value = JSON.stringify(await metadata(version), null, 2) }, '')
}
void run(recover, '')
</script>

<template>
  <nav aria-label="Extension options">
    <button v-for="name in ['Offline dictionaries', 'Saved vocabulary', 'Review']" :key="name"
      :aria-current="page === name ? 'page' : undefined" @click="page = name">{{ name }}</button>
  </nav>
  <Review v-if="page === 'Review'" />
  <Vocabulary v-else-if="page === 'Saved vocabulary'" />
  <section v-else>
  <h1>Offline dictionaries</h1>
  <p>Choose a trusted local .dict file. Installing replaces the dictionary for its language after validation. Checksums do not verify the publisher.</p>
  <input type="file" aria-label="Dictionary pack" accept=".dict" :disabled="busy" @change="file = ($event.target as HTMLInputElement).files?.[0]">
  <button :disabled="busy || !file" @click="run(() => install(file!, n => progress = n), 'Installed')">Install or replace</button>
  <p role="status">{{ status }}</p>
  <progress v-if="busy" :value="progress" max="100" aria-label="Import progress"></progress>
  <h2>Installed languages</h2>
  <p v-if="!packs.length">No packs installed.</p>
  <article v-for="pack in packs" :key="pack.version">
    <strong>{{ pack.language }} → English · {{ pack.entries }} entries</strong>
    <template v-if="pack.vocabulary">
      <p>Common vocabulary · {{ pack.vocabulary.targets }} target lemmas · {{ pack.vocabulary.resolved }} resolved
        · {{ pack.vocabulary.defined }} with definitions · {{ pack.vocabulary.forms }} indexed spellings</p>
      <p>{{ pack.vocabulary.frequency.attribution }} · CC BY-SA 4.0</p>
    </template>
    <p>Version {{ pack.version }}</p>
    <button :disabled="busy" @click="inspect(pack.version)">Source details</button>
    <button :disabled="busy" @click="run(() => removePack(pack.language, pack.version), 'Removed')">Remove {{ pack.language }}</button>
  </article>
  <p>English Wiktionary contributors via Kaikki.org and Wiktextract (Tatu Ylonen, 2022).
    Selected fields, normalized keys and indexed forms. Data under
    <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
    See each entry’s source article for contributor history.</p>
  <pre v-if="details">{{ details }}</pre>
  </section>
</template>

<style scoped>
nav { display: flex; gap: .5rem; flex-wrap: wrap; }
nav button { padding: .5rem .8rem; background: white; border: 1px solid #728699; border-radius: .5rem; color: #16475a; }
nav [aria-current] { background: #16475a; color: white; }
nav button:focus-visible { outline: 3px solid #067b84; outline-offset: 3px; }
</style>
