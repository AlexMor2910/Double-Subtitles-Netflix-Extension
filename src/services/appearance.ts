import { onBeforeUnmount, ref, watch } from 'vue'

export const ranges = {
  size: [12, 56], opacity: [0, 100], spacing: [0, 40], position: [0, 100],
} as const
export const weights = [400, 500, 600, 700, 800] as const
export const slots = ['primary', 'secondary'] as const
export const appearanceKey = 'linguaScopeAppearance'
export interface ControlPosition { x: number, y: number }

export function defaults() {
  return {
    version: 1 as const,
    primary: { size: 30, color: '#ffffff', weight: 700 },
    secondary: { size: 24, color: '#ffe39a', weight: 500 },
    background: '#000000', opacity: 78, spacing: 8, position: 10,
  }
}

export type Appearance = ReturnType<typeof defaults> & { controls?: ControlPosition }
export type AppearanceStore = PreferenceStore<Appearance>
export interface PreferenceStore<T> {
  read(): Promise<unknown>
  write(value: T): Promise<void>
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function validColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
}

function bounded(value: unknown, [min, max]: readonly [number, number], fallback: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max ? value : fallback
}

// Reconstruct from an allowlist on both read and write.
export function validateAppearance(raw: unknown): Appearance {
  const result: Appearance = defaults()
  if (!record(raw) || raw.version !== result.version) return result
  const point = raw.controls
  if (record(point) && typeof point.x === 'number' && typeof point.y === 'number' &&
      point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1) {
    result.controls = { x: point.x, y: point.y }
  }
  for (const key of slots) {
    const slot = raw[key]
    if (!record(slot)) continue
    result[key].size = bounded(slot.size, ranges.size, result[key].size)
    if (validColor(slot.color)) result[key].color = slot.color
    if (weights.some(weight => weight === slot.weight)) result[key].weight = Number(slot.weight)
  }
  if (validColor(raw.background)) result.background = raw.background
  for (const key of ['opacity', 'spacing', 'position'] as const) {
    result[key] = bounded(raw[key], ranges[key], result[key])
  }
  return result
}

export function useAppearance(store?: AppearanceStore) {
  const { preferences: appearance, flush, unavailable } = usePreferences(store, validateAppearance)
  function reset() {
    Object.assign(appearance.value, defaults())
    void flush()
  }
  return { appearance, reset, unavailable }
}

export function usePreferences<T extends object>(store: PreferenceStore<T> | undefined, validate: (value: unknown) => T) {
  const preferences = ref(validate(undefined))
  const unavailable = ref(false)
  let edited = false
  let restoring = false
  let disposed = false
  let timer: ReturnType<typeof setTimeout> | undefined

  async function restore() {
    try {
      const saved = await store?.read()
      if (!edited && !disposed) {
        restoring = true
        preferences.value = validate(saved)
        restoring = false
      }
    } catch {
      unavailable.value = true
    }
  }

  async function flush() {
    if (!timer || !store) return
    clearTimeout(timer)
    timer = undefined
    try {
      await store.write(validate(preferences.value))
      unavailable.value = false
    } catch {
      unavailable.value = true
    }
  }

  watch(preferences, () => {
    if (restoring || !store) return
    edited = true
    clearTimeout(timer)
    timer = setTimeout(flush, 250)
  }, { deep: true, flush: 'sync' })

  if (store) {
    void restore()
    window.addEventListener('pagehide', flush)
  }
  onBeforeUnmount(() => {
    disposed = true
    window.removeEventListener('pagehide', flush)
    void flush()
  })
  function reset() {
    preferences.value = validate(undefined)
    void flush()
  }
  return { preferences, unavailable, reset, flush }
}
