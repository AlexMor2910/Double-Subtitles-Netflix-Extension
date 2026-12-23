<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { Rating, type Grade } from 'ts-fsrs'
import license from '../../node_modules/ts-fsrs/LICENSE?raw'
import { preview, queue, rate, ReviewError } from '../../src/services/review'

const descriptions = {
  [Rating.Again]: 'Could not recall',
  [Rating.Hard]: 'Correct with difficulty',
  [Rating.Good]: 'Correct with normal effort',
  [Rating.Easy]: 'Immediate, confident recall',
}
const language = ref('')
const limit = ref(20)
const count = ref(0)
const data = shallowRef<Awaited<ReturnType<typeof queue>>>()
const card = computed(() => data.value?.item)
const entry = computed(() => card.value?.entry)
const choices = shallowRef<ReturnType<typeof preview>>()
const phase = ref<'home' | 'session' | 'done'>('home')
const busy = ref(false)
const error = ref('')
const notice = ref('')
const heading = ref<HTMLElement>()
const answer = ref<HTMLElement>()
let revealed = 0
let generation = 0

function explain(reason: unknown) {
  if (reason instanceof ReviewError) return reason.message
  if (reason instanceof Error && reason.name === 'VersionError') return 'Newer database detected. Update the extension.'
  return 'Storage or upgrade unavailable. Close other extension pages, check local storage and reload the queue.'
}

async function load(target = phase.value, focus = true) {
  const token = ++generation
  busy.value = true
  error.value = ''
  choices.value = undefined
  data.value = undefined
  phase.value = target
  try {
    const result = await queue(language.value, Date.now())
    if (token !== generation) return
    data.value = result
    if (target === 'session' && (!result.item || count.value >= limit.value)) phase.value = 'done'
  } catch (reason) {
    if (token === generation) error.value = explain(reason)
  } finally {
    if (token === generation) {
      busy.value = false
      if (focus) void nextTick(() => heading.value?.focus())
    }
  }
}

function home(focus = true) {
  notice.value = ''
  void load('home', focus)
}
function start() {
  if (busy.value) return
  count.value = 0
  notice.value = ''
  void load('session')
}
function reveal() {
  if (busy.value || !card.value) return
  error.value = ''
  try {
    revealed = Date.now()
    choices.value = preview(card.value.review, revealed)
    void nextTick(() => answer.value?.focus())
  } catch (reason) {
    error.value = reason instanceof ReviewError ? reason.message : 'Cannot calculate intervals. Reload the queue.'
  }
}

async function submit(grade: Grade) {
  if (!card.value || !choices.value || busy.value || phase.value !== 'session') return
  const { id, revision } = card.value.review
  const token = ++generation
  busy.value = true
  error.value = notice.value = ''
  try {
    const saved = await rate(id, revision, grade, revealed)
    if (token !== generation) return
    count.value++
    notice.value = 'Rating saved. Next review for this card ' + new Date(saved.at).toLocaleString()
    await load('session')
  } catch (reason) {
    if (token !== generation) return
    busy.value = false
    error.value = reason instanceof ReviewError ? reason.message : 'Rating could not be confirmed. Retry or reload the queue to check storage.'
  }
}
function guardRepeat(event: KeyboardEvent) {
  if (event.repeat && event.target instanceof HTMLButtonElement && ['Enter', ' '].includes(event.key)) event.preventDefault()
}
function refresh() {
  if (phase.value === 'home' && !busy.value) home(false)
}
onMounted(() => {
  home(false)
  window.addEventListener('focus', refresh)
})
onUnmounted(() => {
  generation++
  window.removeEventListener('focus', refresh)
})
</script>

<template>
  <section aria-labelledby="review-title" @keydown="guardRepeat">
    <h1 id="review-title" ref="heading" tabindex="-1">{{ phase === 'home' ? 'Review' : phase === 'done' ? 'Session finished' : 'Review · ' + (count + 1) + ' of ' + limit }}</h1>
    <div v-if="phase === 'home'" class="filters">
      <label>Language
        <select v-model="language" @change="home(false)">
          <option value="">All languages</option><option value="de">German</option><option value="es">Spanish</option><option value="en">English</option>
        </select>
      </label>
      <label>Session size
        <select v-model="limit"><option v-for="n in [10,20,50]" :key="n" :value="n">{{ n }} presentations</option></select>
      </label>
      <button class="secondary" :disabled="busy" @click="home()">Refresh</button>
    </div>
    <p role="status" :class="{ busy }">{{ busy ? (choices ? 'Saving rating…' : 'Loading queue…') : notice }}</p>
    <p v-if="error" role="alert">{{ error }} <button class="secondary" @click="load()">Reload queue</button></p>
    <article v-if="phase !== 'session' && data">
      <p class="complete" v-if="phase === 'done'">{{ count }} card presentations reviewed. {{ card ? 'Eligible cards remain.' : 'No more cards due right now.' }}</p>
      <div class="stats"><strong>{{ data.fresh }} new</strong><strong>{{ data.due }} due now</strong></div>
      <p v-if="!card && data.next">Next review {{ new Date(data.next).toLocaleString() }}. Refresh when due.</p>
      <p v-else-if="!card">No saved words for this selection. Save a dictionary entry to begin.</p>
      <button class="primary" v-if="card" :disabled="busy" @click="start">{{ phase === 'home' ? 'Start review' : 'Start another session' }}</button>
    </article>
    <article v-if="phase === 'session' && entry">
      <small><span class="badge language">{{ entry.language }}</span> <span class="badge">{{ entry.pos }}</span> Recall the English meaning</small>
      <h2><bdi :lang="entry.language">{{ entry.lemma }}</bdi></h2>
      <button class="primary" v-if="!choices" @click="reveal">Reveal answer</button>
      <template v-else>
        <h3 ref="answer" tabindex="-1">English meaning</h3>
        <ol>
          <li v-for="(sense, i) in entry.senses" :key="i">
            <small>{{ sense.tags.join(' · ') }}</small>
            <p v-for="(definition, j) in sense.definitions" :key="j">{{ definition }}</p>
            <p class="translation" v-for="(t, j) in sense.translations" :key="'t'+j">Translation · {{ t.word }} {{ t.sense }} {{ t.tags.join(' · ') }}</p>
          </li>
        </ol>
        <p class="translation" v-for="(t, i) in entry.translations" :key="i">Translation · {{ t.word }} {{ t.sense }} {{ t.tags.join(' · ') }}</p>
        <p>Selected “{{ entry.encountered }}” · {{ entry.tags.join(' · ') }}</p>
        <small v-for="analysis in entry.analyses" :key="analysis">{{ analysis }}</small>
        <small>{{ entry.attribution }} · CC BY-SA 4.0 · Selected fields · {{ entry.source }}</small>
        <h3>How did you recall it?</h3>
        <small>Intervals start when shown. Refresh them if you need more than 30 seconds.</small>
        <div class="ratings">
          <button v-for="choice in choices" :key="choice.grade" :data-rating="Rating[choice.grade]" :disabled="busy" @click="submit(choice.grade)">
            <strong>{{ Rating[choice.grade] }} · {{ choice.interval }}</strong>
            <small>{{ descriptions[choice.grade] }}</small>
          </button>
        </div>
        <button class="secondary" :disabled="busy" @click="reveal">Refresh intervals</button>
      </template>
    </article>
    <button v-if="phase !== 'home'" class="text" @click="home()">{{ phase === 'session' ? 'Exit session' : 'Return to Review' }}</button>
    <details v-if="phase === 'home'"><summary>Scheduling · FSRS-6.0</summary><pre>{{ license }}</pre></details>
  </section>
</template>

<style scoped>
h2 { font-size: clamp(1.6rem, 5vw, 2.15rem); margin: .7rem 0 1rem; }
h3 { margin-top: var(--space); }
small { display: block; }
.stats { margin-top: 0; }
.ratings { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--gap); margin: 1rem 0; }
@media (max-width: 48rem) {
  .ratings { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 26rem) {
  .ratings { grid-template-columns: 1fr; }
}
.ratings button { padding: .8rem .5rem; }
.ratings small { color: inherit; font-weight: 500; margin-top: .35rem; }
[data-rating="Again"]:enabled { --edge: var(--danger); background: var(--danger-bg); color: var(--danger); }
[data-rating="Hard"]:enabled { --edge: var(--warning); background: var(--warning-bg); color: var(--warning); }
[data-rating="Good"]:enabled { --edge: var(--success); background: var(--success-bg); color: var(--success); }
[data-rating="Easy"]:enabled { --edge: var(--sky-ink); background: var(--selected); color: var(--sky-ink); }
</style>
