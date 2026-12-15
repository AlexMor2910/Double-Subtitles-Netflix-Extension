import { expect, it, vi } from 'vitest'
import { identifyNetflixSubtitle } from '../src/services/NetflixSubtitleObservation'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import { observeCompletedSubtitles, type CompletedRequest } from '../src/services/SubtitleObservation'
import fixture from './fixtures/netflix-style.ttml?raw'
import dutch from './fixtures/netflix-nl.ttml?raw'

const url = new URL('https://cdn.nflxvideo.net/range/0-999')
const response = { status: 200, content: { mimeType: 'application/ttml+xml; charset=UTF-8', size: 1000 } }
const context = { origin: 'https://www.netflix.com', contentId: '123', epoch: 'test' }
const xml = fixture.replaceAll('synthetic-movie', '123').replace('synthetic-cc', 'CC')
const candidate = identifyNetflixSubtitle(url, response)!
const withoutMovie = xml.replaceAll('fixture:movieID="123"', '').replace('other:movieID="ignore"', '')

it.each(['text/xml', 'Text/XML; charset=UTF-8'])('keeps TTML and episode validation on root responses with %s', mimeType => {
  const root = identifyNetflixSubtitle(new URL('/', url), { status: 200, content: { size: 1000, mimeType } })!
  expect(root.accepts(context)).toBe(true)
  expect(root.identify(xml, context)).toMatchObject({ contentId: '123', languageCode: 'es-419' })
  expect(root.identify(xml, { ...context, contentId: '456' })).toBeNull()
  expect(root.identify('<other/>', context)).toBeNull()
})

it('skips body access for unrelated root resources and invalid XML response metadata', async () => {
  const events = { addListener: vi.fn<(listener: (request: CompletedRequest) => void) => void>(), removeListener: vi.fn() }
  const getContent = vi.fn()
  const report = vi.fn()
  const stop = observeCompletedSubtitles(events, identifyNetflixSubtitle, async () => context, async () => true, report)
  try {
    const emit = events.addListener.mock.calls[0]![0]
    function complete(path: string, mimeType: string, size = 1000) {
      emit({ request: { method: 'GET', url: new URL(path, url).href }, response: { status: 200, content: { size, mimeType } }, getContent })
    }
    for (const mime of ['application/xml', 'application/ttml+xml', 'text/plain', 'video/mp4', 'audio/mp4', 'text/xml-extra']) complete('/', mime)
    complete('/other', 'text/xml')
    complete('https://cdn.nflxvideo.net.example/', 'text/xml')
    complete('/', 'text/xml', 1_000_001)
    complete('/', 'text/xml', 0)
    await Promise.resolve()
    expect(getContent).not.toHaveBeenCalled()
    expect(report).not.toHaveBeenCalledWith('response matched')
    expect(report).toHaveBeenCalledWith('MIME type rejection')
    expect(report).toHaveBeenCalledWith('Resource pathname rejection')
    expect(report).toHaveBeenCalledWith('Origin rejection')
    expect(report).toHaveBeenCalledWith('Response size rejection')
  } finally {
    stop()
  }
})

it.each(['/tracks/sample.TTML', '/sample.dfxp', '/range/0-999?example=1'])('accepts the existing pathname contract for %s with TTML metadata', path => {
  expect(identifyNetflixSubtitle(new URL(path, url), response)).not.toBeNull()
})

it('rejects unmatched paths before MIME or body checks, including non-subtitle traffic', async () => {
  const events = { addListener: vi.fn<(listener: (request: CompletedRequest) => void) => void>(), removeListener: vi.fn() }
  const report = vi.fn()
  const getContext = vi.fn(async () => context)
  const getContent = vi.fn()
  const stop = observeCompletedSubtitles(events, identifyNetflixSubtitle, getContext, async () => true, report)
  try {
    const emit = events.addListener.mock.calls[0]![0]
    for (const [path, mimeType] of [
      ['/resource?name=sample.ttml', 'application/ttml+xml'],
      ['/prefix/range/0-999', 'text/xml'],
      ['/range/0-999/', 'video/mp4'],
      ['/range/500-999', 'audio/mp4'],
    ] as const) {
      emit({ request: { method: 'GET', url: new URL(path, url).href }, response: { status: 200, content: { size: 1000, mimeType } }, getContent })
    }
    await Promise.resolve()
    expect(report.mock.calls).toEqual(Array(4).fill([['request completed'], ['policy checked'], ['Resource pathname rejection']]).flat())
    expect(getContext).not.toHaveBeenCalled()
    expect(getContent).not.toHaveBeenCalled()
  } finally {
    stop()
  }
})

it.each([
  [dutch.replace('netflix.com/ns/ttml', 'netflix.com/ttml'), 'Publisher namespace mismatch'],
  [dutch.replace('movieID="123"', 'movieID="456"'), 'Content identity mismatch'],
  [xml.replace('textType="CC"', 'textType="SUBS_UNKNOWN"'), 'Unrecognized caption type'],
  [xml.replaceAll('123', '456').replace('textType="CC"', 'textType="SUBS"'), 'Content identity mismatch'],
  [xml.replace('123', '456'), 'Conflicting publisher values'],
  [xml.replace('synthetic-track', 'another'), 'Conflicting publisher values'],
  [withoutMovie, 'Missing movieID'],
  [withoutMovie.replace('<t:head>', '<t:head fixture:movieID="123">'), 'Unsupported movieID location'],
  [withoutMovie.replace('<t:metadata ', '<t:metadata other:movieID="123" '), 'Publisher namespace mismatch'],
  [withoutMovie.replace(/<t:head>[\s\S]*?<\/t:head>/, ''), 'Missing publisher metadata'],
  [xml.replace('xml:lang', 'lang'), 'Missing root language'],
  [xml.replace('es-419', ' '), 'Missing root language'],
  [xml.replace('es-419', 'und'), 'Invalid or undetermined language'],
  [xml.replace('es-419', 'invalid_tag'), 'Invalid or undetermined language'],
  ['<!DOCTYPE tt>' + xml, 'Disallowed DOCTYPE'],
] as const)('reports the first TTML rejection only (case %#)', (body, reason) => {
  const report = vi.fn()
  expect(candidate.identify(body, context, report)).toBeNull()
  expect(report.mock.calls).toEqual([[reason]])
})

it.each([
  ['SUBS', 'regular'],
  ['SUBTITLES', 'regular'],
  ['CC', 'cc'],
  ['SDH', 'sdh'],
  ['FORCED_NARRATIVE', 'forced'],
] as const)('preserves the %s category on Spanish XML responses', (value, captionType) => {
  const root = identifyNetflixSubtitle(new URL('/', url), { status: 200, content: { mimeType: 'text/xml', size: 1000 } })!
  const body = xml.replace('es-419', 'es').replace('textType="CC"', `textType="${value}"`)
  expect(root.identify(body, context)).toEqual({ contentId: '123', languageCode: 'es', captionType })
})

it('registers SUBS and CC separately without inferring a region from generic Spanish', async () => {
  const provider = new RegisteredSubtitleProvider()
  provider.activate(context.contentId)
  const spanish = dutch.replace('xml:lang="nl"', 'xml:lang="es"').replaceAll('publisher', 'nttm')
  for (const body of [spanish, spanish.replace('textType="SUBS"', 'textType="CC"')]) {
    const track = candidate.identify(body, context)!
    expect(provider.register(track, body)).toBe(true)
  }
  const tracks = await provider.discover(context.contentId, new AbortController().signal)
  expect(tracks.map(track => [track.languageCode, track.captionType])).toEqual([['es', 'regular'], ['es', 'cc']])
})

it('accepts a direct publisher element but never derives identity from a nested field or cue', () => {
  const id = '<fixture:movieID> 123 </fixture:movieID>'
  const direct = withoutMovie.replace('</t:metadata>', id + '</t:metadata>')
  expect(candidate.identify(direct, context)?.contentId).toBe('123')
  const report = vi.fn()
  expect(candidate.identify(direct.replace(id, '<fixture:wrapper>' + id + '</fixture:wrapper>'), context, report)).toBeNull()
  expect(report).toHaveBeenCalledWith('Unsupported movieID location')
  expect(candidate.identify(withoutMovie.replace('<t:body>', '<t:body fixture:movieID="123">'), context)).toBeNull()
})

it('excludes media, ambiguous resources, partial responses and lookalike origins before reading', () => {
  for (const mimeType of ['video/mp4', 'audio/mp4', 'application/octet-stream', 'text/plain']) {
    expect(identifyNetflixSubtitle(url, { status: 200, content: { size: 1000, mimeType } })).toBeNull()
  }
  for (const path of ['http://cdn.nflxvideo.net/range/0-999', 'https://cdn.nflxvideo.net.example/range/0-999', '/manifest', '/range/500-999']) {
    expect(identifyNetflixSubtitle(new URL(path, url), response)).toBeNull()
  }
  expect(identifyNetflixSubtitle(url, { ...response, status: 206 })).toBeNull()
  expect(identifyNetflixSubtitle(url, { status: 200 })).toBeNull()
  expect(candidate.accepts({ ...context, origin: 'https://example.org' })).toBe(false)
})

it('requires matching unambiguous episode metadata and language', () => {
  expect(candidate.accepts(context)).toBe(true)
  for (const body of [fixture, xml.replace('123', '456'), xml.replaceAll('123', '456'), xml.replace('es-419', ''), '<html/>']) {
    expect(candidate.identify(body, context)).toBeNull()
  }
})

it('registers two languages without relying on the candidate UUID', async () => {
  const provider = new RegisteredSubtitleProvider()
  provider.activate(context.contentId)
  for (const body of [xml, xml.replace('es-419', 'de-DE')]) {
    const track = candidate.identify(body, context)!
    expect(track.captionType).toBe('cc')
    expect(provider.register(track, body)).toBe(true)
    expect(provider.register(track, body)).toBe(false)
  }
  const tracks = await provider.discover(context.contentId, new AbortController().signal)
  expect(tracks.map(track => track.languageCode)).toEqual(['es-419', 'de-DE'])
})
