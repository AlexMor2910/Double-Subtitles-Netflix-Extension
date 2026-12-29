<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { Rating, type Grade } from 'ts-fsrs'
import ReviewFlashcard from './ReviewFlashcard.vue'
import license from '../../node_modules/ts-fsrs/LICENSE?raw'
import { grades, preview, queue, rate, ReviewError } from '../../src/services/review'

const descriptions = {
  [Rating.Again]: "I couldn't recall it.",
  [Rating.Hard]: 'I recalled it with difficulty.',
  [Rating.Good]: 'I recalled it correctly.',
  [Rating.Easy]: 'I recalled it effortlessly.',
}
defineEmits<{ vocabulary: [] }>()
const limits = [10, 20, 50]
const language = ref('')
const starting = ref(false)
const limit = ref(20)
const count = ref(0)
const reviewed = new Set<string>()
const ratings = ref({ [Rating.Again]: 0, [Rating.Hard]: 0, [Rating.Good]: 0, [Rating.Easy]: 0 })
const percent = computed(() => Math.round(count.value * 100 / limit.value))
const atLimit = computed(() => count.value >= limit.value)

function resetSession() {
  count.value = 0
  reviewed.clear()
  for (const grade of grades) ratings.value[grade] = 0
}
const data = shallowRef<Awaited<ReturnType<typeof queue>>>()
const card = computed(() => data.value?.item)
const entry = computed(() => card.value?.entry)
const choices = shallowRef<ReturnType<typeof preview>>()
const phase = ref<'home' | 'session' | 'done'>('home')
const busy = ref(false)
const error = ref('')
const notice = ref('')
const heading = ref<HTMLElement>()
const ratingHeading = ref<HTMLElement>()
const sessionError = ref<HTMLElement>()
const pending = ref<Grade>()
type Choice = ReturnType<typeof preview>[number]
let revealed = 0
let generation = 0

function explain(reason: unknown) {
  if (reason instanceof ReviewError) return reason.message
  if (reason instanceof Error && reason.name === 'VersionError') return 'Newer database detected. Update the extension.'
  return 'Storage or upgrade unavailable. Close other extension pages, check local storage and reload the queue.'
}

async function load(target: typeof phase.value | 'start' = phase.value, focus = true) {
  const token = ++generation
  starting.value = target === 'start'
  pending.value = undefined
  busy.value = true
  error.value = ''
  revealed = 0
  choices.value = undefined
  if (target !== 'start') {
    data.value = undefined
    phase.value = target
  }
  try {
    const result = await queue(language.value, Date.now())
    if (token !== generation) return
    data.value = result
    if (target === 'start') {
      phase.value = result.item ? 'session' : 'home'
      resetSession()
    }
    if (target === 'session' && (atLimit.value || !result.item)) phase.value = 'done'
  } catch (reason) {
    if (token === generation) {
      if (target === 'start') {
        resetSession()
        phase.value = 'home'
        data.value = undefined
        error.value = 'Could not start review. ' + explain(reason)
      } else error.value = explain(reason)
    }
  } finally {
    if (token === generation) {
      busy.value = false
      starting.value = false
      if (focus) void nextTick(() => {
        if (token === generation) heading.value?.focus()
      })
    }
  }
}

function home(focus = true) {
  resetSession()
  notice.value = ''
  void load('home', focus)
}
function start() {
  if (busy.value || !limits.includes(limit.value) || phase.value === 'session') return
  notice.value = ''
  void load('start')
}
function reveal(refresh = false) {
  if (busy.value || phase.value !== 'session' || !card.value || Boolean(choices.value) !== refresh) return
  error.value = ''
  try {
    const now = Date.now()
    choices.value = preview(card.value.review, now)
    revealed = now
    if (refresh) {
      notice.value = 'Intervals refreshed. Check the new intervals before rating.'
      ratingHeading.value?.focus()
    }
  } catch (reason) {
    if (refresh) notice.value = ''
    const retry = refresh ? 'Try Refresh intervals again.' : 'Try Reveal answer again.'
    error.value = reason instanceof ReviewError ? reason.message : 'Cannot calculate intervals. ' + retry
  }
}

async function submit(choice: Choice) {
  if (!card.value || !choices.value?.includes(choice) || busy.value || phase.value !== 'session' || atLimit.value) return
  const { grade } = choice
  const { intent } = card.value
  const { id, revision } = card.value.review
  const token = ++generation
  busy.value = true
  pending.value = grade
  ratingHeading.value?.focus()
  error.value = notice.value = ''
  try {
    const saved = await rate(id, revision, grade, revealed, intent)
    if (token !== generation) return
    reviewed.add(id)
    ratings.value[grade]++
    count.value++
    notice.value = 'Rating saved. Next review for this card ' + new Date(saved.at).toLocaleString()
    await load('session')
  } catch (reason) {
    if (token !== generation) return
    busy.value = false
    pending.value = undefined
    error.value = reason instanceof ReviewError ? reason.message : 'Rating could not be confirmed. Retry or reload the queue to check storage.'
    await nextTick()
    if (token === generation) sessionError.value?.focus()
  }
}
function handleKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
  const target = event.target
  if (event.repeat) {
    // Retain the native button repeat guard, including on the dashboard.
    if (target instanceof HTMLButtonElement && ['Enter', ' '].includes(event.key)) event.preventDefault()
    return
  }
  if (busy.value || phase.value !== 'session' || !card.value || !(target instanceof HTMLElement)) return
  if (event.key !== ' ' && !/^[1-4]$/.test(event.key)) return
  if (target.isContentEditable || target.closest('input, textarea, select, [contenteditable], button, a, summary, audio, video, [role]:not([role=status],[role=alert]), [inert]')) return
  if (document.querySelector('dialog[open], [aria-modal=true], [role=dialog]:not([hidden]), [role=alertdialog]:not([hidden])')) return
  if (event.key === ' ' && !choices.value) {
    event.preventDefault()
    reveal()
    return
  }
  if (!ratingHeading.value) return
  const choice = choices.value?.find(option => String(option.grade) === event.key)
  if (choice) void submit(choice)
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
  resetSession()
  data.value = undefined
  window.removeEventListener('focus', refresh)
})
</script>

<template>
  <section aria-labelledby="review-title" :tabindex="phase === 'session' ? -1 : undefined" @keydown="handleKey">
    <h1 id="review-title" ref="heading" tabindex="-1">
      <template v-if="phase === 'home'">Review vocabulary</template>
      <template v-else-if="phase === 'done'">{{ atLimit ? 'Session complete!' : "You're caught up!" }}</template>
      <template v-else>Review session<span v-if="card"> · Presentation {{ count + 1 }} of {{ limit }}</span></template>
    </h1>
    <div v-if="phase === 'session'" class="progress">
      <div>{{ count }} / {{ limit }} presentations completed · {{ percent }}% of session limit</div>
      <div class="track" role="progressbar" aria-label="Presentations completed" aria-valuemin="0"
        :aria-valuenow="count" :aria-valuemax="limit">
        <span :style="{ width: percent + '%' }"></span>
      </div>
    </div>
    <template v-if="phase === 'home'">
      <p>Practice new words and revisit them at spaced intervals to strengthen your memory.</p>
      <article class="setup">
        <div class="overview">
          <h2>Ready now</h2>
          <button class="secondary" :disabled="busy" @click="home()">Refresh</button>
        </div>
        <p role="status" :class="{ busy }">
          <template v-if="busy">{{ starting ? 'Starting review…' : 'Loading vocabulary…' }}</template>
          <template v-else-if="data && !data.hasVocabulary">No saved words yet. Save a dictionary entry to begin.</template>
          <template v-else-if="data && !card && data.next !== undefined">{{ data.due }} due now. Refresh at the next review time ({{ new Date(data.next).toLocaleString() }}).</template>
          <template v-else-if="data && !card">No saved words for this language. Try All languages.</template>
          <template v-else-if="data">{{ data.due + data.fresh }} available across all three groups</template>
        </p>
        <p v-if="error" role="alert">{{ error }} <button @click="home()">Retry</button></p>
        <dl v-if="data" class="stats">
          <div><dt>Due for review</dt><dd>{{ data.review }}</dd></div>
          <div><dt>Learning</dt><dd>{{ data.learning }}</dd></div>
          <div><dt>New words</dt><dd>{{ data.fresh }}</dd></div>
        </dl>
        <small v-if="data">Learning includes only learning and relearning cards due now.</small>
        <div class="filters">
          <label>Review language
            <select v-model="language" :disabled="starting" @change="home(false)">
              <option value="">All languages</option><option value="de">German</option><option value="es">Spanish</option><option value="en">English</option>
            </select>
          </label>
          <fieldset :disabled="starting" aria-describedby="limit-help">
            <legend>Session limit</legend>
            <div class="limits">
              <label v-for="n in limits" :key="n">
                <input v-model="limit" type="radio" name="limit" :value="n">{{ n }}
              </label>
            </div>
          </fieldset>
        </div>
        <small id="limit-help">Each card presentation counts toward the limit, including repeats.</small>
        <button v-if="card" class="primary" :disabled="busy" @click="start">{{ starting ? 'Starting review…' : 'Start review' }}</button>
        <button v-else-if="data" class="secondary" @click="$emit('vocabulary')">Open Saved vocabulary</button>
        <footer>FSRS-6 · 90% desired retention</footer>
      </article>
    </template>
    <template v-else>
      <p role="status" :class="{ busy }">{{ starting ? 'Starting review…' : pending ? 'Saving rating · ' + Rating[pending] + '…' : busy ? 'Loading queue…' : notice }}</p>
      <p v-if="error" ref="sessionError" tabindex="-1" role="alert">{{ error }} <button class="secondary" @click="load()">Reload queue</button></p>
    </template>
    <article v-if="phase === 'done' && data">
      <p class="complete">
        <template v-if="atLimit">Session limit reached. </template>
        {{ card ? 'Eligible cards remain.' : language ? 'No more cards are currently eligible for your selected language.' : 'No more cards are currently eligible across all languages.' }}
      </p>
      <dl class="stats">
        <div><dt>Presentations completed</dt><dd>{{ count }} / {{ limit }}</dd></div>
        <div><dt>Unique vocabulary entries reviewed</dt><dd>{{ reviewed.size }}</dd></div>
      </dl>
      <h2 id="breakdown">Rating breakdown</h2>
      <div v-if="count" class="track" aria-hidden="true">
        <span v-for="grade in grades" :key="grade" :data-grade="Rating[grade]" :style="{ flex: ratings[grade] + ' 0 0px' }"></span>
      </div>
      <dl class="distribution" aria-labelledby="breakdown">
        <div v-for="grade in grades" :key="grade" :data-grade="Rating[grade]">
          <dt>{{ Rating[grade] }}</dt><dd>{{ ratings[grade] }}</dd>
        </div>
      </dl>
      <h2>Available now</h2>
      <div class="stats"><strong>{{ data.fresh }} new</strong><strong>{{ data.due }} due now</strong></div>
      <p v-if="!card && data.next">Next review {{ new Date(data.next).toLocaleString() }}. Refresh when due.</p>
      <p v-else-if="!card">No saved words for this selection. Save a dictionary entry to begin.</p>
      <div class="actions">
        <button class="primary" @click="home()">Back to review dashboard</button>
        <button class="secondary" v-if="card" :disabled="busy" @click="start">Start another session</button>
      </div>
    </article>
    <template v-if="phase === 'session' && entry">
      <ReviewFlashcard :entry="entry" :shown="!!choices" @reveal="reveal()" />
      <article v-if="choices">
        <h3 ref="ratingHeading" tabindex="-1">How well did you remember?</h3>
        <small>Intervals start when shown. Refresh after 30 seconds. Use 1–4 when focus is outside controls in Review.</small>
        <div class="ratings">
          <button v-for="choice in choices" :key="choice.grade" :data-rating="Rating[choice.grade]" :disabled="busy"
            :aria-keyshortcuts="busy ? undefined : String(choice.grade)" @click="submit(choice)">
            <span>{{ Rating[choice.grade] }} <kbd v-if="!busy" aria-hidden="true">{{ choice.grade }}</kbd></span>
            <strong>{{ choice.interval }}</strong>
            <small>{{ descriptions[choice.grade] }}</small>
            <span v-if="pending === choice.grade">Saving…</span>
          </button>
        </div>
        <button class="secondary" :disabled="busy" @click="reveal(true)">Refresh intervals</button>
      </article>
    </template>
    <button v-if="phase === 'session'" class="text" @click="home()">Exit session</button>
    <details v-if="phase === 'home'"><summary>Scheduling · FSRS-6.0</summary><pre>{{ license }}</pre></details>
  </section>
</template>

<style scoped>
h1 span { font-size: 1rem; color: var(--muted); letter-spacing: normal; }
.progress { font-variant-numeric: tabular-nums; color: var(--sky-ink); font-weight: var(--bold); }
.track { display: flex; overflow: hidden; height: .7rem; background: var(--line); border-radius: var(--curve); margin-top: .4rem; }
.track span { background: var(--tone, var(--sky)); }
.distribution { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); gap: var(--gap); }
.distribution div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .4rem; border-inline-start: .3rem solid var(--tone); padding-inline: .6rem; }
.distribution dd { margin: 0; font-weight: var(--bold); }
[data-grade="Again"] { --tone: var(--danger); }
[data-grade="Hard"] { --tone: var(--warning); }
[data-grade="Good"] { --tone: var(--success); }
[data-grade="Easy"] { --tone: var(--sky); }
h2 { font-size: clamp(1.6rem, 5vw, 2.15rem); margin: .7rem 0 1rem; }
h3 { margin-top: var(--space); }
small { display: block; }
.stats { margin-top: 0; }
.setup .overview { margin-bottom: var(--space); }
.setup h2 { margin: 0; font-size: 1.32rem; }
.setup dd { color: var(--sky-ink); font-size: 2rem; }
.setup .filters { margin: var(--space) 0 .6rem; padding: 0; border: none; box-shadow: none; }
fieldset { flex: 1 1 14rem; min-width: 0; border: none; padding: 0; margin: 0; }
legend { padding: 0; margin-bottom: .35rem; font-size: .92rem; font-weight: var(--bold); }
.limits { display: flex; gap: .35rem; flex-wrap: wrap; }
.limits label { display: flex; flex: 1 1 4rem; align-items: center; justify-content: center;
  border: 2px solid var(--control-line); border-radius: var(--curve); padding: .58rem .25rem; cursor: pointer; font-size: 1rem; }
.limits input { margin: 0; width: auto; accent-color: var(--sky-ink); }
.limits label:has(:checked) { background: var(--selected); color: var(--sky-ink); border-color: currentColor; }
.limits label:focus-within { outline: var(--focus); outline-offset: 2px; }
.setup > button { width: 100%; margin-top: var(--space); }
.setup footer { text-align: center; margin-top: 1rem; }
.ratings { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--gap); margin: 1rem 0; }
@media (max-width: 48rem) {
  .ratings { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 26rem) {
  .ratings { grid-template-columns: 1fr; }
}
.ratings button { display: flex; flex-direction: column; align-items: center; gap: .4rem; padding: 1rem .5rem; }
.ratings strong { font-size: 1.35rem; font-variant-numeric: tabular-nums; }
.ratings button:enabled:hover { box-shadow: var(--depth) var(--edge), inset 0 0 0 1px currentColor; }
.ratings small { color: inherit; font-weight: 500; margin-top: .35rem; }
[data-rating="Again"]:enabled { --edge: var(--danger); background: var(--danger-bg); color: var(--danger); }
[data-rating="Hard"]:enabled { --edge: var(--warning); background: var(--warning-bg); color: var(--warning); }
[data-rating="Good"]:enabled { --edge: var(--success); background: var(--success-bg); color: var(--success); }
[data-rating="Easy"]:enabled { --edge: var(--sky-ink); background: var(--selected); color: var(--sky-ink); }
</style>
