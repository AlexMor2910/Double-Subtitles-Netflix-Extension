<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { getActiveCues } from './services/SubtitleSynchronizer'
import { parseTTML } from './services/TTMLParser'
import type { SubtitleTrack } from './types/subtitles'

interface TrackSlot {
  label: string
  track: SubtitleTrack | null
  error: string
  revision: number
}

const slots = reactive<TrackSlot[]>([
  { label: 'Track 1', track: null, error: '', revision: 0 },
  { label: 'Track 2', track: null, error: '', revision: 0 },
])

const currentTime = ref(0)
const duration = computed(() => slots.reduce(
  (latest, slot) => slot.track?.cues.reduce((end, cue) => Math.max(end, cue.endTime), latest) ?? latest,
  0,
))

const previews = computed(() => slots.map(slot => ({
  ...slot,
  activeCues: slot.track ? getActiveCues(slot.track, currentTime.value) : [],
})))

async function loadTrack(slot: TrackSlot, event: Event): Promise<void> {
  const input = event.currentTarget as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const revision = ++slot.revision
  slot.error = ''
  try {
    const track = parseTTML(await file.text())
    if (slot.revision === revision) slot.track = track
  } catch (error) {
    if (slot.revision === revision) {
      slot.track = null
      slot.error = error instanceof Error ? error.message : 'Could not read the subtitle file.'
    }
  } finally {
    if (slot.revision === revision) {
      currentTime.value = Math.min(currentTime.value, duration.value)
      input.value = ''
    }
  }
}
</script>

<template>
  <main>
    <h1>Bilingual subtitle preview</h1>
    <div class="timeline">
      <label for="playback-time">Playback time</label>
      <output for="playback-time">{{ currentTime.toFixed(3) }} s</output>
      <input
        id="playback-time"
        v-model.number="currentTime"
        type="range"
        min="0"
        :max="duration"
        step="any"
        :disabled="duration === 0"
      />
    </div>
    <div class="tracks">
      <section v-for="(slot, index) in slots" :key="slot.label">
        <label :for="'track-' + index">{{ slot.label }}</label>
        <input :id="'track-' + index" type="file" accept=".ttml,.xml,.dfxp" @change="loadTrack(slot, $event)" />
        <p v-if="slot.error" role="alert">{{ slot.error }}</p>
        <template v-if="slot.track">
          <p class="language">{{ slot.track.languageCode }}</p>
          <div class="subtitles" :lang="slot.track.languageCode" dir="auto">
            <p v-for="(cue, cueIndex) in previews[index]?.activeCues" :key="cueIndex">{{ cue.text }}</p>
          </div>
        </template>
      </section>
    </div>
  </main>
</template>
