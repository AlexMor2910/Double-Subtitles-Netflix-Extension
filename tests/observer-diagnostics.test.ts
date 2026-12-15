import { createApp, reactive, shallowRef } from 'vue'
import { expect, it, vi } from 'vitest'
import SubtitleOverlay from '../src/components/SubtitleOverlay.vue'
import { panelState } from '../src/services/ObserverDiagnostics'
import { RegisteredSubtitleProvider } from '../src/services/RegisteredSubtitleProvider'
import { createSubtitleRegistrationSession } from '../src/services/SubtitleRegistrationSession'
import { rejectionCounts, type CompletedRequest } from '../src/services/SubtitleObservation'
import fixture from './fixtures/netflix-style.ttml?raw'

it('connects the DevTools entrypoint to the overlay and counts only the enabled session', async () => {
  vi.useFakeTimers()
  vi.stubEnv('NETFLIX_EXPERIMENT', 'true')
  const diagnostics = reactive(panelState())
  const observing = shallowRef(false)
  const sender = { id: 'test', url: 'chrome-extension://test/devtools.html' }
  const provider = new RegisteredSubtitleProvider(undefined, event => {
    if (event === 'track registered') diagnostics.registered++
    if (event === 'TTML parse failed') diagnostics.parseFailures++
  })
  const session = createSubtitleRegistrationSession(provider, sender.id, sender.url, 'https://www.netflix.com', () => '123', vi.fn())
  session.activate('123')
  const toggleObservation = (value: boolean) => {
    observing.value = value
    session.activate('123')
  }
  const container = document.createElement('div')
  const app = createApp(SubtitleOverlay, { playback: shallowRef(null), observing, diagnostics, toggleObservation })
  document.body.append(container)
  app.mount(container)
  const checkbox = container.querySelector('input')!
  const panel = container.querySelector('dl')!
  const addListener = vi.fn<(listener: (request: CompletedRequest) => void) => void>()
  const removeListener = vi.fn()
  const network = { onRequestFinished: { addListener, removeListener }, onNavigated: { addListener: vi.fn(), removeListener: vi.fn() } }
  const sendMessage = vi.fn(async (tab: number, message: any, options: { frameId: number }) => {
    if (tab !== 42 || options.frameId !== 0) throw new Error('Wrong destination')
    return session.receive(message, sender, diagnostics, observing.value)
  })
  vi.doMock('wxt/browser', () => ({ browser: { devtools: { inspectedWindow: { tabId: 42 }, network }, tabs: { sendMessage } } }))
  try {
    await import('../entrypoints/devtools/main')
    await vi.advanceTimersByTimeAsync(1)
    expect(panel.textContent).toContain('Connected')
    expect(addListener).not.toHaveBeenCalled()
    checkbox.click()
    await vi.advanceTimersByTimeAsync(2000)
    expect(panel.textContent).toContain('Listening')
    expect(panel.textContent).toContain('Enabled')
    expect(addListener).toHaveBeenCalledTimes(1)
    const emit = addListener.mock.calls[0]![0]
    const xml = fixture.replaceAll('synthetic-movie', '123').replace('synthetic-cc', 'CC')
    const url = 'https://cdn.nflxvideo.net/range/0-999'
    function complete(body: string, mimeType = 'application/ttml+xml') {
      const getContent = vi.fn<CompletedRequest['getContent']>(callback => callback(body))
      emit({ request: { url, method: 'GET' }, response: { status: 200, content: { size: 1000, mimeType } }, getContent })
      return getContent
    }
    sendMessage.mockResolvedValueOnce(undefined)
    const rejected = complete(xml)
    const media = complete('', 'video/mp4')
    complete('')
    complete('<invalid/>')
    complete(xml.replaceAll('123', '456'))
    complete(xml.replace('10000000', '0'))
    complete(xml)
    complete(xml)
    await vi.advanceTimersByTimeAsync(1000)
    expect(rejected).not.toHaveBeenCalled()
    expect(media).not.toHaveBeenCalled()
    expect(diagnostics.counts).toMatchObject({
      'request completed': 8, 'policy checked': 8, 'response matched': 7, 'context rejected': 1, 'body unavailable': 1,
      'metadata parse failed': 1, 'track unidentified': 2, 'registration declined': 2,
    })
    expect(panel.textContent).toContain('Parsing failures2')
    expect(panel.textContent).toContain('Registered tracks1')
    const content = { size: 1000, mimeType: 'application/ttml+xml' }
    const blocked = vi.fn()
    function rejectBeforeRead(method: string, target: string, response: CompletedRequest['response']) {
      emit({ request: { url: target, method }, response, getContent: blocked })
    }
    rejectBeforeRead('POST', 'invalid', { status: 404 })
    rejectBeforeRead('GET', 'invalid', { status: 404 })
    rejectBeforeRead('GET', 'invalid', { status: 200 })
    rejectBeforeRead('GET', url, { status: 206, content })
    rejectBeforeRead('GET', 'https://example.test/manifest', { status: 200 })
    rejectBeforeRead('GET', url, { status: 200 })
    rejectBeforeRead('GET', url, { status: 200, content: { size: 1000 } })
    rejectBeforeRead('GET', url, { status: 200, content: { ...content, size: 1_000_001 } })
    rejectBeforeRead('GET', 'https://cdn.nflxvideo.net/manifest', { status: 200, content })
    complete(xml.replace('http://www.netflix.com/ns/ttml#metadata', 'http://www.netflix.com/ttml#metadata'))
    complete(xml.replace('es-419', 'bad_tag'))
    complete(xml.replace('textType="CC"', 'textType="UNKNOWN"'))
    await vi.advanceTimersByTimeAsync(1000)
    expect(blocked).not.toHaveBeenCalled()
    const expected = {
      'Unsupported request method': 1, 'Unsupported response status': 2, 'Invalid response URL': 1,
      'Origin rejection': 1, 'Missing response metadata': 2, 'Response size rejection': 1,
      'Resource pathname rejection': 1, 'MIME type rejection': 1, 'Publisher namespace mismatch': 1,
      'Invalid or undetermined language': 1, 'Missing root language': 0, 'Missing publisher metadata': 0,
      'Missing movieID': 0, 'Unsupported movieID location': 0, 'Conflicting publisher values': 0, 'Disallowed DOCTYPE': 0,
      'Unrecognized caption type': 1, 'Content identity mismatch': 1,
    } satisfies typeof rejectionCounts
    expect(diagnostics.counts).toMatchObject(expected)
    expect(diagnostics.counts).toMatchObject({ 'request completed': 20, 'policy checked': 17, 'response matched': 10, 'observation failed': 0 })
    for (const [label, count] of Object.entries(expected)) expect(panel.textContent).toContain(label + count)
    expect(diagnostics.registered).toBe(1)
    const pulses = sendMessage.mock.calls.map(call => call[1]).filter(message => message.type === 'subtitle-observer-status')
    expect(JSON.stringify(pulses)).not.toMatch(/https|ttml|<invalid|headers/i)
    expect(session.receive(pulses[0], { ...sender, id: 'other' }, diagnostics)).toBeUndefined()
    session.activate('123')
    const stale = complete(xml)
    await vi.advanceTimersByTimeAsync(1)
    expect(stale).not.toHaveBeenCalled()
    checkbox.click()
    await vi.advanceTimersByTimeAsync(1000)
    expect(removeListener).toHaveBeenCalledWith(emit)
    expect(panel.textContent).toContain('Idle')
    addListener.mockImplementationOnce(() => { throw new Error('Unavailable') })
    checkbox.click()
    await vi.advanceTimersByTimeAsync(2000)
    expect(panel.textContent).toContain('Failed')
  } finally {
    window.dispatchEvent(new Event('pagehide'))
    app.unmount()
    container.remove()
    vi.doUnmock('wxt/browser')
    vi.unstubAllEnvs()
    vi.useRealTimers()
  }
})
