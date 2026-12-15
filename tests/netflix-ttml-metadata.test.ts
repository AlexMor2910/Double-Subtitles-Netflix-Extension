import { expect, it, vi } from 'vitest'
import { readNetflixTtmlMetadata } from '../src/services/NetflixTtmlMetadata'
import { parseTTML } from '../src/services/TTMLParser'
import { observeCompletedSubtitles, type CompletedRequest } from '../src/services/SubtitleObservation'
import xml from './fixtures/netflix-style.ttml?raw'
import dutch from './fixtures/netflix-nl.ttml?raw'

const namespace = 'http://www.netflix.com/ns/ttml#metadata'

it('reads the Dutch IMSC head attributes and media tick timing independently of caption classification', () => {
  expect(readNetflixTtmlMetadata(dutch, namespace)).toEqual({
    languageCode: 'nl',
    candidates: { movieID: '123', packageID: 'synthetic-package', uuid: 'synthetic-track', textType: 'SUBS' },
    conflicts: [],
  })
  expect(parseTTML(dutch).cues[0]).toMatchObject({ startTime: 0.5, endTime: 4.5 })
})

it('reads Netflix-style namespaced attributes directly on the TTML metadata container', () => {
  const attributesOnly = xml.replace(' xml:lang="es-419" fixture:movieID="synthetic-movie"', ' xml:lang="es-419"')
    .replace('<fixture:uuid>synthetic-track</fixture:uuid>', '')
  expect(readNetflixTtmlMetadata(attributesOnly, namespace)).toEqual({
    languageCode: 'es-419',
    candidates: { movieID: 'synthetic-movie', packageID: 'synthetic-package', textType: 'synthetic-cc', uuid: 'synthetic-track' },
    conflicts: [],
  })
})

it('reads scoped candidate metadata and preserves language variants independently of cue timing', () => {
  const metadata = readNetflixTtmlMetadata(xml.replaceAll('fixture:', 'alternate:').replace('xmlns:fixture', 'xmlns:alternate'), namespace)
  expect(metadata).toEqual({
    languageCode: 'es-419',
    candidates: {
      movieID: 'synthetic-movie', packageID: 'synthetic-package', textType: 'synthetic-cc', uuid: 'synthetic-track',
    },
    conflicts: [],
  })
  const regular = xml.replace('es-419', 'es-ES').replace('synthetic-cc', 'synthetic-regular')
  expect(readNetflixTtmlMetadata(regular, namespace)).toMatchObject({
    languageCode: 'es-ES', candidates: { textType: 'synthetic-regular' },
  })
  expect(parseTTML(xml).cues[0]).toMatchObject({ startTime: 0.5, endTime: 4.5 })
})

it('ignores unknown namespaces and missing language, and leaves conflicting values unresolved', () => {
  const changed = xml.replace('xml:lang="es-419"', 'lang="es-419"')
    .replace('fixture:movieID="synthetic-movie"', 'fixture:movieID="synthetic-movie" fixture:textType="different"')
  expect(readNetflixTtmlMetadata(changed, namespace)).toMatchObject({ languageCode: null, conflicts: ['textType'] })
  expect(readNetflixTtmlMetadata(changed, namespace).candidates).not.toHaveProperty('textType')
  expect(readNetflixTtmlMetadata(changed, 'urn:unexpected').candidates).toEqual({})
  expect(() => readNetflixTtmlMetadata('<tt><p></tt>', namespace)).toThrow()
})

it('routes a synthetic completed response through an injected identifier without loopback assumptions', async () => {
  const events = { addListener: vi.fn<(listener: (request: CompletedRequest) => void) => void>(), removeListener: vi.fn() }
  const deliver = vi.fn(async () => true)
  const signal = vi.fn()
  const context = { origin: 'https://player.example.test', contentId: 'content-1', epoch: 'tab-epoch' }
  const stop = observeCompletedSubtitles(events, url => url.origin === 'https://subtitles.example.test'
    ? {
      accepts: active => active.origin === context.origin,
      identify: (body, active) => {
        const { languageCode, candidates } = readNetflixTtmlMetadata(body, namespace)
        if (!languageCode || candidates.textType !== 'synthetic-cc') return null
        return { contentId: active.contentId, languageCode, captionType: 'cc' }
      },
    }
    : null, async () => context, deliver, signal)

  try {
    events.addListener.mock.calls[0]![0]({
      request: { url: 'https://subtitles.example.test/sample', method: 'GET' },
      response: { status: 200 },
      getContent: callback => callback(xml),
    })
    await vi.waitFor(() => expect(signal).toHaveBeenCalledWith('registration accepted'))
    expect(deliver).toHaveBeenCalledWith({
      type: 'register-observed-subtitle', epoch: 'tab-epoch',
      track: { contentId: 'content-1', languageCode: 'es-419', captionType: 'cc' }, xml,
    })
    expect(signal.mock.calls).toEqual([['request completed'], ['policy checked'], ['response matched'], ['registration accepted']])
  } finally {
    stop()
  }
})
