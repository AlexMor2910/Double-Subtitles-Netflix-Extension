<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, type ShallowRef } from 'vue'
import { getActiveCues } from '../services/SubtitleSynchronizer'
import { useLocalSubtitleTracks } from '../services/useLocalSubtitleTracks'
import type { VideoPlaybackState } from '../services/HTMLVideoAdapter'
import type { CaptionType, SubtitleProvider } from '../services/SubtitleProvider'

const props = defineProps<{
  playback: ShallowRef<VideoPlaybackState | null>
  contentRevision?: ShallowRef<number>
  contentId?: ShallowRef<string | null>
  provider?: SubtitleProvider
}>()
const { selections, catalog, load, select, setContent, swap, clear, dispose } = useLocalSubtitleTracks(props.provider)
const enabled = ref(true)
const slots = [0, 1] as const
const captionLabels: Record<CaptionType, string> = {
  regular: 'Subtitles',
  cc: 'CC',
  sdh: 'SDH',
  forced: 'Forced',
}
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

function chooseTrack(slot: 0 | 1, event: Event): void {
  void select(slot, (event.currentTarget as HTMLSelectElement).value)
}

watch(() => props.contentId?.value ?? null, setContent, { immediate: true, flush: 'sync' })
watch(() => props.contentRevision?.value, clear, { flush: 'sync' })
onBeforeUnmount(dispose)
</script>

<template>
  <details class="controls">
    <summary>Bilingual subtitles</summary>
    <div class="panel">
      <p v-if="playbackTime === undefined" role="status">Waiting for a video.</p>
      <template v-if="provider">
        <p v-if="catalog.loading" role="status">Discovering subtitle tracks…</p>
        <p v-else-if="catalog.error" role="alert">{{ catalog.error }}</p>
        <p v-else-if="!catalog.tracks.length" role="status">No catalog tracks available for this episode.</p>
      </template>
      <div v-for="slot in slots" :key="slot" class="file">
        <template v-if="provider">
          <label :for="'subtitle-track-' + slot">Track {{ slot + 1 }}</label>
          <select
            :id="'subtitle-track-' + slot"
            :value="selections[slot].selectedId ?? ''"
            :disabled="!catalog.tracks.length"
            @change="chooseTrack(slot, $event)"
          >
            <option value="">Choose a catalog track</option>
            <option v-for="track in catalog.tracks" :key="track.id" :value="track.id">
              {{ track.label }} ({{ track.languageCode }}) · {{ captionLabels[track.captionType] }}
            </option>
          </select>
        </template>
        <label :for="'subtitle-file-' + slot">{{ provider ? 'Load local file' : `Track ${slot + 1}` }}</label>
        <input :id="'subtitle-file-' + slot" type="file" accept=".ttml,.dfxp,.xml" @change="chooseFile(slot, $event)" />
        <p v-if="selections[slot].loading" role="status">Loading track {{ slot + 1 }}…</p>
        <p v-else-if="selections[slot].loaded && !selections[slot].selectedId">{{ selections[slot].loaded.filename }} ({{ selections[slot].loaded.track.languageCode }})</p>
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
