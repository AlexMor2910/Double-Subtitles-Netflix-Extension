<script setup lang="ts">
import { ref } from 'vue'
import Vocabulary from './Vocabulary.vue'
import Review from './Review.vue'
import Dictionaries from './Dictionaries.vue'
import { initialSection, sections } from '../../src/services/optionsSections'

const page = ref(initialSection(window.location.hash))
</script>

<template>
  <div class="app-name">Bilingual Subtitle Overlay</div>
  <nav aria-label="Extension options">
    <button v-for="{ id, label } in sections" :key="id"
      :aria-current="page === id ? 'page' : undefined" @click="page = id">{{ label }}</button>
  </nav>
  <Review v-if="page === 'review'" @vocabulary="page = 'vocabulary'" />
  <Vocabulary v-else-if="page === 'vocabulary'" />
  <Dictionaries v-show="page === 'dictionaries'" />
</template>
