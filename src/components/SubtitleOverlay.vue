<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, type ShallowRef } from 'vue'
import { getActiveCues } from '../services/SubtitleSynchronizer'
import { useLocalSubtitleTracks } from '../services/useLocalSubtitleTracks'
import type { VideoPlaybackState } from '../services/HTMLVideoAdapter'
import type { CaptionType, SubtitleProvider } from '../services/SubtitleProvider'
import { rejectionCounts } from '../services/SubtitleObservation'
import type { panelState } from '../services/ObserverDiagnostics'

const props = defineProps<{
  playback: ShallowRef<VideoPlaybackState | null>
  contentRevision?: ShallowRef<number>
  contentId?: ShallowRef<string | null>
  provider?: SubtitleProvider
  observing?: ShallowRef<boolean>
  diagnostics?: ReturnType<typeof panelState>
  toggleObservation?: (enabled: boolean) => void
  report?: (event: 'one track synchronized' | 'two tracks synchronized') => void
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
watch(() => captions.value.filter(track => track.cues.length > 0).length, count => {
  if (count) props.report?.(count === 1 ? 'one track synchronized' : 'two tracks synchronized')
})
onBeforeUnmount(dispose)
</script>

<template>
  <details class="controls">
    <summary>Bilingual subtitles</summary>
    <div class="panel">
      <label v-if="observing">
        <input type="checkbox" :checked="observing.value" @change="toggleObservation?.(($event.target as HTMLInputElement).checked)" />
        Observe Netflix subtitles (DevTools required)
      </label>
      <dl v-if="diagnostics && observing" class="diagnostics">
        <dt>DevTools</dt><dd>{{ diagnostics.connected ? 'Connected' : 'Disconnected' }}</dd>
        <dt>Observer</dt><dd>{{ diagnostics.failed ? 'Failed' : diagnostics.initialized ? 'Listening' : observing.value ? 'Waiting' : 'Idle' }}</dd>
        <dt>Observation</dt><dd>{{ !observing.value ? 'Off' : diagnostics.confirmed ? 'Enabled' : 'Pending' }}</dd>
        <dt>Completed requests</dt><dd>{{ diagnostics.counts['request completed'] }}</dd>
        <dt>Policy checks</dt><dd>{{ diagnostics.counts['policy checked'] }}</dd>
        <dt>Candidate responses</dt><dd>{{ diagnostics.counts['response matched'] }}</dd>
        <dt>Context rejections</dt><dd>{{ diagnostics.counts['context rejected'] }}</dd>
        <dt>Unavailable bodies</dt><dd>{{ diagnostics.counts['body unavailable'] }}</dd>
        <dt>Unidentified tracks</dt><dd>{{ diagnostics.counts['track unidentified'] }}</dd>
        <dt>Parsing failures</dt><dd>{{ diagnostics.parseFailures + diagnostics.counts['metadata parse failed'] }}</dd>
        <dt>Observer errors</dt><dd>{{ diagnostics.counts['observation failed'] }}</dd>
        <dt>Declined registrations</dt><dd>{{ diagnostics.counts['registration declined'] }}</dd>
        <dt>Registered tracks</dt><dd>{{ diagnostics.registered }}</dd>
        <template v-for="(_, reason) in rejectionCounts" :key="reason">
          <dt>{{ reason }}</dt><dd>{{ diagnostics.counts[reason] }}</dd>
        </template>
      </dl>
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
