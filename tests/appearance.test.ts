import { afterEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { defaults, useAppearance, validateAppearance, type AppearanceStore } from '../src/services/appearance'

afterEach(() => vi.useRealTimers())

it('creates independent default slots and a fresh object for each session', () => {
  const value = defaults()
  expect(value.primary).toEqual({ size: 30, color: '#ffffff', weight: 700 })
  expect(value.secondary).toEqual({ size: 24, color: '#ffe39a', weight: 500 })
  value.primary.size = 15
  expect(defaults().primary.size).toBe(30)
  expect(value.secondary.size).toBe(24)
})

it.each([null, undefined, [], 'broken', { version: 2, opacity: 12 }, { opacity: 22 }])('rejects missing or unknown schema %j', raw => {
  expect(validateAppearance(raw)).toEqual(defaults())
})

it('validates every field independently and drops unknown data', () => {
  expect(validateAppearance({
    version: 1, text: 'never stored', primary: { size: 57, weight: 650, color: '#123abc', language: 'de' },
    secondary: { size: 11, color: 'red', weight: 800 }, spacing: -1, opacity: 101, position: NaN, background: '#ffff',
  })).toEqual({ ...defaults(), primary: { ...defaults().primary, color: '#123abc' }, secondary: { ...defaults().secondary, weight: 800 } })
  expect(validateAppearance({ version: 1, primary: null, secondary: [], position: '10', spacing: 2.5 })).toEqual(defaults())
})

function session(store: AppearanceStore) {
  let state!: ReturnType<typeof useAppearance>
  const app = createApp({ setup() { state = useAppearance(store); return () => null } })
  app.mount(document.createElement('div'))
  return { ...state, stop: () => app.unmount() }
}

it('debounces changes, restores only preferences and persists reset immediately', async () => {
  vi.useFakeTimers()
  let saved: unknown
  const store = { read: async () => saved, write: vi.fn(async value => { saved = value }) }
  const first = session(store)
  await nextTick()
  for (let n = 0; n <= 40; n++) first.appearance.value.spacing = n
  first.appearance.value.secondary.color = '#ccbbaa'
  await vi.advanceTimersByTimeAsync(249)
  expect(store.write).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(store.write).toHaveBeenCalledTimes(1)
  first.stop()
  const second = session(store)
  await nextTick()
  expect(second.appearance.value).toEqual(first.appearance.value)
  expect(store.write).toHaveBeenCalledTimes(1)
  second.reset()
  expect(saved).toEqual(defaults())
  second.stop()
})

it('keeps early edits during delayed reads and flushes on teardown', async () => {
  const write = vi.fn()
  const state = session({ read: async () => ({ version: 1, spacing: 19 }), write })
  state.appearance.value.spacing = 2
  await nextTick()
  state.stop()
  expect(write).toHaveBeenCalledWith({ ...defaults(), spacing: 2 })
})

it('retains local edits when reads and writes fail', async () => {
  const fail = async () => { throw Error('unavailable') }
  const state = session({ read: fail, write: fail })
  await nextTick()
  expect(state.unavailable.value).toBe(true)
  state.appearance.value.position = 0
  window.dispatchEvent(new Event('pagehide'))
  await nextTick()
  expect(state.appearance.value.position).toBe(0)
  expect(state.unavailable.value).toBe(true)
  state.stop()
})
