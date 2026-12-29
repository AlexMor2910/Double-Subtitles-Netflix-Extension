<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Vocabulary from './Vocabulary.vue'
import Review from './Review.vue'
import Dictionaries from './Dictionaries.vue'
import Backup from './Backup.vue'
import { outcome, problem, type Service } from './backupMessages'
import { initialSection, optionsSections } from '../../src/services/optionsSections'

const page = ref(initialSection(window.location.hash))
const executing = ref(false)
const status = ref('')
const warning = ref(false)
const result = ref<HTMLElement>()

// Execution owns its service until settlement, even across section changes.
async function execute(service: Service, authorization: Parameters<Service['execute']>[0]) {
  if (executing.value) return
  executing.value = true
  warning.value = false
  status.value = 'Starting recovery'
  try {
    const value = await service.execute(authorization, stage => { status.value = 'Recovery · ' + stage })
    status.value = outcome(value)
    warning.value = value.outcome === 'unknown' || (value.outcome === 'committed' && value.verification !== 'exact')
  } catch (error) {
    warning.value = true
    status.value = problem(error, true)
  } finally {
    service.dispose()
    executing.value = false
    await nextTick()
    if (page.value === 'backup') result.value?.focus()
  }
}
</script>

<template>
  <div class="app-name">Bilingual Subtitle Overlay</div>
  <nav aria-label="Extension options">
    <button v-for="{ id, label } in optionsSections" :key="id"
      :aria-current="page === id ? 'page' : undefined" @click="page = id">{{ label }}</button>
  </nav>
  <p v-if="status" ref="result" tabindex="-1" :role="warning ? 'alert' : 'status'" :class="{ busy: executing }">
    <span v-if="!executing">Last recovery attempt · </span>{{ status }} <span v-if="executing">· Cannot safely cancel. Keep Options open.</span>
    <button v-else class="text" @click="status = ''">Dismiss recovery result</button>
  </p>
  <Review v-if="page === 'review' && !executing" @vocabulary="page = 'vocabulary'" />
  <Vocabulary v-else-if="page === 'vocabulary' && !executing" />
  <Backup v-else-if="page === 'backup' && !executing" @execute="execute" />
  <Dictionaries v-show="page === 'dictionaries'" />
</template>
