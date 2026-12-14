import { describe, expect, it } from 'vitest'
import { parseTTML } from '../src/services/TTMLParser'
import { getActiveCues } from '../src/services/SubtitleSynchronizer'
import german from './fixtures/de.ttml?raw'
import spanish from './fixtures/es.ttml?raw'
import english from './fixtures/en.ttml?raw'

describe('parseTTML', () => {
  it('uses the root tick rate to convert positions and durations to seconds', () => {
    expect(parseTTML(german).cues[0]).toMatchObject({ startTime: 0.5, endTime: 2.5 })
    expect(parseTTML(spanish).cues[0]).toMatchObject({ startTime: 1, endTime: 2.25 })
    expect(parseTTML(english).cues[1]).toMatchObject({ startTime: 3, endTime: 4.5 })
  })

  it('rejects malformed XML', () => {
    expect(() => parseTTML('<tt><body></tt>')).toThrow('Invalid TTML document')
  })

  it('rejects a root or tick rate in the wrong namespace', () => {
    expect(() => parseTTML('<tt/>')).toThrow('Invalid TTML root')
    expect(() => parseTTML(english.replace('ttp:tickRate', 'tickRate'))).toThrow('tick rate')
  })

  it('rejects unsupported timestamps and reversed intervals', () => {
    expect(() => parseTTML(english.replace('5t"', '5s"'))).toThrow('Unsupported timestamp')
    expect(() => parseTTML(english.replace('25t"', '1t"'))).toThrow('Invalid subtitle cue duration')
  })

  it('preserves line breaks, Unicode, and nested span text with prefixed TTML', () => {
    expect(parseTTML(german).cues[0]?.text).toBe('Grüße aus dem Café!\nBis später.')
  })

  it('reads arbitrary language tags and supplies a fallback for missing tags', () => {
    expect([german, spanish, english].map(xml => parseTTML(xml).languageCode)).toEqual(['de', 'es', 'en'])
    expect(parseTTML(english.replace('xml:lang="en"', 'xml:lang="ja-JP"')).languageCode).toBe('ja-JP')
    expect(parseTTML(english.replace('xml:lang="en"', '')).languageCode).toBe('und')
  })
})

describe('getActiveCues', () => {
  it('evaluates each track independently at the same playback time and keeps overlapping cues', () => {
    const de = parseTTML(german)
    const es = parseTTML(spanish)
    expect(getActiveCues(de, 2.1).map(cue => cue.id)).toEqual(['de-first', 'de-overlap'])
    expect(getActiveCues(es, 2.1).map(cue => cue.id)).toEqual(['es-first'])
    expect(getActiveCues(de, 2.25).map(cue => cue.id)).toEqual(['de-first', 'de-overlap'])
    expect(getActiveCues(es, 2.25)).toEqual([])
  })

  it('includes the start and excludes the end, including when two cues touch', () => {
    const track = parseTTML(german)
    expect(getActiveCues(track, 0.499)).toEqual([])
    expect(getActiveCues(track, 0.5).map(cue => cue.id)).toEqual(['de-first'])
    expect(getActiveCues(track, 3).map(cue => cue.id)).toEqual(['de-next'])
    expect(getActiveCues(track, 4)).toEqual([])
  })

  it('keeps a duration-based end exact at a shared tick boundary', () => {
    const track = parseTTML(english.replace('begin="30t" dur="15t"', 'begin="1t" dur="2t"'))
    expect(getActiveCues(track, 0.3)).toEqual([])
  })
})
