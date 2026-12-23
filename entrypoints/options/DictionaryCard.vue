<script setup lang="ts">
import { ref } from 'vue'
import type { Active } from '../../src/services/dictionaryStore'
import { packSize, type Language } from './useDictionaries'

const props = defineProps<{ code: Language, name: string, native: string, pack?: Active, disabled: boolean }>()
const emit = defineEmits<{ manage: [code: Language, file: File | undefined, focus: HTMLElement] }>()
const picker = ref<HTMLInputElement>()
const primary = ref<HTMLButtonElement>()

function choose() {
  const file = picker.value!.files?.[0]
  picker.value!.value = ''
  if (file) emit('manage', props.code, file, primary.value!)
}
</script>

<template>
  <article :aria-labelledby="code">
    <header>
      <span class="tile" :class="code" aria-hidden="true">{{ code.toUpperCase() }}</span>
      <div><h2 :id="code">{{ name }}</h2><span :lang="code">{{ native }}</span></div>
      <strong class="badge" :class="{ installed: pack }"><span aria-hidden="true">{{ pack ? '✓' : '○' }}</span> {{ pack ? 'Installed' : 'Not installed' }}</strong>
    </header>
    <template v-if="pack">
      <dl class="stats" v-if="pack.vocabulary">
        <div><dt>Words with definitions</dt><dd>{{ pack.vocabulary.defined.toLocaleString() }}</dd></div>
        <div><dt>Indexed spellings</dt><dd>{{ pack.vocabulary.forms.toLocaleString() }}</dd></div>
      </dl>
      <p>{{ pack.entries.toLocaleString() }} entries<template v-if="pack.packBytes"> · {{ packSize(pack.packBytes) }} pack</template></p>
    </template>
    <p v-else>Install an offline dictionary to look up words while watching.</p>
    <div class="actions">
      <input ref="picker" hidden type="file" accept=".dict" :aria-label="name + ' dictionary file'" :disabled="disabled" @change="choose">
      <button ref="primary" class="primary" :disabled="disabled" :aria-label="(pack ? 'Replace' : 'Install') + ' dictionary for ' + name" @click="picker?.click()">{{ pack ? 'Replace' : 'Install' }} dictionary</button>
      <button v-if="pack" class="remove" :disabled="disabled" :aria-label="'Remove ' + name" @click="emit('manage', code, undefined, primary!)">Remove</button>
    </div>
  </article>
</template>

<style scoped>
header { display: flex; align-items: center; flex-wrap: wrap; gap: var(--gap); line-height: 1.25; }
.tile { display: grid; place-items: center; width: 3.2rem; height: 3.2rem; border-radius: var(--curve); background: var(--selected); color: var(--sky-ink); font-weight: 850; letter-spacing: .04em; }
.de { background: #eee7ff; color: #553991; }
.es { background: #ffefd4; color: #88450a; }
h2 { margin: 0; }
[lang], p { font-size: .94rem; color: var(--muted); }
.badge { margin-left: auto; }
p { margin-top: .8rem; }
@media (max-width: 26rem) {
  .badge { margin-left: 0; }
}
</style>
