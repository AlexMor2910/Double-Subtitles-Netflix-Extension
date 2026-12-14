<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, type ShallowRef } from 'vue'
import { getActiveCues } from '../services/SubtitleSynchronizer'
import { useLocalSubtitleTracks } from '../services/useLocalSubtitleTracks'
import type { VideoPlaybackState } from '../services/HTMLVideoAdapter'

const props = defineProps<{ playback: ShallowRef<VideoPlaybackState | null>, contentRevision?: ShallowRef<number> }>()
const { selections, load, swap, clear } = useLocalSubtitleTracks()
const enabled = ref(true)
const slots = [0, 1] as const
const playbackTime = computed(() => props.playback.value?.currentTime)

const captions = computed(() => {
  const time = playbackTime.value
  if (!enabled.value || time === undefined) return []

  return selections.value.map(({ loaded }) => ({
    language: loaded?.track.languageCode,
    cues: loaded ? getActiveCues(loaded.track, time) : [],
  }))
})

function chooseFile(slot: 0 | 1, event: Event): void {
  const input = event.currentTarget as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void load(slot, file)
}

watch(() => props.contentRevision?.value, clear, { flush: 'sync' })
onBeforeUnmount(clear)
</script>

<template>
  <details class="controls">
    <summary>Bilingual subtitles</summary>
    <div class="panel">
      <p v-if="playbackTime === undefined" role="status">Waiting for a video.</p>
      <div v-for="slot in slots" :key="slot" class="file">
        <label :for="'subtitle-file-' + slot">Track {{ slot + 1 }}</label>
        <input :id="'subtitle-file-' + slot" type="file" accept=".ttml,.dfxp,.xml" @change="chooseFile(slot, $event)" />
        <p v-if="selections[slot].loaded">{{ selections[slot].loaded.filename }} ({{ selections[slot].loaded.track.languageCode }})</p>
        <p v-if="selections[slot].error" role="alert">{{ selections[slot].error }}</p>
      </div>
      <div class="actions">
        <label><input v-model="enabled" type="checkbox" /> Show subtitles</label>
        <button type="button" @click="swap">Swap tracks</button>
        <button type="button" @click="clear">Clear tracks</button>
      </div>
    </div>
  </details>
  <div class="captions">
    <div v-for="(track, index) in captions" :key="index" :lang="track.language">
      <div v-for="(cue, cueIndex) in track.cues" :key="cueIndex" class="cue">
        <span dir="auto">{{ cue.text }}</span>
      </div>
    </div>
  </div>
</template>
