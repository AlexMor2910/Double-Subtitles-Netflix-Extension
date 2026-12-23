import { createApp, nextTick, shallowRef } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import { defaults, validateAppearance } from '../src/services/appearance'
import { relativePosition } from '../src/services/useControlPosition'

let app
const find = selector => document.querySelector(selector)
const controls = () => find('.controls')
const grip = () => find('.grip')
const position = () => ['x','y'].map(axis => controls().style.getPropertyValue('--control-' + axis))
const frame = { left: 0, top: 0, width: 1000, height: 600 }
const widget = { left: 792, top: 8, width: 200, height: 50 }

async function mount(saved = defaults(), openOptions) {
  vi.useFakeTimers()
  const store = { read: async () => saved, write: vi.fn() }
  app = createApp(SubtitleOverlay, { playback: shallowRef(null), store, openOptions })
  app.mount(document.body.appendChild(document.createElement('main')))
  await Promise.resolve()
  await nextTick()
  const bar = find('.toolbar')
  let captured
  bar.setPointerCapture = vi.fn(id => { captured = id })
  bar.hasPointerCapture = id => captured === id
  bar.releasePointerCapture = vi.fn(() => { captured = undefined })
  find('.control-viewport').getBoundingClientRect = () => frame
  controls().getBoundingClientRect = () => {
    const [x,y] = position()
    return x ? { ...widget, left: parseFloat(x) * 8, top: parseFloat(y) * 5.5 } : widget
  }
  return store
}

function pointer(type, x, y, target = find('.toolbar'), id = 1) {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id,
    clientX: x, clientY: y, isPrimary: true, button: 0 }))
}

function key(key) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key })
  grip().dispatchEvent(event)
  return event.defaultPrevented
}

afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
  vi.useRealTimers()
})

it.each([
  [-50,-20,0,0], [1200,-1,1,0], [-30,888,0,1], [900,555,1,1], [400,275,.5,.5],
])('bounds the whole panel at %i,%i', (x,y,rx,ry) => {
  expect(relativePosition(x,y,frame,widget)).toEqual({ x: rx, y: ry })
})

it('maps offset fullscreen frames and changed panel dimensions', () => {
  const fullscreen = { left: 20, top: 40, width: 800, height: 400 }
  expect(relativePosition(320,215,fullscreen,widget)).toEqual({ x:.5, y:.5 })
  expect(relativePosition(320,215,fullscreen,{ ...widget, width:500, height:225 })).toEqual({ x:1, y:1 })
  expect(relativePosition(0,0,widget,frame)).toEqual({ x:0, y:0 })
})

it.each([null, {}, { x:0 }, { x:-1, y:0 }, { x:1, y:1.1 }, { x:NaN, y:0 }, { x:0, y:Infinity }, { x:'1', y:0 }])('rejects malformed coordinates %j', controls => {
  expect(validateAppearance({ ...defaults(), controls })).toEqual(defaults())
})

it('starts at the original CSS position and ignores jitter and unrelated pointer IDs', async () => {
  const store = await mount()
  expect(controls().hasAttribute('data-moved')).toBe(false)
  pointer('pointerdown',800,20,grip())
  pointer('pointermove',0,0,find('.toolbar'),2)
  pointer('pointerup',802,21)
  expect(position()).toEqual(['',''])
  await vi.advanceTimersByTimeAsync(300)
  expect(store.write).not.toHaveBeenCalled()
})

it('moves along both axes and diagonally, saving only release and restoring on recreation', async () => {
  const store = await mount()
  const style = find('.captions').style.cssText
  pointer('pointerdown',800,20,grip().querySelector('svg'))
  pointer('pointermove',408,20)
  expect(position()[0]).toBe('50%')
  pointer('pointermove',800,287)
  expect(position()[1]).toBe('50%')
  pointer('pointermove',0,900)
  expect(position()).toEqual(['0%','100%'])
  await vi.advanceTimersByTimeAsync(500)
  expect(store.write).not.toHaveBeenCalled()
  pointer('pointerup',408,287)
  expect(position()).toEqual(['50%','50%'])
  expect(find('.toolbar').releasePointerCapture).toHaveBeenCalledWith(1)
  await vi.advanceTimersByTimeAsync(300)
  expect(store.write).toHaveBeenCalledTimes(1)
  const saved = store.write.mock.calls[0][0]
  expect(saved.controls).toEqual({ x:.5, y:.5 })
  expect(find('.captions').style.cssText).toBe(style)
  expect(find('.visibility').textContent).toBe('On')
  app.unmount()
  await mount(saved)
  expect(position()).toEqual(['50%','50%'])
})

it.each(['pointercancel','lostpointercapture'])('rolls back %s then accepts another background drag', async type => {
  const store = await mount({ ...defaults(), controls: { x:1, y:0 } })
  pointer('pointerdown',810,10)
  pointer('pointermove',0,800)
  pointer(type,0,800)
  expect(position()).toEqual(['100%','0%'])
  await vi.advanceTimersByTimeAsync(300)
  expect(store.write).not.toHaveBeenCalled()
  pointer('pointerdown',810,10)
  pointer('pointerup',0,900)
  expect(position()).toEqual(['0%','100%'])
})

it('leaves interactive buttons out of drag handling', async () => {
  await mount()
  for (const target of [find('.visibility'), find('.quick'), find('.brand svg')]) {
    pointer('pointerdown',10,10,target)
    pointer('pointermove',400,400)
    pointer('pointerup',400,400)
  }
  expect(find('.toolbar').setPointerCapture).not.toHaveBeenCalled()
  find('.visibility').click()
  find('.brand').click()
  await nextTick()
  expect(find('.visibility').textContent).toBe('Off')
  expect(find('.brand').getAttribute('aria-expanded')).toBe('true')
})

it('releases capture without saving an incomplete drag on teardown', async () => {
  const store = await mount()
  const bar = find('.toolbar')
  pointer('pointerdown',800,20)
  pointer('pointermove',0,0)
  app.unmount()
  app = undefined
  expect(bar.releasePointerCapture).toHaveBeenCalledWith(1)
  expect(store.write).not.toHaveBeenCalled()
})

it('scopes arrow keys, clamps movement, cancels and commits with keyboard focus intact', async () => {
  const store = await mount()
  grip().focus()
  expect(key('ArrowLeft')).toBe(false)
  expect(key('Enter')).toBe(true)
  key('ArrowRight')
  key('ArrowUp')
  expect(position()).toEqual(['100%','0%'])
  key('Escape')
  expect(position()).toEqual(['',''])
  key(' ')
  key('ArrowLeft')
  key('ArrowDown')
  key('Enter')
  await vi.advanceTimersByTimeAsync(300)
  expect(store.write).toHaveBeenCalledTimes(1)
  expect(document.activeElement).toBe(grip())
  expect(key('ArrowUp')).toBe(false)
})

it('resets only the position and keeps the caption preferences', async () => {
  const store = await mount({ ...defaults(), spacing:25, controls:{ x:0, y:1 } })
  find('.brand').click()
  await nextTick()
  find('.tabs button:last-child').click()
  await nextTick()
  find('.settings button:last-child').click()
  await vi.advanceTimersByTimeAsync(300)
  expect(position()).toEqual(['',''])
  expect(store.write).toHaveBeenCalledWith({ ...defaults(), spacing:25 })
})

const gear = () => find('button[aria-label="Open extension options"]')

it('keeps one working gear immediately after visibility through expansion and collapse', async () => {
  const launch = vi.fn().mockResolvedValue(undefined)
  const store = await mount({ ...defaults(), controls: { x: 1, y: .5 } }, launch)
  const toolbar = find('.toolbar')
  const original = gear()
  const toggle = find('.brand')
  for (const expanded of [false, true, false, true, false]) {
    if (toggle.getAttribute('aria-expanded') !== String(expanded)) {
      toggle.click()
      await nextTick()
    }
    expect(toggle.getAttribute('aria-expanded')).toBe(String(expanded))
    expect([...toolbar.querySelectorAll(':scope > button')].map(button => button.ariaLabel)).toEqual([
      'Move subtitle controls', 'Bilingual subtitles', 'Swap tracks', 'Show subtitles', 'Open extension options',
    ])
    expect(find('.visibility').nextElementSibling).toBe(original)
    expect(controls().querySelectorAll('[aria-label="Open extension options"]')).toHaveLength(1)
    pointer('pointerdown', 805, 20, original)
    original.click()
    await nextTick()
    await nextTick()
    expect(position()).toEqual(['100%', '50%'])
  }
  expect(launch).toHaveBeenCalledTimes(5)
  expect(toolbar.setPointerCapture).not.toHaveBeenCalled()
  expect(store.write).not.toHaveBeenCalled()
})

it('omits the extension shortcut from standalone playback', async () => {
  await mount()
  expect(gear()).toBeNull()
})

it('keeps the gear separate from drag capture, keyboard movement and player controls', async () => {
  const launch = vi.fn().mockResolvedValue(undefined)
  const store = await mount(defaults(), launch)
  expect(gear().title).toBe('Open extension options')
  pointer('pointerdown', 805, 20, gear().querySelector('svg'))
  expect(find('.toolbar').setPointerCapture).not.toHaveBeenCalled()
  gear().focus()
  gear().click()
  await nextTick()
  await nextTick()
  expect(launch).toHaveBeenCalledOnce()
  expect(position()).toEqual(['',''])
  expect(grip().getAttribute('aria-pressed')).toBe('false')
  expect(store.write).not.toHaveBeenCalled()
  pointer('pointerdown',800,20,grip())
  pointer('pointermove',0,600)
  pointer('pointerup',0,600,gear())
  expect(position()).toEqual(['0%','100%'])
  expect(launch).toHaveBeenCalledOnce()
  gear().click()
  expect(launch).toHaveBeenCalledTimes(2)
  expect(find('.visibility').textContent).toBe('On')
  expect(find('.brand').getAttribute('aria-expanded')).toBe('false')
})

it('blocks repeated gear activation until a failed request settles and allows retry', async () => {
  let fail
  const launch = vi.fn(() => new Promise((_, reject) => { fail = reject }))
  await mount(defaults(), launch)
  gear().click()
  gear().click()
  await nextTick()
  expect(gear().disabled).toBe(true)
  expect(launch).toHaveBeenCalledOnce()
  fail(Error('private message'))
  await nextTick()
  await nextTick()
  expect(find('[role=alert]').textContent).toContain('Unable to open')
  expect(find('[role=alert]').textContent).not.toContain('private')
  expect(gear().disabled).toBe(false)
  launch.mockResolvedValueOnce(undefined)
  gear().click()
  await nextTick()
  expect(find('[role=alert]')).toBeNull()
})
