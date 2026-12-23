<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, type ShallowRef } from 'vue'
import WordCue from './WordCue.vue'
import DictionaryPanel from './DictionaryPanel.vue'
import { useInteraction, type Interaction } from '../services/interaction'
import { useWordLookup, type WordDictionary } from '../services/wordLookup'
import { sourceLocale, wordSegmenter, type SubtitleSegment } from '../services/wordSegments'
import type { SubtitleCue } from '../types/subtitles'
import AppearanceControls from './AppearanceControls.vue'
import { useCaptionFit } from '../services/captionFit'
import { slots as appearanceSlots, useAppearance, type AppearanceStore, type PreferenceStore } from '../services/appearance'
import { useOverlayShortcuts } from '../services/overlayShortcuts'
import { useControlPosition } from '../services/useControlPosition'
import { getActiveCues } from '../services/SubtitleSynchronizer'
import { useLocalSubtitleTracks } from '../services/useLocalSubtitleTracks'
import type { VideoPlaybackState } from '../services/HTMLVideoAdapter'
import type { CaptionType, SubtitleProvider } from '../services/SubtitleProvider'
import { rejectionCounts } from '../services/SubtitleObservation'
import type { panelState } from '../services/ObserverDiagnostics'

const props = defineProps<{
  playback: ShallowRef<VideoPlaybackState | null>
  player?: ShallowRef<{ pause(): boolean } | null>
  dictionary?: WordDictionary
  openOptions?: (event: MouseEvent) => Promise<void>
  interactionStore?: PreferenceStore<Interaction>
  contentRevision?: ShallowRef<number>
  contentId?: ShallowRef<string | null>
  store?: AppearanceStore
  provider?: SubtitleProvider
  observing?: ShallowRef<boolean>
  diagnostics?: ReturnType<typeof panelState>
  toggleObservation?: (enabled: boolean) => void
  report?: (event: 'one track synchronized' | 'two tracks synchronized') => void
}>()
const { selections, catalog, load, select, setContent, swap, clear, dispose } = useLocalSubtitleTracks(props.provider)
const enabled = ref(true)
const expanded = ref(false)
const editing = ref(false)
const openingOptions = ref(false)
const optionsFailed = ref(false)

async function showOptions(event: MouseEvent) {
  if (!props.openOptions || openingOptions.value) return
  openingOptions.value = true
  optionsFailed.value = false
  try {
    await props.openOptions(event)
  } catch {
    optionsFailed.value = true
  } finally {
    openingOptions.value = false
  }
}

const panel = ref<HTMLElement | null>(null)
const { appearance, reset, unavailable } = useAppearance(props.store)
const { viewport, keyboard, start, move, end, key: moveKey, blur, toggleKeyboard } = useControlPosition(panel, appearance)
const { preferences: interaction, unavailable: interactionUnavailable } = useInteraction(props.interactionStore)
const { selection, request, close } = useWordLookup()
const pauseFailed = ref(false)
const lowerLanguage = computed(() => selections.value[1].loaded?.track.languageCode)
const segmentationMessage = computed(() => {
  if (!interaction.value.enabled || !selections.value[1].loaded) return
  if (!sourceLocale(lowerLanguage.value)) return 'Unknown lower track language. Word lookup is disabled.'
  if (!wordSegmenter(lowerLanguage.value)) return 'Word segmentation is unavailable for this language.'
})
const area = useCaptionFit(appearance)
const captionStyle = computed(() => {
  const { position, spacing, background, opacity } = appearance.value
  const alpha = Math.round(opacity * 255 / 100).toString(16).padStart(2, '0')
  return { '--lift': position + '%', '--gap': spacing + 'px', '--back': background + alpha }
})
useOverlayShortcuts(panel, () => !!props.playback.value && props.contentId?.value !== null, swap, enabled, expanded)

// The standalone timeline uses the same load path and derives its length from parsed cues.
const duration = computed(() => selections.value.reduce((end, selection) =>
  selection.loaded?.track.cues.reduce((max, cue) => Math.max(max, cue.endTime), end) ?? end, 0))
defineExpose({ load, duration })
const slots = [0, 1] as const
const captionLabels: Record<CaptionType, string> = {
  regular: 'Subtitles',
  cc: 'CC',
  sdh: 'SDH',
  forced: 'Forced',
}
const playbackTime = computed(() => props.playback.value?.currentTime)

// Keep overlapping cues stable when a sibling expires, even for repeated XML IDs.
const cueKeys = new WeakMap<SubtitleCue, symbol>()
function cueKey(cue: SubtitleCue) {
  let key = cueKeys.get(cue)
  if (!key) {
    key = Symbol()
    cueKeys.set(cue, key)
  }
  return key
}

const captions = computed(() => {
  const time = playbackTime.value
  if (!enabled.value || time === undefined) return []

  return selections.value.map(({ loaded }) => ({
    language: loaded?.track.languageCode,
    cues: loaded ? getActiveCues(loaded.track, time) : [],
  }))
})

function pick(cue: SubtitleCue, part: SubtitleSegment) {
  const state = props.playback.value
  if (!state || state.seeking || !interaction.value.enabled || !captions.value[1]?.cues.includes(cue)) return
  pauseFailed.value = false
  if (interaction.value.pause && !state.paused && !state.ended) {
    try {
      pauseFailed.value = !props.player?.value?.pause()
    } catch {
      pauseFailed.value = true
    }
  }
  void request(cue, part, lowerLanguage.value, props.dictionary)
}

function dismiss() {
  area.value?.querySelector<HTMLElement>('.subtitle-word[aria-pressed=true]')?.focus({ preventScroll: true })
  close()
}

watch(() => !!selection.value, (active, _, cleanup) => {
  if (!active) return
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
    const root = panel.value?.getRootNode()
    const target = root instanceof ShadowRoot && event.target === root.host ? root.activeElement : event.target
    if (target instanceof Element && (target.closest('input, textarea, select, [contenteditable]') || panel.value?.contains(target))) return
    event.stopPropagation()
    event.preventDefault()
    dismiss()
  }
  window.addEventListener('keydown', escape, true)
  cleanup(() => window.removeEventListener('keydown', escape, true))
})
watch([enabled, () => interaction.value.enabled, () => selections.value[1], () => props.player?.value,
  () => props.contentId?.value, () => props.contentRevision?.value, () => props.dictionary], close, { flush: 'sync' })
watch(() => props.playback.value, (state, previous) => {
  const cue = selection.value?.cue
  if (cue && (!state || state.seeking || state.ended || (previous?.paused && !state.paused)
    || state.currentTime < cue.startTime || state.currentTime >= cue.endTime)) close()
}, { flush: 'sync' })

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
  <div ref="viewport" class="control-viewport" aria-hidden="true"></div>
  <aside ref="panel" class="controls" :class="{ expanded }" aria-label="LinguaScope">
    <div class="toolbar" @pointerdown="start" @pointermove="move" @pointerup="end" @pointercancel="end" @lostpointercapture="end" @click.self.stop>
      <button type="button" class="grip" aria-label="Move subtitle controls" aria-describedby="move-help"
        title="Drag to move, or press Enter and use arrow keys" :aria-pressed="keyboard" @keydown="moveKey" @blur="blur" @click.stop="!$event.detail && toggleKeyboard()">
        <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden="true">
          <circle v-for="n in 6" :key="n" :cx="n % 2 ? 4 : 10" :cy="4 + Math.floor((n-1)/2)*6" r="1.7" />
        </svg>
        <span id="move-help" class="sr">Enter or Space to move. Use arrows, then Enter or Space to save, or Escape to cancel.</span>
      </button>
      <button class="brand" aria-label="Bilingual subtitles" title="Bilingual subtitles · Ctrl+Alt+Shift+3" :aria-expanded="expanded" @click="expanded = !expanded">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="4"/><path d="M6 11h5m2 0h5M6 15h12"/>
        </svg>
        <span v-if="expanded">LinguaScope</span>
        <span aria-hidden="true">{{ expanded ? '−' : '+' }}</span>
      </button>
      <button class="quick" aria-label="Swap tracks" title="Swap tracks · Ctrl+Alt+Shift+1" @click="swap"><span class="sr">Swap tracks</span></button>
      <button class="quick visibility" aria-label="Show subtitles" :aria-pressed="enabled" :title="(enabled ? 'Hide' : 'Show') + ' subtitles · Ctrl+Alt+Shift+2'" @click="enabled = !enabled">{{ enabled ? 'On' : 'Off' }}</button>
      <button v-if="openOptions" type="button" class="options-gear" aria-label="Open extension options" title="Open extension options"
        :disabled="openingOptions" @pointerdown.stop @click.stop="showOptions">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
          <path d="M10 2h4l.7 3 2.2 1.3L20 5.5l2 3.4-2.2 2.1v2l2.2 2.1-2 3.4-3.1-.8-2.2 1.3-.7 3h-4l-.7-3-2.2-1.3-3.1.8-2-3.4L4.2 13v-2L2 8.9l2-3.4 3.1.8L9.3 5Z"/>
          <circle cx="12" cy="12" r="3.5"/>
        </svg>
      </button>
    </div>
    <p v-if="optionsFailed" class="options-error" role="alert">Unable to open extension options. Please try again.</p>
    <div v-show="expanded" class="panel">
      <div class="tabs">
        <button :aria-pressed="!editing" @click="editing = false">Tracks</button>
        <button :aria-pressed="editing" @click="editing = true">Appearance</button>
      </div>
      <div v-show="!editing" class="tracks">
        <label v-if="observing">
          <input type="checkbox" :checked="observing.value" @change="toggleObservation?.(($event.target as HTMLInputElement).checked)" />
          Observe Netflix subtitles (DevTools required)
        </label>
        <p v-if="playbackTime === undefined" role="status">Waiting for a video.</p>
        <template v-if="provider">
          <p v-if="catalog.loading" role="status">Discovering subtitle tracks…</p>
          <p v-else-if="catalog.error" role="alert">{{ catalog.error }}</p>
          <p v-else-if="!catalog.tracks.length" role="status">No catalog tracks available for this episode.</p>
        </template>
        <div v-for="slot in slots" :key="slot" class="file">
          <template v-if="provider">
            <label :for="'subtitle-track-' + slot">Track {{ slot + 1 }} · {{ slot ? 'Secondary' : 'Primary' }}</label>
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
          <label class="upload">
            {{ provider ? 'Load local file' : slot ? 'Secondary · Load local file' : 'Primary · Load local file' }}
            <input :id="'subtitle-file-' + slot" class="sr" type="file" :aria-label="(slot ? 'Secondary' : 'Primary') + ' · Load local file'" accept=".ttml,.dfxp,.xml" @change="chooseFile(slot, $event)" />
          </label>
          <p v-if="selections[slot].loading" role="status">Loading track {{ slot + 1 }}…</p>
          <p v-else-if="selections[slot].loaded && !selections[slot].selectedId">{{ selections[slot].loaded.filename }} ({{ selections[slot].loaded.track.languageCode }})</p>
          <p v-if="selections[slot].error" role="alert">{{ selections[slot].error }}</p>
        </div>
        <div class="actions">
          <label><input v-model="enabled" type="checkbox" /> Show subtitles</label>
          <button type="button" @click="clear">Clear tracks</button>
        </div>
        <details v-if="diagnostics && observing">
          <summary>Observation diagnostics</summary>
          <dl class="diagnostics">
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
        </details>
        <fieldset class="interaction">
          <legend>Word lookup</legend>
          <label><input v-model="interaction.enabled" type="checkbox" /> Enable interactive subtitles</label>
          <label><input v-model="interaction.pause" type="checkbox" :disabled="!interaction.enabled" /> Pause playback on word selection</label>
          <p v-if="segmentationMessage" role="status">{{ segmentationMessage }}</p>
          <p v-else-if="interaction.enabled">{{ dictionary?.attribution ?? 'Dictionary data is not yet available in this build.' }}</p>
        </fieldset>
      </div>
      <AppearanceControls v-if="editing" v-model="appearance" @reset="reset" />
      <p v-if="unavailable || interactionUnavailable" role="status">Storage unavailable. Changes may only last for this page.</p>
    </div>
  </aside>
  <div ref="area" class="captions" :style="captionStyle">
    <div class="caption-group">
      <template v-for="(key, index) in appearanceSlots" :key="key">
        <div v-if="captions[index]?.cues.length" :class="['track', key]" :lang="captions[index]?.language"
          :style="{ '--size': appearance[key].size + 'px', color: appearance[key].color, fontWeight: appearance[key].weight }">
          <div v-for="cue in captions[index]?.cues" :key="cueKey(cue)" class="cue">
            <WordCue v-if="index === 1 && interaction.enabled && !segmentationMessage" :cue="cue" :language="lowerLanguage"
              :selected="selection?.cue === cue ? selection.segment.start : undefined" @pick="pick(cue, $event)" />
            <span v-else dir="auto">{{ cue.text }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
  <DictionaryPanel v-if="selection" :area="area" @outside="close" :selection="selection" :attribution="dictionary?.attribution"
    :pause-failed="pauseFailed" @close="dismiss" />
</template>
