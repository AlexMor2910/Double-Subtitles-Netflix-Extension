<script setup lang="ts">
import { ranges, slots, weights, type Appearance } from '../services/appearance'

const appearance = defineModel<Appearance>({ required: true })
defineEmits<{ reset: [] }>()
const shared = [
  ['opacity', 'Opacity', '%'],
  ['spacing', 'Track spacing', 'px'],
  ['position', 'Height from bottom', '%'],
] as const
</script>

<template>
  <div class="settings">
    <fieldset v-for="key in slots" :key="key">
      <legend>{{ key }}</legend>
      <label class="slider">Font size <output>{{ appearance[key].size }}px</output>
        <input v-model.number="appearance[key].size" type="range" :min="ranges.size[0]" :max="ranges.size[1]" :aria-label="key + ' font size'" />
      </label>
      <div class="row">
        <label>Color <input v-model="appearance[key].color" type="color" :aria-label="key + ' color'" /></label>
        <label>Weight
          <select v-model.number="appearance[key].weight" :aria-label="key + ' weight'">
            <option v-for="weight in weights" :key="weight" :value="weight">{{ weight }}</option>
          </select>
        </label>
      </div>
    </fieldset>
    <label class="row">Background <input v-model="appearance.background" type="color" /></label>
    <label v-for="[key, label, unit] in shared" :key="key" class="slider">{{ label }} <output>{{ appearance[key] }}{{ unit }}</output>
      <input v-model.number="appearance[key]" type="range" :min="ranges[key][0]" :max="ranges[key][1]" :aria-label="label" />
    </label>
    <button type="button" @click="$emit('reset')">Reset appearance</button>
    <button type="button" @click="delete appearance.controls">Reset control position</button>
  </div>
</template>
