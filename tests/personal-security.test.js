import { expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import WordCue from '../src/components/WordCue.vue'
import { parseTTML, maxLocalBytes } from '../src/services/TTMLParser'
import { segmentWords } from '../src/services/wordSegments'
import { allowed, allowedVocabulary } from '../src/services/installedDictionary'
import xml from './fixtures/en.ttml?raw'

vi.mock('wxt/browser', () => ({ browser: {} }))

it('bounds segmentation and renders XML character data literally', () => {
  const text = '<img src=x onerror="throw 1">'
  const cue = parseTTML(xml.replace(/Greetings[^<]*/, '<![CDATA[' + text + ']]>')).cues[0]
  const root = document.createElement('div')
  const app = createApp(WordCue, { cue, language: 'en' })
  app.mount(root)
  expect(root.textContent).toContain(text)
  expect(root.querySelector('img')).toBeNull()
  app.unmount()
  const long = 'a '.repeat(4096)
  expect(segmentWords(long, 'en')[0].isWordLike).toBe(true)
  expect(segmentWords(long + 'x', 'en')).toEqual([{ text: long + 'x', start: 0, end: 8193, isWordLike: false }])
})

it('rejects invalid XML and numbers and enforces size and paragraph bounds before materializing cue arrays', () => {
  for (const bad of ['', '<tt>', '<!ENTITY test "x">' + xml, ...['NaNt','Infinityt','9'.repeat(350)+'t','-1t'].map(v => xml.replace('5t',v))]) {
    expect(() => parseTTML(bad)).toThrow()
  }
  expect(() => parseTTML(' '.repeat(maxLocalBytes+1))).toThrow(/size/)
  const original = Element.prototype.getElementsByTagNameNS
  const spy = vi.spyOn(Element.prototype, 'getElementsByTagNameNS').mockImplementation(function(ns, tag) {
    return this.localName === 'body' ? { length: 50001 } : original.call(this, ns, tag)
  })
  try { expect(() => parseTTML(xml)).toThrow(/Too many/) } finally { spy.mockRestore() }
})

it('accepts only finite ordered cues or controlled errors for 128 deterministic XML mutations', () => {
  let seed = 1602
  const random = () => seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  for (let i=0; i<128; i++) {
    const at = random() % xml.length
    let track
    try { track = parseTTML(xml.slice(0,at) + '<>&"0\0'[random()%6] + xml.slice(at+1)) }
    catch (error) {
      expect(error.constructor).toBe(Error)
      expect(error.message).toMatch(/^(Invalid|Unsupported|Nested|Subtitle)/)
      continue
    }
    let last = 0
    for (const cue of track.cues) {
      expect(last <= cue.startTime && cue.startTime < cue.endTime && Number.isFinite(cue.endTime)).toBe(true)
      last = cue.startTime
    }
  }
})

it('rejects malformed save and lookup envelopes before worker dispatch', () => {
  const sender = { id:'ext', tab:{}, frameId:0, url:'http://localhost/overlay-test.html' }
  const query = { type:'dictionary.lookup', word:'gehen', language:'de' }
  const save = { ticket:crypto.randomUUID(), type:'vocabulary.save', query, recordId:'a'.repeat(64), version:'b'.repeat(64) }
  const accepts = (m,s=sender) => allowedVocabulary(m,s,'ext',false)
  expect(accepts(save)).toBe(true)
  for (const s of [{id:'other'}, {tab:null}, {frameId:1}, {url:'https://example.invalid/'}]) expect(accepts(save,{ ...sender, ...s })).toBe(false)
  for (const bad of [null, [], {}, { ...query, word:123 }, { ...query, type:'other' }, { ...query, word:'a'.repeat(129) },
    { ...query, language:'??' }, { ...query, extra:{} }, Object.assign(Object.create(query),{x:1,y:1,z:1})]) {
    expect(allowed(bad,sender,'ext',false)).toBe(false)
    expect(accepts({ ...save, query:bad })).toBe(false)
  }
  for (const bad of [{ version:[] }, { recordId:'a'.repeat(65) }, { type:'review.rate' }, { extra:{} }]) expect(accepts({ ...save, ...bad })).toBe(false)
})

it('samples bounded parsing, segmentation and message costs', () => {
  const data = xml.replace(/<div>[\s\S]*?<\/div>/, '<div>' + '<p begin="1t" end="2t">Small cue</p>'.repeat(300) + '</div>')
  const sender = { id:'ext', tab:{}, frameId:0, url:'http://localhost/overlay-test.html' }
  const before = process.memoryUsage().heapUsed
  const start = performance.now()
  for (let i=0;i<10;i++) expect(parseTTML(data).cues.length).toBe(300)
  const parsed = performance.now()
  for (let i=0;i<100;i++) segmentWords('Wort '.repeat(i%2 ? 100 : 2000),'de')
  const segmented = performance.now()
  let accepted = 0
  for (let i=0;i<2000;i++) if (allowed({type:'dictionary.lookup', word:i%2?'gehen':'x'.repeat(129), language:'de'},sender,'ext',false)) accepted++
  expect(accepted).toBe(1000)
  console.log('parse, segment, messages ms, heap delta bytes',parsed-start,segmented-parsed,performance.now()-segmented,process.memoryUsage().heapUsed-before)
})
