// Windows developer regression. Run from repository root with Node 24 and ffmpeg.
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { evaluate } from './evaluate.mjs'
const expanded = process.argv.includes('--expanded')
const suffix = expanded ? '-top3000' : '-pilot'
import { compare } from './compare.mjs'

const chrome = process.argv.includes('--chrome')
let extension = resolve('.output', chrome ? 'chrome-mv3' : 'edge-mv3')
const profile = mkdtempSync(resolve(tmpdir(), 'dictionary-check-'))
const timing = process.argv.includes('--timing')
if (timing) {
  const copy = resolve(profile,'instrumented')
  cpSync(extension,copy,{recursive:true})
  extension = copy
  const script = resolve(copy,'background.js')
  writeFileSync(script, `(${instrument})();\n` + readFileSync(script,'utf8'))
}

// Disposable copy only. Interpret counters only for serial requests.
function instrument() {
  let storage, init
  for (const [prototype,key] of [[IDBFactory.prototype,'open'],[IDBObjectStore.prototype,'get'],[IDBIndex.prototype,'getAll']]) {
    const original = prototype[key]
    prototype[key] = function(...args) {
      const start = performance.now()
      const req = original.apply(this,args)
      req.addEventListener('success',()=>{
        void req.result
        if (key === 'open') init += performance.now()-start
        else storage += performance.now()-start
      })
      return req
    }
  }
  const event = chrome.runtime.onMessage
  const add = event.addListener.bind(event)
  event.addListener = listener => add((message,sender,reply)=>{
    const start = performance.now()
    storage = init = 0
    return listener(message,sender,result=>{
      reply({...result,measure:[init,storage,performance.now()-start-init-storage]})
    })
  })
}
const executable = chrome ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const work = resolve('scripts/dictionaries/work')
const cases = JSON.parse(readFileSync('scripts/dictionaries/cases.json'))
const video = resolve(work, 'fixture.webm')
execFileSync('ffmpeg', ['-loglevel','error','-y','-f','lavfi','-i','color=blue:s=320x180:d=60:r=2','-c:v','libvpx',video], { windowsHide: true })
const server = createServer((req, res) => {
  if (req.url === '/fixture.webm') {
    res.setHeader('Content-Type','video/webm')
    res.end(readFileSync(video))
  } else res.end(readFileSync('overlay-test.html','utf8').replace(/<script.*<\/script>/,'').replace('<video controls','<video src="/fixture.webm" muted controls'))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url = 'http://127.0.0.1:' + server.address().port + '/overlay-test.html'
console.log(profile)

function stats(times) {
  times.sort((a,b) => a-b)
  return [times.length, ...[.5,.95,1].map(p => +times[Math.ceil(times.length*p)-1].toFixed(3))]
}

async function run(restart) {
  const start = performance.now()
  const child = spawn(executable, ['--headless=new','--remote-debugging-pipe','--no-first-run','--no-default-browser-check',
    '--enable-unsafe-extension-debugging','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
    '--user-data-dir='+profile,...(chrome ? [] : ['--disable-extensions-except='+extension,'--load-extension='+extension]),'about:blank'],
    { windowsHide:true, stdio:['ignore','ignore','ignore','pipe','pipe'] })
  let buffer = '', seq = 0
  const pending = new Map(), contexts = new Map()
  let externalRequests = 0
  child.stdio[4].setEncoding('utf8').on('data', chunk => {
    buffer += chunk
    while (buffer.includes('\0')) {
      const n = buffer.indexOf('\0')
      const m = JSON.parse(buffer.slice(0,n))
      if (m.method === 'Network.requestWillBeSent' && /^https?:/.test(m.params.request.url)
        && new URL(m.params.request.url).hostname !== '127.0.0.1') externalRequests++
      buffer = buffer.slice(n+1)
      if (m.method === 'Runtime.executionContextCreated' && m.params.context.origin.startsWith('chrome-extension:')) contexts.set(m.sessionId,m.params.context.id)
      pending.get(m.id)?.(m)
      pending.delete(m.id)
    }
  })
  function send(method, params = {}, sessionId) {
    return new Promise((ok, fail) => {
      const id = ++seq
      const timeout = setTimeout(() => fail(Error('Timeout '+method)),60000)
      pending.set(id, m => {
        clearTimeout(timeout)
        if (m.error) fail(Error(method + JSON.stringify(m.error)))
        else ok(m.result)
      })
      child.stdio[3].write(JSON.stringify({ id, method, params, sessionId })+'\0')
    })
  }
  async function page(address) {
    const { targetId } = await send('Target.createTarget',{ url:address })
    const { sessionId } = await send('Target.attachToTarget',{ targetId,flatten:true })
    const call = (method, params) => send(method,params,sessionId)
    await call('Runtime.enable')
    async function evaluate(expression, isolated=false) {
      const r = await call('Runtime.evaluate',{ expression,awaitPromise:true,returnByValue:true,contextId:isolated ? contexts.get(sessionId) : undefined })
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
      return r.result.value
    }
    await wait(400)
    if (address === url) {
      for (let i=0; i<100 && !contexts.has(sessionId); i++) await wait(100)
      assert(contexts.has(sessionId), 'Extension content world did not load')
    }
    return { call,evaluate }
  }
  try {
    console.log((await send('Browser.getVersion')).product)
    const id = chrome ? (await send('Extensions.loadUnpacked',{path:extension})).id : createHash('sha256').update(extension,'utf16le').digest('hex').slice(0,32).replace(/./g,c=>String.fromCharCode(97+parseInt(c,16)))
    let worker
    for (let i=0;i<50 && !worker;i++) {
      await wait(100)
      worker = (await send('Target.getTargets')).targetInfos.find(t => t.url === 'chrome-extension://'+id+'/background.js')
    }
    console.log('launch to worker target',worker ? performance.now()-start : 'not observed')
    const base = 'chrome-extension://'+id+'/'
    const tab = await page(url)
    async function offline(t) {
      await t.call('Network.enable')
      await t.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
    }
    await offline(tab)
    async function bench(t, queries, count) {
      return t.evaluate(`(async()=>{
        const times=[], statuses=[], words=[], parts=[]
        const queries=${JSON.stringify(queries)}
        for(let i=0;i<${count};i++){
          const [language,word]=queries[i%queries.length]
          const start=performance.now()
          const result=await chrome.runtime.sendMessage({type:'dictionary.lookup',language,word})
          times.push(performance.now()-start)
          if(result.measure) parts.push([...result.measure,times.at(-1)-result.measure.reduce((a,b)=>a+b)])
          statuses.push(result.status)
          if(i<queries.length) words.push(result.candidates?.map(c=>c.word))
        }
        return {times,statuses,words,parts}
      })()`,true)
    }
    const queries = Object.entries(cases).flatMap(([code, row]) => row[1].split(' ').map(word=>[code,word]))
    if (restart) {
      if (expanded) {
        const persisted = await bench(tab,[['de','ging'],['en','coffee']],2)
        assert(persisted.words[0].includes('gehen') && persisted.words[1].includes('coffee'))
        console.log('first after restart',persisted.times)
      }
      const first = await bench(tab,[['es-MX','fui']],1)
      console.log('restart',first)
      assert(first.words[0].includes('ser'))
      await tab.call('ServiceWorker.enable')
      await tab.call('ServiceWorker.stopAllWorkers')
      await wait(500)
      const running = async () => (await send('Target.getTargets')).targetInfos.find(t => t.url === base+'background.js')
      assert(!await running(), 'worker did not stop')
      const cold = await bench(tab,[['es-MX','fui']],1)
      assert(cold.words[0].includes('ir') && cold.words[0].includes('ser'))
      console.log('worker restart',cold.times)
      const {sessionId} = await send('Target.attachToTarget',{targetId:(await running()).targetId,flatten:true})
      const workerCall = (method,params) => send(method,params,sessionId)
      await workerCall('HeapProfiler.collectGarbage')
      console.log('worker heap',await workerCall('Runtime.getHeapUsage'))
      return
    }
    const supported = expanded ? queries.filter(([l,w])=>!(l==='de' && w==='Schloss')) : queries
    const options = await page(base+'options.html')
    const target = (await send('Target.getTargets')).targetInfos.find(t=>t.url===base+'background.js')
    const monitor = await send('Target.attachToTarget',{targetId:target.targetId,flatten:true})
    await send('Network.enable',{},monitor.sessionId)
    const ev = options.evaluate
    assert.equal((await bench(tab,[['de','ging']],1)).statuses[0],'notInstalled')
    await ev(`new Promise(resolve => navigator.locks.request('dictionary-install-de', () =>
      new Promise(done => { globalThis.releaseInstall = done; resolve(true) })))`)
    assert.equal((await bench(tab,[['de','ging']],1)).statuses[0],'installing')
    await ev('releaseInstall()')
    await wait(1000)
    console.log(await ev('document.body.innerText.slice(0,120)'))
    await ev('globalThis.files=[];void 0')
    async function install(name, expected='Installed') {
      const {root} = await options.call('DOM.getDocument')
      const {nodeId} = await options.call('DOM.querySelector',{nodeId:root.nodeId,selector:'input'})
      await options.call('DOM.setFileInputFiles',{nodeId,files:[resolve(work,name+'.dict')]})
      const start = performance.now()
      await ev("document.querySelector('button').click()")
      let status, peak=0, intermediate=0
      do {
        await wait(10)
        peak=Math.max(peak,(await options.call('Runtime.getHeapUsage')).usedSize)
        const state=await ev("[document.querySelector('[role=status]').textContent,document.querySelector('progress')?.value]")
        status=state[0]
        if (state[1]>0 && state[1]<100) intermediate++
      } while (status.includes('Working') && performance.now()-start<180000)
      console.log(name, status, intermediate, Math.round(performance.now()-start),peak,await ev('navigator.storage.estimate().then(x=>x.usage)'))
      assert(status.includes(expected),status)
      if (expected==='Installed' && name.endsWith('-pilot')) await ev("files.push(document.querySelector('input').files[0])")
    }
    if (expanded && process.argv.includes('--fresh')) {
      for (const code of ['de','es','en']) {
        const usage = () => ev('navigator.storage.estimate().then(x=>x.usageDetails.indexedDB||0)')
        const before = await usage()
        await install(code+suffix)
        const probe = queries.filter(([lang])=>lang===code)
        const first = await bench(tab,probe,1)
        assert.equal(first.statuses[0],'found')
        console.log('fresh',code,first.times,await usage()-before)
        const article = await ev("Array.from(document.querySelectorAll('article')).find(a=>a.textContent.trim().startsWith('"+code+"')).textContent")
        const info = JSON.parse(readFileSync(resolve(work,code+suffix+'.report.json')))
        for (const value of [info.targets, info.defined, info.forms, info.frequency.attribution]) assert(article.includes(value))
      }
      const repeat = await bench(tab,[['es-MX','fui']],60)
      assert(repeat.words[0].includes('ir') && repeat.words[0].includes('ser'))
      console.log('fresh repeat',stats(repeat.times))
      if (timing) console.log('repeat init/storage/processing/transport',[0,1,2,3].map(i=>stats(repeat.parts.map(p=>p[i]))))
      const long = await bench(tab,supported,1200)
      assert(long.statuses.every(s=>s==='found'))
      console.log('sustained',stats(long.times))
      await ev("document.querySelectorAll('article button')[1].click()")
      for (let i=0;i<900 && await ev("!!document.querySelector('progress')");i++) await wait(100)
      assert.deepEqual((await bench(tab,[['de','ging'],['es','fui'],['en','coffee']],3)).statuses,['notInstalled','found','found'])
      await install('de'+suffix)
      assert.equal(externalRequests,0)
      return
    }
    for (const code of ['de','es','en']) await install(code)
    const first = await bench(tab,queries,30)
    console.log('sample',stats(first.times))
    assert(first.statuses.every(s=>s==='found'))
    assert.deepEqual(first.words[12].sort(),['ir','ser'])
    assert(first.words[25].includes('see'))
    const special = await bench(tab,[['es','an\u0303o'],['es','ano'],['fr','bank'],['de','bank'],['de','gehst']],5)
    assert.deepEqual(special.statuses,['found','missing','unsupported','missing','found'])
    assert(special.words[4].includes('gehen'))
    if (expanded) await evaluate(tab,work,(chrome?'chrome':'edge')+'-sample')
    await install('de','Already installed')
    const sample = readFileSync(resolve(work,'de.dict'))
    const offset = 72 + Number(sample.subarray(0,8))
    const manifest = JSON.parse(sample.subarray(72,offset))
    function fixture(name, header, body) {
      const bytes = Buffer.from(JSON.stringify(header))
      const prefix = String(bytes.length).padStart(8,'0') + createHash('sha256').update(bytes).digest('hex')
      writeFileSync(resolve(work,name+'.dict'),Buffer.concat([Buffer.from(prefix),bytes,body]))
    }
    fixture('incompatible',{...manifest,schema:2},sample.subarray(offset))
    await install('incompatible','Incompatible')
    fixture('bad-credit',{...manifest,attribution:''},sample.subarray(offset))
    await install('bad-credit','Invalid dictionary')
    const malformed = Buffer.from(sample.subarray(offset).toString().replace('"lexical":true','"lexical":null'))
    fixture('malformed',{...manifest,blocks:[[malformed.length,createHash('sha256').update(malformed).digest('hex')]]},malformed)
    await install('malformed','Invalid dictionary')
    await ev('globalThis.estimate=navigator.storage.estimate.bind(navigator.storage); navigator.storage.estimate=async()=>({usage:1,quota:2});void 0')
    await install('es'+suffix,'quota')
    await ev('navigator.storage.estimate=estimate;void 0')
    assert.equal((await bench(tab,[['es','fui']],1)).statuses[0],'found')
    const broken = readFileSync(resolve(work,'de'+suffix+'.dict'))
    broken[broken.length-2] ^= 1
    writeFileSync(resolve(work,'broken.dict'),broken)
    await install('broken','Integrity')
    // Close a second management page immediately after its first staged batch.
    const interrupted = await page(base+'options.html')
    const {root} = await interrupted.call('DOM.getDocument')
    const {nodeId} = await interrupted.call('DOM.querySelector',{nodeId:root.nodeId,selector:'input'})
    await interrupted.call('DOM.setFileInputFiles',{nodeId,files:[resolve(work,'de'+suffix+'.dict')]})
    await interrupted.evaluate(`new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
        if(document.querySelector('progress')?.value>0){
          observer.disconnect()
          resolve(true)
        }
      })
      observer.observe(document.body,{subtree:true,attributes:true,childList:true})
      document.querySelector('button').click()
    })`)
    await interrupted.call('Page.close')
    await wait(300)
    assert.equal(await ev("document.querySelector('article strong').textContent.includes('25 entries')"),true)
    await page(base+'options.html')
    await wait(400)
    assert.equal((await bench(tab,[['de-DE','ging']],1)).statuses[0],'found')
    await ev("document.querySelectorAll('article button')[1].click()")
    await wait(200)
    assert.equal((await bench(tab,[['de','ging']],1)).statuses[0],'notInstalled')
    for (const code of ['de','es','en']) await install(code+'-pilot')
    if (expanded) {
      await evaluate(tab,work,(chrome?'chrome':'edge')+'-pilot')
      console.log('pilot mixed',stats((await bench(tab,supported,90)).times))
      console.log('pilot repeat',stats((await bench(tab,[['es-MX','fui']],60)).times))
      for (const code of ['de','es','en']) {
        const replacing = install(code+suffix)
        await wait(90)
        const test = await bench(tab,queries.filter(([l])=>l===code).slice(0,1),3)
        assert(test.statuses.every(s=>s==='found'))
        await replacing
        console.log('first',code,(await bench(tab,queries.filter(([l])=>l===code),1)).times)
      }
      await evaluate(tab,work,(chrome?'chrome':'edge')+'-expanded')
      await install('en'+suffix,'Already installed')
      assert.equal((await bench(tab,[['en','coffee']],1)).statuses[0],'found')
      await install('en')
      assert.equal((await bench(tab,[['en','coffee']],1)).statuses[0],'missing')
      await install('en'+suffix)
      assert.equal((await bench(tab,[['en','coffee']],1)).statuses[0],'found')
      console.log('dense',stats((await bench(tab,[['en','saw']],60)).times))
    }
    await options.call('HeapProfiler.collectGarbage')
    console.log('retained',await options.call('Runtime.getHeapUsage'))
    console.log('storage',await ev('navigator.storage.estimate()'))
    const other = await page(url)
    await offline(other)
    for (const [label,list,n] of [['mixed',supported,90],['repeat',[['es-MX','fui']],60],['miss',[['en','zzzzunknown']],60]]) {
      const r = await bench(tab,list,n)
      console.log(label,stats(r.times),new Set(r.statuses))
      if (timing) console.log('init/storage/processing/transport', [0,1,2,3].map(i=>stats(r.parts.map(p=>p[i]))))
      assert(r.statuses.every(s=>s===(label==='miss'?'missing':'found')))
    }
    const pair = await Promise.all([bench(tab,[['de','ging']],30),bench(other,[['en','saw']],30)])
    console.log('concurrent',stats(pair.flatMap(p=>p.times)),pair.map(p=>p.words))
    assert(pair[0].words[0].includes('gehen') && pair[1].words[0].includes('see'))
    if (process.argv.includes('--compare')) {
      const comparison = await ev(`(${compare})(files,${JSON.stringify(queries)})`)
      console.log('shards',comparison.duration,comparison.bytes,comparison.results.map(([cold,times])=>[cold,stats(times)]))
      console.log('random',comparison.random.map(stats))
    }
    await tab.call('Page.bringToFront')
    const inspect = process.argv.includes('--popover')
    if (inspect) await tab.call('Emulation.setDeviceMetricsOverride',{width:1200,height:860,deviceScaleFactor:1,mobile:false})
    async function capture(name) {
      await wait(250)
      const fits = await overlay(`function(){
        const box=this.querySelector('.dictionary').getBoundingClientRect()
        const v=document.querySelector('video').getBoundingClientRect()
        return [box.left-v.left,box.top-v.top,Math.min(innerWidth,v.right)-box.right,Math.min(innerHeight,v.bottom)-box.bottom]
      }`)
      console.log(name,fits)
      assert(fits.every(n=>n>=-1))
      const shot=await tab.call('Page.captureScreenshot',{format:'png'})
      writeFileSync(resolve(work,name+'.png'),Buffer.from(shot.data,'base64'))
    }
    await tab.evaluate(`(()=>{
      const send = chrome.runtime.sendMessage.bind(chrome.runtime)
      chrome.runtime.sendMessage = async (...args) => {
        const result = await send(...args)
        globalThis.replyAt = performance.now()
        return result
      }
    })()`,true)
    const tree = await tab.call('DOM.getDocument',{depth:-1,pierce:true})
    function find(node) {
      if (node.nodeName==='BILINGUAL-SUBTITLE-OVERLAY') return node.shadowRoots[0]
      return node.children?.map(find).find(Boolean)
    }
    const shadow = find(tree.root)
    assert(shadow)
    const {object} = await tab.call('DOM.resolveNode',{nodeId:shadow.nodeId})
    async function overlay(fn) {
      const r = await tab.call('Runtime.callFunctionOn',{objectId:object.objectId,functionDeclaration:fn,awaitPromise:true,returnByValue:true})
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description)
      return r.result.value
    }
    for (const [language,word,expected] of [['de-DE','gegangen','gehen'],['es-MX','fui','ser'],['en-US','saw','see']]) {
      await overlay(`function(){
        const input=this.querySelector('#subtitle-file-1')
        const data=new DataTransfer()
        data.items.add(new File(['<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttp="http://www.w3.org/ns/ttml#parameter" ttp:tickRate="1000" xml:lang="${language}"><body><div><p begin="0t" end="59000t">${word}${inspect && word==='saw'?' zzzunknown bank':''}</p></div></body></tt>'],'test.ttml'))
        input.files=data.files
        input.dispatchEvent(new Event('change',{bubbles:true}))
      }`)
      await wait(200)
      await tab.evaluate('document.querySelector("video").play()')
      await wait(100)
      const result = await overlay(`async function(){
        const start=performance.now()
        if(!this.querySelector('.subtitle-word')) throw Error(document.querySelector('video').currentTime+' '+this.textContent.slice(0,700))
        this.querySelector('.subtitle-word').click()
        for(let i=0;i<100;i++){
          await new Promise(r=>setTimeout(r,2))
          const text=this.querySelector('.dictionary')?.textContent
          if(text&&!text.includes('Looking up')) return [text.slice(0,90),text.includes('${expected}'),performance.now()-start,document.querySelector('video').paused,performance.now()]
        }
      }`)
      console.log('overlay',result)
      assert(result?.[1] && result[3])
      console.log('reply to DOM poll',result[4] - await tab.evaluate('replyAt',true))
      if (inspect) await capture(word)
      if (inspect && word==='fui') {
        assert(await overlay(`function(){
          this.querySelectorAll('.dictionary nav button')[1].click()
          const body=this.querySelector('.dictionary-body')
          return body.scrollTop>0 && this.activeElement.textContent.includes('ser')
        }`))
      }
    }
    if (inspect) {
      const heap = async () => {
        await tab.call('HeapProfiler.collectGarbage')
        return (await tab.call('Runtime.getHeapUsage')).usedSize
      }
      const click = async index => overlay(`async function(){
        const word=this.querySelectorAll('.subtitle-word')[${index}]
        const start=performance.now()
        word.click()
        await Promise.resolve()
        const panel=this.querySelector('.dictionary')
        if (!panel?.textContent.includes('Looking up')) throw Error('loading')
        const loading=performance.now()-start
        const rect=panel.getBoundingClientRect()
        await new Promise(resolve=>{
          const observer=new MutationObserver(()=>{
            if (!panel.textContent.includes('Looking up')) {
              observer.disconnect()
              resolve()
            }
          })
          observer.observe(panel,{childList:true,subtree:true,characterData:true})
        })
        const height=panel.offsetHeight
        if(!height || !panel.querySelector('section, p')) throw Error('empty')
        return [loading,performance.now()-start,performance.now(),rect.width]
      }`)
      await click(1)
      assert(await overlay("function(){return this.querySelector('.dictionary').textContent.includes('No entry')}"))
      await capture('missing')
      const close = () => overlay("function(){this.querySelector('.dictionary button').click()}")
      await close()
      const before = await heap()
      const samples=[]
      for(let i=0;i<40;i++){
        const row = await click(i%2 ? 0 : 2)
        row[2]-=await tab.evaluate('replyAt',true)
        samples.push(row)
        await close()
      }
      console.log('loading/populated/render', [0,1,2].map(i=>stats(samples.map(r=>r[i]))),'heap',before,await heap())
      await click(2)
      const shifts = await tab.evaluate(`(async()=>{
        const raf=window.requestAnimationFrame
        const costs=[]
        window.requestAnimationFrame=function(fn){
          return raf.call(window,t=>{
            const start=performance.now()
            fn(t)
            costs.push(performance.now()-start)
          })
        }
        try {
          for(let i=0;i<24;i++){
            window.dispatchEvent(new Event('resize'))
            await new Promise(resolve=>raf.call(window,resolve))
          }
        } finally {window.requestAnimationFrame=raf}
        return costs
      })()`,true)
      console.log('resize callbacks', shifts.length ? stats(shifts) : 'none')
      assert(await overlay("function(){const b=this.querySelector('.dictionary-body'); b.scrollTop=500;return b.scrollTop>0}"))
      await tab.evaluate('document.body.style.maxWidth="300px"')
      await capture('compact')
      await tab.call('Emulation.setDeviceMetricsOverride',{width:480,height:680,deviceScaleFactor:1.5,mobile:false})
      await capture('scaled')
      await tab.call('Emulation.setDeviceMetricsOverride',{width:1200,height:860,deviceScaleFactor:1,mobile:false})
      await tab.evaluate('document.body.style.maxWidth="none"')
      await capture('large')
      await tab.call('Runtime.evaluate',{expression:'document.querySelector("[data-subtitle-player]").requestFullscreen()',userGesture:true,awaitPromise:true})
      await wait(300)
      assert(await tab.evaluate('!!document.fullscreenElement'))
      await capture('fullscreen')
      await tab.evaluate('document.exitFullscreen()')
      await capture('exit')
      await tab.call('Input.dispatchMouseEvent',{type:'mousePressed',x:4,y:4,button:'left',clickCount:1})
      await tab.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:4,y:4,button:'left',clickCount:1})
      await wait(150)
      assert(await overlay("function(){return !this.querySelector('.dictionary')}"))
      const point = await tab.evaluate(`(()=>{const r=document.querySelector('video').getBoundingClientRect();return {x:r.left+28,y:r.bottom-46}})()`)
      await tab.call('Input.dispatchMouseEvent',{type:'mouseMoved',...point})
      await wait(250)
      for (const type of ['mousePressed','mouseReleased']) await tab.call('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1})
      await wait(250)
      console.log('native playback advancing',await tab.evaluate("!document.querySelector('video').paused"))
      await tab.evaluate('document.body.style.maxWidth="520px"')
      await overlay(`function(){
        for(const slot of [0,1]){
          const data=new DataTransfer()
          const text=slot?'bank children working better saw<br/>saw mice went read bank':'Upper track'
          data.items.add(new File(['<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttp="http://www.w3.org/ns/ttml#parameter" ttp:tickRate="1000" xml:lang="en"><body><div><p begin="0t" end="59000t">'+text+'</p></div></body></tt>'],'lines.ttml'))
          const input=this.querySelector('#subtitle-file-'+slot)
          input.files=data.files
          input.dispatchEvent(new Event('change',{bubbles:true}))
        }
      }`)
      await wait(400)
      await click(0)
      await capture('left')
      await click(9)
      await capture('right')
      await ev(`chrome.tabs.query({active:true,currentWindow:true}).then(([t])=>chrome.tabs.setZoom(t.id,1.25))`)
      await wait(350)
      assert.equal(await tab.evaluate('devicePixelRatio'),1.25)
      await capture('zoom')
      await tab.evaluate('document.body.style.maxWidth="870px"')
      await wait(350)
      await overlay("function(){this.querySelector('.captions').style.setProperty('--lift','100%')}")
      await capture('top')
      assert(await overlay("function(){return this.querySelector('.dictionary').dataset.side==='below'}"))
    }
    if (expanded && process.argv.includes('--sweep')) {
      for (const code of ['de','es','en']) {
        const {ranking} = JSON.parse(readFileSync(resolve(work,code+'-top3000.targets.json')))
        const results = []
        for (let i=0;i<ranking.length;i+=50) {
          const batch = ranking.slice(i,i+50).map(r=>r.lemma)
          const rows = await tab.evaluate(`(async()=>{
            const rows=[]
            for(const word of ${JSON.stringify(batch)}) {
              const start=performance.now()
              const r=await chrome.runtime.sendMessage({type:'dictionary.lookup',language:'${code}',word})
              rows.push({word,status:r?.status??'segmentation',defined:r?.candidates?.some(c=>c.word.normalize()===word && c.senses.some(s=>s.definitions.length)),ms:performance.now()-start})
            }
            return rows
          })()`,true)
          results.push(...rows)
        }
        writeFileSync(resolve(work,code+'-sweep.json'),JSON.stringify(results))
        console.log(code,'sweep',stats(results.map(r=>r.ms)),results.filter(r=>r.defined).length,
          results.filter(r=>!['found','missing'].includes(r.status)).map(r=>r.word))
      }
    }
    assert.equal(externalRequests,0)
  } finally {
    await send('Browser.close')
    await once(child,'exit')
  }
}
try {
  await run(false)
  await run(true)
} finally {
  server.close()
}
