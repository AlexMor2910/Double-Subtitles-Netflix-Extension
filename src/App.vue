<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import SubtitleOverlay from './components/SubtitleOverlay.vue'
import './components/subtitle-overlay.css'
import german from '../tests/fixtures/de.ttml?raw'
import spanish from '../tests/fixtures/es.ttml?raw'

const overlay = ref<InstanceType<typeof SubtitleOverlay>>()
const clock = { playback: shallowRef({ currentTime: 1.5, paused: true, seeking: false, ended: false, playbackRate: 1 }) }
const time = ref(1.5)
const duration = computed(() => overlay.value?.duration ?? 0)
watch(duration, end => { time.value = Math.min(time.value, end) })
watch(time, currentTime => { clock.playback.value = { ...clock.playback.value, currentTime } })

async function samples() {
  await Promise.all([
    overlay.value?.load(0, { name: 'de.ttml', text: async () => german }),
    overlay.value?.load(1, { name: 'es.ttml', text: async () => spanish }),
  ])
  time.value = 1.5
}
onMounted(samples)
</script>

<template>
  <main>
    <header><h1>LinguaScope</h1><span>Subtitle preview</span></header>
    <div class="stage">
      <svg class="scene" viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stop-color="#41588b"/><stop offset=".37" stop-color="#e79889"/><stop offset=".55" stop-color="#ffd692"/>
            <stop offset=".56" stop-color="#cc8e80"/><stop offset="1" stop-color="#202d48"/>
          </linearGradient>
        </defs>
        <path fill="url(#sky)" d="M0 0H1000V540H0z"/>
        <circle cx="377" cy="211" r="64" fill="#ffedb7"/>
        <path fill="#956780" d="M0 184L140 109 300 234 320 224 435 266 600 199 665 223 799 142 1000 220V297H0Z"/>
        <path fill="#50496d" d="M0 133L155 209 202 204 341 280 494 297 0 310ZM1000 93L799 196 732 187 611 270 467 298 1000 325Z"/>
        <path fill="#222f4e" d="M0 216L104 240 222 301 374 325 0 352ZM1000 144L841 249 747 267 684 311 562 333 1000 369Z"/>
        <path v-for="i in 22" :key="i" :d="'M'+(371 + Math.sin(i*21)*20)+' '+(298+i*5)+'h'+(Math.cos(i*2)*i*4)" stroke="#ffdda5" opacity=".65" stroke-width="2"/>
        <path fill="#101e32" d="M0 316L231 402 586 504 861 400 1000 325V540H0Z"/>
        <g v-for="i in 48" :key="'tree'+i" :transform="'translate('+(i%2 ? i*6 : 1000-i*6)+' '+(355+i*3)+') scale('+(1.4+Math.cos(i*45)*.6-i*.015)+')'">
          <path fill="#101e32" d="M0 -103L-12 -63H-7L-18 -39H-11L-24 -10H-3V25H3V-10H24L11 -39H18L7 -63H12Z"/>
        </g>
      </svg>
      <SubtitleOverlay ref="overlay" :playback="clock.playback" />
    </div>
    <div class="timeline">
      <label for="playback-time">Playback time</label>
      <input id="playback-time" :key="duration" v-model.number="time" type="range" min="0" :max="duration" step="any" :disabled="!duration" />
      <output for="playback-time">{{ time.toFixed(3) }} s</output>
    </div>
    <footer>
      <p>Open the subtitle menu in the top right to load files or change appearance. Preview settings last until reload.</p>
      <button @click="samples">Reload samples</button>
    </footer>
  </main>
</template>
