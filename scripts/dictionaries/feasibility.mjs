// Node-only offline diagnostics. A fresh process per file, no persistent database.
import 'fake-indexeddb/auto'
import { registerHooks } from 'node:module'
import { openAsBlob, readFileSync, writeFileSync, openSync, readSync, closeSync, writeSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const [lang, tier] = process.argv.slice(2)
const english = process.argv[4] === '--english'
const repeat = english && process.argv[5] === 'repeat'
if(english) assert.equal(lang,'en')
assert(['de','es','en'].includes(lang) && (['3000','5000','10000','20000'].includes(tier) || english && ['30000','40000','50000'].includes(tier)))
registerHooks({
  resolve(specifier, context, next){
    return next(specifier.startsWith('.') && !specifier.endsWith('.ts') ? specifier+'.ts' : specifier, context)
  }
})
const store = await import('../../src/services/dictionaryStore.ts')
Object.defineProperty(globalThis,'navigator',{value:{ locks:{ request:(_,fn)=>fn(), query:async()=>({held:[]}) }, storage:{estimate:async()=>({})} }})
const production = process.argv[4] === '--production'
const corrected = process.argv[4] === '--spanish-links'
const spanish = corrected || process.argv[4] === '--spanish'
if(spanish) assert.equal(lang,'es')
const streamed = english || spanish
const german = production || process.argv[4] === '--german'
const identities = new Map()
const vocabulary = production || streamed ? await import('../../src/services/vocabulary.ts') : undefined
if(german) assert.equal(lang,'de')
const study = streamed || german || process.argv[4] === '--pipeline'
const base = english ? 'work/m205/' : spanish ? 'work/m204/' : production ? 'work/prod203/' : german ? 'work/m203/' : 'work/m202/'
const freshEnglish = english && process.argv[6] === '--prod205'
const suffix = (corrected?'links/':'')+(repeat?'repeat/':'new/')+lang+'/'
const root = (freshEnglish ? 'work/prod205/' : base)+suffix
const input = freshEnglish && tier !== '30000' ? base+suffix : root
const path = study ? input+tier+'/trial.dict' : tier === '3000' ? 'work/'+lang+'-top3000.dict' : 'work/m201/'+lang+'/'+tier+'.dict'
const file = await openAsBlob(path)
const {segmentWords} = await import('../../src/services/wordSegments.ts')
const tokenize = file => JSON.parse(readFileSync(base+file))
  .flatMap(text=>segmentWords(text,lang)).filter(s=>s.isWordLike).map(s=>s.text.normalize())
const corpus = study ? tokenize(lang+'.sections.json') : []
const play = german || streamed ? tokenize('play.json') : []
assert(play.every(w=>w.length<=128 && !/[\s\p{Cc}]/u.test(w)))
assert(corpus.every(w=>w.length<=128 && !/[\s\p{Cc}]/u.test(w)))
const words = {
  de:'Haus qzxmissing Bank gegangen Höhle Oberteil Enttäuschung Schwarm irgendwelchen Morgen morgen Essen essen Sie sie Gehen Häusern',
  es:'casa qzxmissing fui tuvimos año ano niñas niños vos vosotros ustedes hablas hablás comiéndolo té te',
  en:'house qzxmissing saw went children mice colour color centre center read better'
}[lang].split(' ')
if(english) {
  words.push(..."gone written brought feet geese worse best worst don't isn't would've lead wind Polish polish May may don’t isn’t would’ve well-known self-aware café".split(' '),
    'give up','figure out','look after','cafe\u0301')
  const parts = file => JSON.parse(readFileSync(base+file)).flatMap(t=>segmentWords(t,lang))
  for(const file of ['en.sections.json','play.json']){
    const all=parts(file)
    console.log(file,all.length,all.filter(s=>!s.isWordLike).length)
  }
}
if(spanish) words.push(...'haya hubiera quepo si sí el él termino término terminó alto alta altos altas dímelo hacerlo diciéndoselo tienes tenés tenéis ordenador computadora coche carro vino sobre bajo pingüino vergüenza pinguino verguenza tengáis habló hablo dimelo decírmelo decirlo prefiero qzxñ'.split(' '))
if(production) {
  assert(['3000','20000'].includes(tier))
  words.push('Straße','Strasse','Straßen','aufgestanden','Höhlen','Schwärmen','Enttäuschungen','Oberteilen','irgendwelche')
}
const sweep = JSON.parse(readFileSync('work/'+lang+'-sweep.json')).filter(x=>x.status==='found')
const targets = JSON.parse(readFileSync('work/'+lang+'-top3000.targets.json')).ranking.map(r=>r.lemma)
const control = german || streamed ? JSON.parse(readFileSync(base+'keys.json')) : []
const now = () => performance.now()
const bytes = x => Buffer.byteLength(JSON.stringify(x))
const hash = x => createHash('sha256').update(x).digest('hex')
const version = await file.slice(8,72).text()
const header = JSON.parse(await file.slice(72,72+Number(await file.slice(0,8).text())).text())
const add = IDBObjectStore.prototype.add
let sink=0, size=0, index=0, heap=0
const ids=new Set()
const keys=new Set(words.map(w=>w.normalize()))
const wanted=new Set([...keys,...targets,...corpus,...play,...control,...sweep.map(x=>x.word.normalize())])
for(const w of [...wanted]) for(const k of store.fallbackKeys(lang,w)) wanted.add(k)
for(const w of [...keys]) for(const k of store.fallbackKeys(lang,w)) keys.add(k)
const links=new Set()
const extra=new Set()
const records=new Map()
const selected=new Map()
let samples=0
const sample = () => {
  heap=Math.max(heap,process.memoryUsage().heapUsed)
  if(streamed && ++samples%48===0) globalThis.gc?.()
}
// Dry validation sink. Retain only probe data. Measure logical JSON payload separately.
IDBObjectStore.prototype.add=function(row, pk) {
  if(this.name!=='entries') return add.call(this,row,pk)
  const t=now()
  assert(!ids.has(pk[1]))
  ids.add(english ? Buffer.from(pk[1]).toString() : pk[1])
  size+=bytes(row)+bytes(pk)
  for(const surface of row.surfaces) index+=bytes(surface)+bytes(pk)
  const e=row.entry
  if(keys.has(e.key)) for(const s of e.senses) for(const l of s.links) extra.add(l.key)
  if(wanted.has(e.key)) for(const s of e.senses) for(const l of s.links) links.add(l.key)
  sink+=now()-t
}
const start=now()
await store.install(file,sample,production || streamed ? {language:lang} : undefined)
if(production || streamed) {
  assert.equal(ids.size, header.entries)
  assert.equal((await store.installed())[0].version,version)
}
const dry=now()-start
if(english){
  assert.equal(header.id,'enwiktionary-en')
  assert.equal(header.vocabulary.targets,Number(tier))
  console.log('validated',version,ids.size,size,index,dry.toFixed(1),heap,process.resourceUsage().maxRSS)
}
IDBObjectStore.prototype.add=add
await store.removePack(lang,version)
ids.clear()
if(repeat) process.exit(0)
if(streamed) globalThis.gc?.()
let offset=72+Number(await file.slice(0,8).text())
for(const [length] of header.blocks){
  const text=await file.slice(offset,offset+length).text()
  const end = offset+length
  for(const line of text.trimEnd().split('\n')){
    const e=JSON.parse(line)
    const ref=[offset,Buffer.byteLength(line)]
    offset+=ref[1]+1
    for(const k of new Set([e.key,...e.forms.map(f=>f.key)])){
      if(keys.has(k)||extra.has(k)) selected.set(e.id,e)
      if(!english&&!wanted.has(k)&&!links.has(k)) continue
      if(!records.has(k)) records.set(english ? Buffer.from(k).toString() : k,[])
      records.get(k).push(ref)
    }
  }
  assert.equal(offset,end)
  if(streamed && ++samples%64===0) globalThis.gc?.()
}
const fd=openSync(path,'r')
const rowCache=new Map()
function readRow([at,length]){
  if(rowCache.has(at)) return rowCache.get(at)
  const buf=Buffer.allocUnsafe(length)
  assert.equal(readSync(fd,buf,0,length,at),length)
  const row=JSON.parse(buf)
  if(streamed && row.forms.length>10){
    if(rowCache.size>=48) rowCache.delete(rowCache.keys().next().value)
    rowCache.set(at,row)
  }
  return row
}
const checks=new Map(), metrics=new Map(), original=new Set([...targets,...control])
const keepMetrics = new Set([...targets,...corpus,...play,...sweep.map(x=>x.word.normalize())])
const controlKeys = new Set(control)
const controlTotals = [control.length,0,0,0,0,0]
if(english){
  assert.equal(records.size,header.vocabulary.forms)
  for(const k of records.keys()){
    wanted.add(k)
    original.add(k)
  }
}
const output=streamed ? openSync(root+tier+(english?'/indexed.jsonl':'/results.jsonl'),english?'wx':'w') : undefined
const guarded = new Set()
const controlMiss = new Set()
let lost=0, failed=0
const hits=new Set(), defined=new Set()
for(const word of wanted){
  let remaining=64
  let reads=0
  try {
    let direct=false
    const r=await store.resolveSpellings(lang,word,false,async k=>{
      reads++
      const rows=records.get(k)??[]
      if(k===word && rows.length) direct=true
      remaining-=rows.length
      assert(remaining>=0)
      return rows.map(readRow)
    })
    if(english && controlKeys.has(word) && r.status!=='found') controlMiss.add(word)
    if(r.status==='found'){
      if((production || streamed) && original.has(word)) {
        if(english && identities.size>=1024) identities.clear()
        for(const c of r.candidates) {
          if(!identities.has(c.recordId)) {
            identities.set(c.recordId,[await vocabulary.lexicalIdentity(lang,c),hash(JSON.stringify(c.senses))])
          }
        }
      }
      if(streamed && original.has(word)){
        const signatures=r.candidates.map(c=>[c.recordId,hash(JSON.stringify(c)),...identities.get(c.recordId)])
        writeSync(output,JSON.stringify([word,signatures])+'\n')
      } else if(study && original.has(word)) checks.set(word,r.candidates.map(c=>[c.recordId,hash(JSON.stringify(c)),c.word,c.pos]))
      metrics.set(word,[1,Number(r.candidates.length>1),Number(r.candidates.some(c=>c.analyses.some(a=>a.startsWith('inflection ·')))),
        Number(r.candidates.some(c=>c.word.normalize()===word && c.senses.some(s=>s.definitions.length)))])
      hits.add(word)
      if(german || streamed) metrics.get(word).push(Number(!direct))
      if(r.candidates.some(c=>c.word.normalize()===word && c.senses.some(s=>s.definitions.length))) defined.add(word)
      if(streamed && (controlKeys.has(word)||english)){
        if(controlKeys.has(word)) metrics.get(word).forEach((n,i)=>controlTotals[i+1]+=n)
        if(!keepMetrics.has(word)){
          metrics.delete(word)
          hits.delete(word)
          defined.delete(word)
        }
      }
    }
  } catch (err) {
    // The resolver checks linked.size <= 32 before following each edge.
    // Confirm the boundary independently. Do not try a less restricted lookup.
    const destinations = new Set()
    if(english && reads===33 && err.message==='Invalid dictionary data'){
      for(const ref of records.get(word)??[]){
        const e=readRow(ref)
        if(e.key===word) for(const s of e.senses) for(const l of s.links) destinations.add(l.key)
      }
    }
    if(destinations.size>32){
      guarded.add(word)
      console.log('guard',word,reads,destinations.size)
    }else{
      console.log(word,err.message)
      failed++
    }
  }
}
closeSync(fd)
if(streamed) closeSync(output)
assert.equal(failed,0)
if(study){
  if(production) {
    assert.equal(control.length,26818)
    assert(control.every(w=>hits.has(w)))
    assert.equal(checks.size,26818)
    const reference = root+'3000/identities.json'
    if(tier==='3000') writeFileSync(reference,JSON.stringify([...identities]))
    let shared=0
    for(const [id,signature] of JSON.parse(readFileSync(reference))){
      if(identities.has(id)){
        assert.deepEqual(identities.get(id),signature)
        shared++
      }
    }
    console.log('identity and sense signatures',identities.size,shared)
  }
  function totals(words){
    return [words.length,...(german||streamed?[0,1,2,3,4]:[0,1,2,3]).map(i=>words.reduce((sum,w)=>sum+(metrics.get(w)?.[i]??0),0))]
  }
  console.log('evaluation',JSON.stringify([totals(corpus),totals([...new Set(corpus)])]))
  if(english) console.log('indexed',records.size,'control',controlTotals)
  if(english){
    assert.deepEqual([...guarded].filter(w=>controlKeys.has(w)).sort(),['AAA','ABC','PC'])
    // The pinned 3k oneself record is tagged form-of but has no destination.
    assert.deepEqual([...controlMiss],['oneself'])
    assert.equal(controlTotals[1],18470)
  }else if(spanish) assert.equal(controlTotals[1],control.length)
  if(german || streamed) console.log('control',JSON.stringify([streamed?controlTotals:totals(control),totals(targets)]))
  if(german || streamed) console.log('play',JSON.stringify([totals(play),totals([...new Set(play)])]))
  if(streamed){
    const data=[corpus,play].map(list=>list.map(w=>[w,metrics.has(w)]))
    writeFileSync(root+tier+'/paired.json',JSON.stringify(data))
    console.log('segments',words.filter(w=>!segmentWords(w,lang).some(s=>s.isWordLike && s.text===w)))
  }
}
if(study && !streamed){
  const fileName=root+tier+'/checks.json'
  writeFileSync(fileName,JSON.stringify([...checks]))
  let added=0, removed=0, changed=0, affected=0
  for(const [w,before] of JSON.parse(readFileSync(root+'3000/checks.json'))){
    const after=checks.get(w)
    assert(after,w)
    const plus=after.filter(a=>!before.some(b=>b[0]===a[0]))
    added+=plus.length
    if(plus.length) affected++
    for(const b of before){
      const a=after.find(row=>row[0]===b[0])
      if(!a || a[1]!==b[1]){
        console.log('inspect',w,b.slice(2),a?'changed':'removed',plus.map(x=>x.slice(2)))
        if(a) changed++
        else removed++
      }
    }
  }
  console.log('semantic hits/additions/affected/removed/changed',checks.size,added,affected,removed,changed)
}
lost=sweep.filter(x=>!hits.has(x.word.normalize())).length
for(const set of [hits,defined]){
  const a=targets.filter(w=>set.has(w))
  console.log('3k',a.length,targets.filter(w=>!set.has(w)).join('|'),hash(JSON.stringify(a)), 'prior absent',sweep.filter(x=>!set.has(x.word.normalize())).map(x=>x.word).length)
}
records.clear()
console.log(lang,tier,'dry ms, sink ms, rows+pk, index, historical n/lost/error',dry.toFixed(1),sink.toFixed(1),size,index,sweep.length,lost,failed)
const rows=[...selected.values()]
function fixture(label){
  const m={...header, changes:label, entries:rows.length, blocks:[], senses:0, inflections:0, forward:0}
  delete m.vocabulary
  const blocks=[]
  let block=''
  function flush(){
    m.blocks.push([Buffer.byteLength(block),hash(block)])
    blocks.push(block)
    block=''
  }
  for(const e of rows){
    m.senses+=e.senses.length
    m.inflections+=e.forms.filter(f=>f.kind==='inflection').length
    for(const s of e.senses) m.forward+=s.links.filter(l=>l.kind==='form_of').length
    const line=JSON.stringify(e)+'\n'
    if(Buffer.byteLength(block)+Buffer.byteLength(line)>262144) flush()
    block+=line
  }
  flush()
  const text=JSON.stringify(m)
  return new Blob([String(Buffer.byteLength(text)).padStart(8,'0'),hash(text),text,...blocks])
}
const old=fixture('probe A'), next=fixture('probe B')
await store.install(old,sample)
await assert.rejects(store.install(next,()=>{throw Error('stop')}), /stop/)
assert.equal((await store.installed())[0].version,await old.slice(8,72).text())
const begin=now()
let staged
await store.install(next,()=>{staged=now()})
const end=now()
assert.equal((await store.installed())[0].version,await next.slice(8,72).text())
console.log('subset rows/bytes stage/activate ms',rows.length,next.size,(staged-begin).toFixed(2),(end-staged).toFixed(2))
for(const w of [...words,...(lang==='de'?['Morgen','Essen','Sie']:[])]){
  const initial=words.indexOf(w)!==-1 && ['Morgen','Essen','Sie'].includes(w) && keys.delete(w)
  const r=await store.lookup(lang,w,initial)
  console.log(w,initial?'initial':'',r.candidates?.map(c=>c.word+'-'+c.pos+(c.senses.some(s=>s.definitions.length)?'':'?')).join(',')??r.status)
}
if(english){
  const probes=[]
  for(const word of words){
    const r=await store.lookup('en-US',word)
    const parts=segmentWords(word,lang).filter(s=>s.isWordLike).map(s=>s.text)
    probes.push({word,parts,status:r.status,candidates:r.candidates})
  }
  writeFileSync(root+tier+'/probes.json',JSON.stringify(probes),{flag:'wx'})
  assert.deepEqual(await store.lookup('en','café'),await store.lookup('en','cafe\u0301'))
  for(const language of ['de','es']) assert.equal((await store.lookup(language,'house')).status,'notInstalled')
}
const times=[[],[],[],[]]
for(let i=-5;i<40;i++) for(let j=0;j<4;j++){
  const t=now()
  const r=await store.lookup(lang,words[j])
  const elapsed=now()-t
  assert.equal(r.status,j===1?'missing':'found')
  if(i>=0) times[j].push(elapsed)
}
sample()
console.log('ms p50/p95',times.map(a=>{a.sort((x,y)=>x-y);return [a[19],a[37]].map(x=>x.toFixed(3)).join('/')}).join(' '),'sample heap, peak RSS KiB',heap,process.resourceUsage().maxRSS)
if(spanish){
  assert.equal((await store.lookup('de','casa')).status,'notInstalled')
  assert.equal((await store.lookup('en','casa')).status,'notInstalled')
  for(const [w,lemma] of [['fui','ir'],['fui','ser'],['hubiera','haber'],['niñas','niña'],['tienes','tener']]){
    const r=await store.lookup('es-MX',w)
    assert(r.candidates?.some(c=>c.word===lemma),w)
  }
  assert.deepEqual(await store.lookup('es','an\u0303o'),await store.lookup('es','año'))
  assert.equal((await store.lookup('es','qzxñ')).status,'missing')
  for(const w of ['dímelo','decírmelo','diciéndoselo']){
    const r=await store.lookup('es',w)
    if(corrected) {
      assert(r.candidates?.some(c=>c.word==='decir' && c.pos==='verb' &&
        c.senses.some(s=>s.definitions.length) && c.analyses.some(a=>a.includes('combined with'))),w)
    } else assert.equal(r.status,'missing',w)
  }
  if(corrected){
    assert.equal((await store.lookup('es','dimelo')).status,'missing')
    for(const name of ['paired.json','results.jsonl']){
      assert(readFileSync(root+tier+'/'+name).equals(readFileSync(base+'new/es/'+tier+'/'+name)),name)
    }
  }
  await store.removePack(lang,await next.slice(8,72).text())
  assert.equal((await store.lookup('es','casa')).status,'notInstalled')
  console.log('Spanish probes passed')
}
if(production) {
  const readings = async (word,initial=false) => {
    const r=await store.lookup('de',word,initial)
    assert.equal(r.status,'found',word)
    return r.candidates.filter(c=>c.senses.some(s=>s.definitions.length)).map(c=>c.word)
  }
  for(const word of ['Morgen','Essen','Sie']){
    const lower=word.toLowerCase()
    const exact=await readings(word)
    assert(exact.includes(word) && !exact.includes(lower))
    assert((await readings(lower)).includes(lower))
    const initial=await readings(word,true)
    assert(initial.includes(lower) && initial.includes(word))
  }
  assert.equal((await store.lookup('de','irgendwelchen')).status,'missing')
  assert.equal((await store.lookup('es','Haus')).status,'notInstalled')
  assert.equal((await store.lookup('en','Haus')).status,'notInstalled')
  if(tier==='20000'){
    for(const [surface,lemma] of Object.entries({
      'Ho\u0308hle':'Höhle', Höhlen:'Höhle', Enttäuschung:'Enttäuschung', Enttäuschungen:'Enttäuschung',
      Schwarm:'Schwarm', Schwärmen:'Schwarm', Oberteilen:'Oberteil', Straßen:'Straße',
      aufgestanden:'aufstehen', gegangen:'gehen', Häusern:'Haus', irgendwelche:'irgendwelche'
    })) assert((await readings(surface)).includes(lemma),surface)
    assert.equal((await readings('Oberteil')).filter(w=>w==='Oberteil').length,2)
    assert((await readings('Bank')).length>=2)
  }
  await store.removePack(lang,await next.slice(8,72).text())
  assert.equal((await store.lookup('de','Haus')).status,'notInstalled')
  console.log('production probes passed')
}
if(english){
  await store.removePack(lang,await next.slice(8,72).text())
  assert.equal((await store.lookup(lang,'house')).status,'notInstalled')
  console.log('English probes passed')
}
process.exit(0)
