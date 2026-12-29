<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { transaction, read } from '../../src/services/vocabularyStore'
import { createBackupExporter, type BackupArtifact } from '../../src/services/backupExport'
import { requestBackupDownload } from '../../src/services/backupDownload'
import { inspectBackup } from '../../src/services/backupInspect'
import { createRecoveryPreview, type RecoveryPlan, type RecoveryPolicy } from '../../src/services/backupRecovery'
import { problem, type Service } from './backupMessages'

const emit = defineEmits<{ execute: [service: Service, token: Parameters<Service['execute']>[0]] }>()
const prepare = createBackupExporter()
const artifact = shallowRef<BackupArtifact>()
const counts = ref('Loading counts…')
const busy = ref('')
const note = ref('')
const error = ref('')
const feedback = ref<HTMLElement>()
const fileSummary = ref<HTMLElement>()
const planSummary = ref<HTMLElement>()
const confirmation = ref<HTMLElement>()
const incoming = shallowRef<File>()
const inspected = shallowRef<Awaited<ReturnType<typeof inspectBackup>>>()
const summary = computed(() => inspected.value?.summary)
const policy = ref<RecoveryPolicy>('merge')
const plan = shallowRef<RecoveryPlan>()
const impact = computed(() => plan.value?.counts)
const safety = shallowRef<Awaited<ReturnType<Service['prepareSafety']>>>()
const reopened = shallowRef<File>()
type Step = 'prepare' | 'download' | 'reopen' | 'possession' | 'confirm' | 'execute'
const step = ref<Step>('prepare')
let receipt: Awaited<ReturnType<Service['reopenSafety']>> | undefined
let token: Parameters<Service['execute']>[0] | undefined
let service: Service | undefined
let generation = 0
let reads = 0

async function refresh() {
  if (busy.value) return
  const id = ++reads
  counts.value = 'Loading counts…'
  try {
    const [words, reviews] = await transaction('readonly', (a, b) => Promise.all([read(a.count()), read(b.count())]))
    if (id === reads) counts.value = (words !== reviews ? 'Inconsistent counts. ' : !words ? 'Empty. ' : '') +
      words + ' vocabulary entries · ' + reviews + ' reviews'
  } catch {
    if (id === reads) counts.value = 'Counts unavailable. Close older pages and refresh.'
  }
}
onMounted(() => {
  void refresh()
  window.addEventListener('focus', refresh)
})
onBeforeUnmount(() => {
  generation++
  reads++
  service?.dispose()
  window.removeEventListener('focus', refresh)
})

function discard() {
  service?.dispose()
  service = receipt = token = undefined
  plan.value = safety.value = reopened.value = undefined
  step.value = 'prepare'
}

function reset(file?: File) {
  generation++
  discard()
  busy.value = note.value = error.value = ''
  incoming.value = file
  inspected.value = undefined
  policy.value = 'merge'
}

function choose(event: Event, safetyFile = false) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || busy.value) return
  if (safetyFile) reopened.value = file
  else reset(file)
}

function change(mode: RecoveryPolicy) {
  if (busy.value || mode === policy.value) return
  discard()
  policy.value = mode
  note.value = error.value = ''
}

async function run(label: string, success: string, work: (stage: (value: string) => void) => Promise<void>, recovery = false) {
  if (busy.value) return
  const id = ++generation
  busy.value = label
  note.value = error.value = ''
  try {
    await work(value => { if (generation === id) busy.value = label + ' · ' + value })
    if (generation === id) note.value = recovery && plan.value?.blocked ? 'Safe merge blocked by UUID ownership.' : success
  } catch (cause) {
    if (generation !== id) return
    if (recovery) discard()
    error.value = problem(cause)
  } finally {
    if (generation === id) {
      busy.value = ''
      await nextTick()
      if (generation !== id) return
      const target = error.value ? feedback : label === 'Inspecting backup' ? fileSummary
        : recovery ? (label === 'Checking current and incoming data' ? planSummary : confirmation)
        : feedback
      target.value?.focus()
    }
  }
}

function exportBackup() {
  return run('Preparing backup', 'Backup ready for download.', async stage => {
    artifact.value = undefined
    const id = generation
    const data = await prepare(stage)
    if (generation === id) artifact.value = data
  })
}
function download() {
  return run('Requesting download', 'Download requested. Keep the file and reopen it to check it.', async () => {
    requestBackupDownload(artifact.value!)
  })
}
function inspect() {
  return run('Inspecting backup', 'Inspection complete. Review the file summary.', async stage => {
    discard()
    inspected.value = undefined
    policy.value = 'merge'
    const id = generation
    const data = await inspectBackup(incoming.value!, stage)
    if (generation === id) inspected.value = data
  })
}
function preview() {
  return run('Checking current and incoming data', 'Preview ready. Review the impact before confirming.', async () => {
    discard()
    const owner = service = createRecoveryPreview()
    const data = await owner.plan(inspected.value!.backup, policy.value)
    if (owner !== service) return
    plan.value = data
    step.value = data.policy === 'merge' ? 'confirm' : 'prepare'
  }, true)
}

const actions = {
  prepare: ['Preparing and inspecting safety backup', 'Safety backup ready.'],
  download: ['Checking data before download', 'Download requested. Choose the downloaded safety file.'],
  reopen: ['Verifying safety file', 'Safety file matches.'],
  possession: ['Rechecking current data', 'Possession acknowledged. Review the permanent impact.'],
  confirm: ['Checking confirmation', 'Confirmed. Execution still requires a separate action.'],
} as const

function advance() {
  const owner = service
  const current = plan.value
  const action = step.value
  if (!owner || !current || current.blocked || busy.value) return
  if (action === 'execute') {
    if (!token) return
    service = undefined
    busy.value = 'Starting recovery'
    emit('execute', owner, token)
    return
  }
  const [label, success] = actions[action]
  return run(label, success, async () => {
    switch (action) {
      case 'prepare': {
        const data = await owner.prepareSafety(current)
        if (service !== owner) return
        safety.value = data
        step.value = 'download'
        break
      }
      case 'download':
        await owner.requestSafetyDownload(current)
        if (service === owner) step.value = 'reopen'
        break
      case 'reopen': {
        const proof = await owner.reopenSafety(current, reopened.value!)
        if (service !== owner) return
        receipt = proof
        reopened.value = undefined
        step.value = 'possession'
        break
      }
      case 'possession':
        await owner.confirmPossession(current, receipt!)
        if (service === owner) step.value = 'confirm'
        break
      case 'confirm': {
        const auth = current.policy === 'merge' ? await owner.confirmMerge(current)
          : await owner.confirmReplacement(current, receipt!)
        if (service !== owner) return
        token = auth
        step.value = 'execute'
      }
    }
  }, true)
}
const stepLabel = computed(() => policy.value === 'merge'
  ? step.value === 'execute' ? 'Apply merge' : 'Confirm safe merge'
  : ({
    prepare: '1. Prepare safety backup',
    download: '2. Download safety backup',
    reopen: '3. Verify reopened file',
    possession: '4. I have the safety backup',
    confirm: '5. Confirm permanent replacement',
    execute: '6. Replace learning data',
  })[step.value])
</script>

<template>
  <section aria-labelledby="backup-title" class="backup">
    <h1 id="backup-title">Backup &amp; recovery</h1>
    <p>Move saved vocabulary and FSRS progress using local files. Nothing is uploaded.
      Dictionary packs, settings, subtitle captures and viewing history are excluded.</p>
    <p class="warning">Keep unencrypted JSON private. SHA-256 detects corruption but cannot authenticate the source.
      Keep a usable backup before upgrades when available. Older builds may fail to open database v3.
      Downgrades are unsupported.</p>
    <div class="feedback" ref="feedback" tabindex="-1" v-show="busy || note || error">
      <p role="status" :class="{ busy }">{{ busy || note }}</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <button v-if="busy.startsWith('Inspecting backup')" @click="reset()">Discard inspection</button>
    </div>
    <fieldset :disabled="!!busy" class="workflow">
      <article>
        <h2>Export your learning data</h2>
        <p role="status" class="busy">{{ counts }}</p>
        <p>Counts and prepared files are snapshots. Changes after reading are excluded. Empty backups are valid.</p>
        <div class="actions">
          <button @click="refresh">Refresh counts</button>
          <button class="primary" @click="exportBackup">Prepare backup</button>
        </div>
        <div v-if="artifact">
          <h3>Prepared snapshot</h3>
          <p>{{ artifact.filename }} · {{ artifact.bytes }} bytes · {{ artifact.createdAt }}</p>
          <p>{{ artifact.entries }} vocabulary entries · {{ artifact.reviews }} reviews</p>
          <button class="primary" @click="download">Download backup</button>
        </div>
      </article>
      <article>
        <h2>Restore from backup</h2>
        <label>Incoming backup
          <input type="file" accept=".json,application/json" @change="choose($event)">
        </label>
        <p v-if="incoming">Selected <bdi>{{ incoming.name.slice(0, 160) }}</bdi></p>
        <div class="actions">
          <button class="primary" :disabled="!incoming" @click="inspect">Inspect backup</button>
          <button v-if="incoming" @click="reset()">Clear selection</button>
        </div>
        <template v-if="summary">
          <h3 ref="fileSummary" tabindex="-1">Compatible · integrity verified</h3>
          <p>{{ summary.format }} v{{ summary.formatVersion }} · {{ summary.createdAt }} · {{ summary.bytes }} bytes</p>
          <p>{{ summary.entries }} vocabulary entries · {{ summary.reviews }} reviews</p>
          <p>Origin unauthenticated. SHA-256 <code>{{ summary.digest }}</code></p>
          <fieldset>
            <legend>Recovery method</legend>
            <label><input type="radio" name="method" :checked="policy === 'merge'" @change="change('merge')">
              Safe merge · keep current pairs and add only independent new pairs.
              A UUID owned by another identity blocks the entire merge.</label>
            <label><input type="radio" name="method" :checked="policy === 'replace'" @change="change('replace')">
              Complete replacement (advanced) · restore exact incoming pairs, overwrite schedules and remove current-only data.</label>
          </fieldset>
          <button v-if="!plan" class="primary" @click="preview">Preview recovery</button>
          <template v-if="impact && plan">
            <h3 ref="planSummary" tabindex="-1">{{ plan.policy === 'merge' ? 'Safe merge' : 'Complete replacement' }} preview</h3>
            <p>Valid for up to ten minutes. Changes require a fresh preview.</p>
            <dl class="stats">
              <div v-for="(count, label) in { Current: impact.current, Incoming: impact.incoming,
                Identical: impact.identical, New: impact.new, Conflicting: impact.conflicting,
                Retained: impact.retained, Inserted: impact.inserted, Removed: impact.removed,
                Changed: impact.changed, 'Expected final': impact.final }" :key="label">
                <dt>{{ label }} pairs</dt><dd>{{ count }}</dd>
              </div>
            </dl>
            <p>Conflict reasons overlap. Same UUID with different identity ({{ impact.reasons.uuid }}),
              same identity with different UUID ({{ impact.reasons.identity }}),
              crossed owners ({{ impact.reasons.crossed }}), divergent vocabulary ({{ impact.reasons.vocabulary }})
              or reviews ({{ impact.reasons.review }}). Merge keeps current pairs without remapping,
              timestamp preference, blending or rebuilding schedules.</p>
            <p v-if="impact.noOp" class="count">No changes expected. Validation still applies.</p>
            <template v-if="plan.policy === 'replace'">
              <p class="warning">An empty replacement clears all learning data. Always keep a safety backup.
                Download requests can be blocked. If no file arrives, cancel and preview again.
                Reopening demonstrates possession only. Storage location and durability cannot be verified.</p>
              <p v-if="safety">Safety backup · {{ safety.createdAt }} · {{ safety.bytes }} bytes · SHA-256
                <code>{{ safety.digest }}</code></p>
              <label v-if="step === 'reopen'">3. Choose the downloaded safety backup
                <input type="file" accept=".json,application/json" @change="choose($event, true)">
                <bdi>{{ reopened?.name.slice(0, 160) }}</bdi>
              </label>
              <p v-if="step === 'confirm' || step === 'execute'">Safety file verified and possession acknowledged.</p>
              <p class="warning"><strong>Permanent replacement · remove {{ impact.removed }}, overwrite {{ impact.changed }},
                insert {{ impact.inserted }}, leave {{ impact.final }} pairs. No undo.</strong></p>
            </template>
            <p v-else-if="plan.blocked" role="alert"><strong>Safe merge blocked. Of {{ impact.conflicting }} conflicting pairs,
              {{ impact.reasons.uuid }} use a UUID owned by another identity, including crossed owners.
              Nothing will be imported, even independent additions. Choose a different backup.</strong></p>
            <p v-else><strong>Add {{ impact.inserted }} pairs, preserve current data for {{ impact.conflicting }}
              conflicts and remove nothing.</strong></p>
            <p ref="confirmation" tabindex="-1" v-if="!plan.blocked && step !== 'prepare'">{{ step === 'execute' ? 'Confirmed. Check the impact above before proceeding.' : 'Complete each step separately.' }}</p>
            <div class="actions" :key="step">
              <button @click="reset()">Cancel recovery</button>
              <button v-if="!plan.blocked" :disabled="step === 'reopen' && !reopened"
                :class="policy === 'replace' && ['confirm','execute'].includes(step) ? 'remove' : 'primary'"
                @click="$event.detail < 2 && advance()">{{ stepLabel }}</button>
            </div>
          </template>
        </template>
      </article>
    </fieldset>
  </section>
</template>

<style scoped>
fieldset { min-inline-size: 0; border: 0; padding: 0; margin: 0; }
label, legend { display: block; margin-bottom: var(--gap); }
legend { font-weight: var(--bold); }
input[type=file] { display: block; width: 100%; margin-top: .4rem; }
h3 { margin-top: var(--space); }
.warning { color: var(--warning); background: var(--warning-bg); padding: .85rem; border-radius: var(--curve); }
.feedback p { margin: 0; }
</style>
