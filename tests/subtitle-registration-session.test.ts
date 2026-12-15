import { expect, it, vi } from 'vitest'
import { createSubtitleRegistrationSession } from '../src/services/SubtitleRegistrationSession'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import type { ObservationContext, ObservedTrack } from '../src/services/SubtitleObservation'
import xml from '../public/registered-subtitles/1/de-DE.regular.ttml?raw'

const origin = 'http://localhost:5173'
const sender = { id: 'test-extension', url: 'chrome-extension://test-extension/devtools.html' }
const track = { contentId: '1', languageCode: 'de-DE', captionType: 'regular' } satisfies ObservedTrack

function session() {
  const provider = new RegisteredSubtitleProvider()
  let current = '1'
  const channel = createSubtitleRegistrationSession(provider, sender.id, sender.url, origin, () => current, vi.fn())
  const read = () => channel.receive({ type: 'subtitle-observation-context' }, sender) as ObservationContext | undefined
  const register = (epoch: string) => channel.receive({ type: 'register-observed-subtitle', track, xml, epoch }, sender)
  return { provider, channel, read, register, route: (content: string) => { current = content } }
}

it('requires the initialized DevTools sender and checks the live route before sending or receiving bodies', () => {
  const { channel, read, register, route } = session()
  expect(read()).toBeUndefined()
  channel.activate('1')
  const initial = read()!
  expect(channel.receive({ type: 'subtitle-observation-context' }, { ...sender, id: 'different' })).toBeUndefined()
  expect(channel.receive({ type: 'subtitle-observation-context' }, { ...sender, url: 'chrome-extension://test-extension/other.html' })).toBeUndefined()
  expect(channel.receive({ type: 'subtitle-observation-context' }, { id: sender.id })).toBeUndefined()
  route('2')
  expect(read()).toBeUndefined()
  expect(register(initial.epoch)).toBeUndefined()
})

it('rejects old epochs after A→B→A, on another tab, and after replacing the document', async () => {
  const first = session()
  const second = session()
  first.channel.activate('1')
  second.channel.activate('1')
  const initial = first.read()!
  expect(first.register(initial.epoch)).toBe(true)
  expect(second.register(initial.epoch)).toBe(false)

  first.route('2')
  first.channel.activate('2')
  first.route('1')
  first.channel.activate('1')
  expect(first.register(initial.epoch)).toBe(false)
  expect(await first.provider.discover('1', new AbortController().signal)).toEqual([])

  const beforeReplacement = first.read()!
  first.channel.activate(null)
  expect(first.read()).toBeUndefined()
  const replacement = session()
  replacement.channel.activate('1')
  expect(replacement.register(beforeReplacement.epoch)).toBe(false)
  expect(replacement.register(replacement.read()!.epoch)).toBe(true)
})

it('deduplicates equal bodies or verified source IDs while keeping same-language alternatives selectable', async () => {
  const { provider, channel } = session()
  const second = xml.replace('Der Zug kommt gleich.', 'Der Zug wartet.')
  const signal = new AbortController().signal
  channel.activate('1')
  expect(provider.register(track, xml)).toBe(true)
  expect(provider.register(track, xml)).toBe(false)
  expect(provider.register(track, second)).toBe(true)
  expect(provider.register(track, second)).toBe(false)
  expect(provider.register({ ...track, sourceTrackId: 'verified-track-A' }, xml)).toBe(true)
  expect(provider.register({ ...track, sourceTrackId: 'verified-track-A' }, second)).toBe(false)
  expect(provider.register({ ...track, sourceTrackId: 'verified-track-B' }, xml)).toBe(true)
  const available = await provider.discover('1', signal)
  expect(new Set(available.map(entry => entry.id)).size).toBe(4)
  expect(available[1]?.label).toContain('Alternative 2')
  expect(available[2]).not.toHaveProperty('sourceTrackId')
  expect(await provider.load(available[1]!, signal)).toBe(second)
})
