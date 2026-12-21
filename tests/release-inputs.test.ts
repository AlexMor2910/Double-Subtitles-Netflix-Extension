import { expect, it, vi } from 'vitest'
import xml from './fixtures/en.ttml?raw'
import { parseTTML, maxLocalBytes } from '../src/services/TTMLParser'
import { useLocalSubtitleTracks } from '../src/services/useLocalSubtitleTracks'
import { createSubtitleRegistrationSession } from '../src/services/SubtitleRegistrationSession'
import { panelState, emptyCounts } from '../src/services/ObserverDiagnostics'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import { validVocabularyId } from '../src/services/vocabulary'

it('rejects DTDs before XML parsing, excessive depth and repeated nested cues', () => {
  expect(() => parseTTML('<!DOCTYPE tt>' + xml)).toThrow(/document type/)
  const wrap = (tag: string, n: number) => xml.replace(/(<p\s[^>]*>)/, '$1' + ('<' + tag + '>').repeat(n))
    .replace('</p>', ('</' + tag + '>').repeat(n) + '</p>')
  expect(() => parseTTML(wrap('span',70))).toThrow(/nesting/)
  expect(() => parseTTML(wrap('p',1))).toThrow(/Nested/)
})

it('refuses oversized files before reading and preserves the prior track after invalid UTF-8', async () => {
  const tracks = useLocalSubtitleTracks()
  const text = vi.fn(async () => xml)
  await tracks.load(0, { name: 'large', size: maxLocalBytes + 1, text })
  expect(text).not.toHaveBeenCalled()
  await tracks.load(0, { name: 'good', text })
  await tracks.load(0, { name: 'bad', text, arrayBuffer: async () => Uint8Array.of(255).buffer })
  expect(tracks.selections.value[0].error).toBeTruthy()
  expect(tracks.selections.value[0].loaded?.filename).toBe('good')
})

it('ignores invalid diagnostic counters even from the extension page', () => {
  const session = createSubtitleRegistrationSession(new RegisteredSubtitleProvider(), 'ext', 'devtools', 'origin', () => '1', vi.fn())
  session.activate('1')
  const state = panelState()
  const sender = { id: 'ext', url: 'devtools' }
  const pulse = { type: 'subtitle-observer-status', initialized: true, failed: false }
  expect(session.receive({ ...pulse, counts: { ...emptyCounts(), 'request completed': -1 } }, sender, state)).toBeUndefined()
  expect(state.connected).toBe(false)
  expect(session.receive({ ...pulse, counts: emptyCounts() }, sender, state)).toMatchObject({ enabled: true })
})

it('only accepts UUIDv4 personal keys', () => {
  expect(validVocabularyId(crypto.randomUUID())).toBe(true)
  for (const value of [null, 'card', [crypto.randomUUID()], '00000000-0000-0000-0000-000000000000']) expect(validVocabularyId(value)).toBe(false)
})
