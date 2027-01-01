// Run after integrated_inputs.py, in a fresh Node process with synthetic globals only.
import { db, report } from './integrated_storage.mjs'
import { registerHooks } from 'node:module'
import { openAsBlob, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

registerHooks({resolve(s,c,next){
  if(s==='./backupDownload') return {shortCircuit:true,url:'data:text/javascript,export function requestBackupDownload(a){globalThis.syntheticSafety=a.blob;return "requested"}'}
  return next(s.startsWith('.') && !/\.(ts|mjs)$/.test(s) ? s+'.ts' : s,c)
}})
const service = name=>import('../../src/services/'+name+'.ts')
const store=await service('dictionaryStore')
const vocab=await service('vocabulary')
const saved=await service('vocabularyStore')
const review=await service('review')
const {readBackupSnapshot,createBackupExporter}=await service('backupExport')
const {createBackup}=await service('backupFormat')
const {inspectBackup}=await service('backupInspect')
const {createRecoveryPreview}=await service('backupRecovery')
const {segmentWords}=await service('wordSegments')
const locks=new Set()
Object.defineProperty(globalThis,'navigator',{value:{storage:{estimate:async()=>({})},locks:{
  async request(name,work){
    assert(!locks.has(name))
    locks.add(name)
    try{return await work()}finally{locks.delete(name)}
  },
  query:async()=>({held:[...locks].map(name=>({name}))})
}}})
const langs=['de','es','en']
const bases={de:'m203',es:'m204',en:'m205'}
const regions={de:'de-DE',es:'es-MX',en:'en-US'}
const active=new Map()
const now=()=>performance.now()
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const size=x=>Buffer.byteLength(JSON.stringify(x))
const versionOf=async file=>file.slice(8,72).text()
const fileFor=(l,big)=>openAsBlob('work/'+l+'-top'+(big?(l==='en'?30000:20000):3000)+'.dict')
const tick=()=>new Promise(resolve=>setImmediate(resolve))
let frozen
async function verify(){
  const all=await store.installed()
  assert.equal(all.length,active.size)
  for(const [l,{meta,example,digest}] of active){
    assert.deepEqual(all.find(a=>a.language===l),meta)
    assert.equal(sha(await store.metadata(meta.version)),meta.version)
    assert.deepEqual(await store.lookup(regions[l],'normal'),example)
    assert.equal(content(meta.version),digest)
  }
  if(frozen) assert.deepEqual(await readBackupSnapshot(),frozen)
}
function content(v){
  const hash=createHash('sha256')
  for(const {body} of db.prepare('SELECT body FROM entries WHERE v=? ORDER BY id').iterate(v)) hash.update(body)
  return hash.digest('hex')
}
async function install(l,big){
  const previous=active.get(l)?.meta.version
  const file=await fileFor(l,big)
  const version=await versionOf(file)
  const start=now()
  let blocks=0
  await store.install(file,()=>{
    if(++blocks%48===0) global.gc()
    if(blocks%192===0) report()
  },{language:l,version:previous})
  const ms=now()-start
  const meta=(await store.installed()).find(a=>a.language===l)
  assert.equal(meta.version,version)
  assert.equal(meta.packBytes,file.size)
  const example=await store.lookup(l,'normal')
  assert.deepEqual(example.pack,{language:l,version})
  let bytes=0,count=0
  for(const {id,body} of db.prepare('SELECT id,body FROM entries WHERE v=?').iterate(version)){
    const row=JSON.parse(body)
    const pk=size([version,id])
    bytes+=Buffer.byteLength(body)+pk
    for(const k of row.surfaces) bytes+=size(k)+pk
    count++
  }
  assert.equal(count,meta.entries)
  console.log('installed',l,big,count,bytes,ms.toFixed(1))
  active.set(l,{meta,example,digest:content(version),bytes})
  if(previous) await absent(previous)
  await verify()
  report()
}
async function absent(v){
  assert.equal(await store.metadata(v),undefined)
  for(const table of ['entries','surfaces']) assert(!db.prepare('SELECT 1 FROM '+table+' WHERE v=? LIMIT 1').get(v))
}
async function remove(l){
  const v=active.get(l).meta.version
  const start=now()
  await store.removePack(l,v)
  console.log('removed',l,(now()-start).toFixed(1))
  active.delete(l)
  assert.equal((await store.lookup(l,'normal')).status,'notInstalled')
  await absent(v)
  await verify()
}
async function faults(l){
  const file=await fileFor(l,true)
  const version=active.get(l).meta.version
  const next=await versionOf(file)
  const expected={language:l,version}
  await assert.rejects(store.install(file,()=>{},{language:'xx'}),/Wrong pack language/)
  await assert.rejects(store.install(file,()=>{},{language:l,version:next}),/Pack changed/)
  await assert.rejects(store.removePack(l,next),/Pack changed/)
  await assert.rejects(store.install(new Blob(['bad']),()=>{},expected),/Invalid pack header/)
  const start=72+Number(await file.slice(0,8).text())
  const header=JSON.parse(await file.slice(72,start).text())
  const offset=start+header.blocks[0][0]
  const corrupt=new Blob([file.slice(0,offset),new Uint8Array([0]),file.slice(offset+1)])
  await assert.rejects(store.install(corrupt,()=>{},expected),/Integrity check failed/)
  await absent(next)
  let i=0
  await assert.rejects(store.install(file,()=>{if(++i===3) throw Error('injected stop')},expected),/injected stop/)
  await store.recover()
  await absent(next)
  await verify()
  console.log('faults passed',l)
}

db.exec('CREATE TABLE control(l TEXT,k TEXT,s TEXT,PRIMARY KEY(l,k)) WITHOUT ROWID')
const save=db.prepare('INSERT INTO control VALUES(?,?,?)')
const get=db.prepare('SELECT s FROM control WHERE l=? AND k=?')
const priorCorpora={}
async function replay(l,big){
  const t=now()
  const v=active.get(l).meta.version
  const cache=new Map()
  const paradigms=new Map()
  const matches=db.prepare('SELECT id FROM surfaces WHERE v=? AND key=? ORDER BY id LIMIT ?')
  const entry=db.prepare('SELECT body FROM entries WHERE v=? AND id=?')
  async function resolve(w){
    let left=64
    return store.resolveSpellings(l,w,false,async key=>{
      const found=matches.all(v,key,left+1)
      left-=found.length
      assert(left>=0)
      return found.map(({id})=>{
        if(paradigms.has(id)) return paradigms.get(id)
        const e=JSON.parse(entry.get(v,id).body).entry
        if(e.forms.length>10){
          if(paradigms.size>=16) paradigms.delete(paradigms.keys().next().value)
          paradigms.set(id,e)
        }
        return e
      })
    })
  }
  const guards=[], misses=[]
  let hits=0,shared=0,added=0,retired=0,changed=0,retained=0,total=0
  const want={de:[26818,112574],es:[111656,336697],en:[18470,84614]}[l]
  const keys=db.prepare('SELECT DISTINCT key FROM surfaces WHERE v=? ORDER BY key')
  if(!big) db.exec('BEGIN')
  for(const {key:w} of keys.iterate(v)){
    if(++total%1000===0){
      await tick()
      if(total%20000===0) global.gc()
      if(total%50000===0) console.log(l,total,Math.round(now()-t))
    }
    let r
    try { r=await resolve(w) }
    catch(e){
      if(l!=='en'||e.message!=='Invalid dictionary data') throw e
      guards.push(w)
      continue
    }
    if(r.status!=='found'){misses.push(w);continue}
    hits++
    const before=big && get.get(l,w)
    if(big && !before) continue
    if(cache.size>=1024) cache.clear()
    const sig={}
    for(const c of r.candidates){
      if(!cache.has(c.recordId)) cache.set(c.recordId,[await vocab.lexicalIdentity(l,c),sha(c.senses)])
      sig[c.recordId]=[...cache.get(c.recordId),sha(c)]
    }
    if(!big){save.run(l,w,JSON.stringify(sig));continue}
    retained++
    const old=JSON.parse(before.s)
    for(const [id,[identity,senses,full]] of Object.entries(old)){
      if(!sig[id]){retired++;continue}
      shared++
      assert.equal(sig[id][0],identity)
      assert.equal(sig[id][1],senses)
      changed+=Number(sig[id][2]!==full)
    }
    added+=Object.keys(sig).filter(id=>!old[id]).length
  }
  if(!big) db.exec('COMMIT')
  console.log('replay',l,big,JSON.stringify({total,hits,misses:misses.slice(0,10),guards,retained,shared,added,retired,changed,ms:now()-t}))
  assert.equal(total,active.get(l).meta.vocabulary.forms)
  assert.equal(hits,want[Number(big)])
  assert.deepEqual(misses,l==='en'?['oneself']:[])
  assert.deepEqual(guards,l==='en'?(big?['AA','AAA','ABC','AC','PC']:['AAA','ABC','PC']):[])
  if(big) assert.equal(retained,want[0])
  for(const [i,file] of [l+'.sections.json','play.json'].entries()){
    const texts=JSON.parse(readFileSync('work/'+bases[l]+'/'+file))
    const words=texts.flatMap(s=>segmentWords(s,l)).filter(x=>x.isWordLike).map(x=>x.text.normalize())
    const found=new Set()
    const blocked=new Set()
    for(const w of new Set(words)){
      try {
        if((await resolve(w)).status==='found') found.add(w)
      } catch(error){
        if(!guards.includes(w)||error.message!=='Invalid dictionary data') throw error
        blocked.add(w)
      }
    }
    const rejected=words.filter(w=>blocked.has(w))
    assert.deepEqual(rejected,l==='en' && big && i===1 ? ['AC','AC'] : [])
    if(l==='en'){
      const archive=JSON.parse(readFileSync('work/m205/new/en/'+(big?'30000':'3000')+'/paired.json'))
      assert.deepEqual(words.map(w=>[w,found.has(w)]),archive[i])
    }
    const n=words.filter(w=>found.has(w)).length
    const expected={de:[[1796,1110,1432],[18649,15247,16265]],es:[[2106,1680,2001],[5939,4970,5576]],en:[[1865,1504,1798],[14650,13181,13880]]}[l][i]
    assert.equal(words.length,expected[0])
    assert.equal(n,expected[big?2:1])
    if(big) for(const word of priorCorpora[l+i]) assert(found.has(word))
    priorCorpora[l+i]=found
    console.log('corpus',l,file,n,words.length-n,'including guards',rejected.length)
  }
  report()
}

async function seed(){
  assert.equal(saved.physicalVersion,3)
  const intent=await saved.captureIntent()
  for(const [l,words] of Object.entries({de:['normal','gegangen','Bank'],es:['normal','fui','niñas'],en:['normal','went','saw']})){
    for(const w of words){
      const result=await store.lookup(l,w)
      const candidates=result.candidates.filter(vocab.usable)
      assert(candidates.length)
      for(const c of candidates){
        const draft=await vocab.snapshot(l,result.pack.version,w,c)
        const entry=await saved.saveEntry(draft,intent)
        const duplicate=await vocab.snapshot(l,result.pack.version,c.word,c)
        assert.deepEqual(await saved.saveEntry(duplicate,intent),entry)
      }
      assert(vocab.selectEntries(await saved.listSaved(),w,l,'alpha').some(x=>x.language===l))
    }
    const {item}=await review.queue(l,Date.now())
    assert.equal(item.entry.language,l)
    const next=await review.rate(item.entry.id,0,review.grades[2],Date.now(),item.intent)
    assert.deepEqual((await readBackupSnapshot()).payload.reviews.find(r=>r.id===next.id),next)
    await assert.rejects(review.rate(next.id,0,review.grades[2],Date.now(),item.intent),/changed/)
  }
  frozen=await readBackupSnapshot()
  console.log('learning',frozen.payload.entries.length,frozen.meta.change)
}
async function recovery(){
  const service=createRecoveryPreview()
  const {backup}=await inspectBackup((await createBackupExporter()()).blob)
  assert.equal(backup.formatVersion,1)
  assert.equal(backup.compatibility.databaseVersion,2)
  assert.equal(backup.compatibility.scheduler.version,'5.4.2')
  assert.deepEqual(backup.payload,frozen.payload)
  const make=data=>createBackup(data,new Date().toISOString())
  const intent=await saved.captureIntent()
  const {entries,reviews}=structuredClone(backup.payload)
  const first=entries[0]
  const alternate=crypto.randomUUID()
  entries[1].id=reviews[1].id=alternate
  entries[2].analyses=['synthetic divergence']
  let p=await service.plan(await make({entries,reviews}))
  assert.equal(p.counts.identical,entries.length-2)
  assert.equal(p.counts.reasons.identity,1)
  assert.equal(p.counts.reasons.vocabulary,1)
  assert.equal((await service.execute(await service.confirmMerge(p))).outcome,'no-op')
  assert.deepEqual(await readBackupSnapshot(),frozen)
  // Remove one pair, then require Policy A to block its restoration alongside crossed owners.
  await saved.removeSaved(first.id,intent)
  const partial=await readBackupSnapshot()
  const crossed=structuredClone(backup.payload)
  for(const collection of [crossed.entries,crossed.reviews]){
    const a=collection[1].id
    collection[1].id=collection[2].id
    collection[2].id=a
  }
  p=await service.plan(await make(crossed))
  assert(p.blocked && p.counts.reasons.crossed===2 && p.counts.inserted===0)
  await assert.rejects(service.confirmMerge(p),e=>e.code==='uuid-collision')
  assert.deepEqual(await readBackupSnapshot(),partial)
  p=await service.plan(backup)
  assert.equal((await service.execute(await service.confirmMerge(p))).verification,'exact')
  async function replace(data){
    const plan=await service.plan(await make(data),'replace')
    await service.prepareSafety(plan)
    await service.requestSafetyDownload(plan)
    const receipt=await service.reopenSafety(plan,new File([globalThis.syntheticSafety],'synthetic.json'))
    await service.confirmPossession(plan,receipt)
    const auth=await service.confirmReplacement(plan,receipt)
    assert.equal((await service.execute(auth)).verification,'exact')
  }
  await replace(partial.payload)
  await replace(backup.payload)
  await assert.rejects(saved.saveEntry(first,intent),saved.StaleIntent)
  await assert.rejects(saved.removeSaved(first.id,intent),saved.StaleIntent)
  await assert.rejects(review.rate(first.id,reviews[0].revision,review.grades[2],Date.now(),intent),/changed/)
  assert.deepEqual(await readBackupSnapshot(),{payload:frozen.payload,meta:{...frozen.meta,
    generation:frozen.meta.generation+3,change:frozen.meta.change+4}})
  service.dispose()
  console.log('recovery passed')
}

async function probes(){
  const start=now()
  let count=0
  for(const [l,list] of Object.entries({
    de:'Morgen morgen Essen essen Sie sie Höhle Enttäuschung Schwarm Oberteil irgendwelchen gegangen Bank',
    es:'dímelo decírmelo diciéndoselo fui quepo pingüino pinguino dimelo año ano niñas niños vos vosotros hablas hablás tenés tenéis té te termino término terminó',
    en:"went gone written brought children mice feet geese better best worse worst colour color centre center don't don’t isn't isn’t would've would’ve café saw wind lead read Polish polish May may oneself well-known self-aware"
  })){
    const results={}
    for(const w of [...list.split(' '),...(l==='en'?['give up','figure out','look after']:[])]){
      const r=await store.lookup(regions[l],w)
      count++
      const words=r.candidates?.map(c=>c.word)??[]
      results[w]=words
      console.log('probe',l,w,words.join(','),segmentWords(w,l).filter(s=>s.isWordLike).map(s=>s.text).join('/'))
      if(r.pack) assert.deepEqual(r.pack,{language:l,version:active.get(l).meta.version})
      if(w!==w.normalize('NFD')) assert.deepEqual(await store.lookup(l,w.normalize('NFD')),r)
    }
    if(l==='de'){
      for(const w of ['Morgen','Essen','Sie']){
        const lower=w.toLowerCase()
        assert(results[w].includes(w)&&!results[w].includes(lower))
        assert((await store.lookup(l,w,true)).candidates.some(c=>c.word===lower))
      }
      assert.equal(results.Oberteil.filter(x=>x==='Oberteil').length,2)
      assert(!results.irgendwelchen.length)
    }
    if(l==='es'){
      for(const w of ['dímelo','decírmelo','diciéndoselo']) assert(results[w].includes('decir'))
      assert(results.fui.includes('ir')&&results.fui.includes('ser')&&results.quepo.includes('caber'))
      assert(!results.dimelo.length&&!results.pinguino.length)
    }
    if(l==='en'){
      assert(results.geese.includes('goose')&&!results.oneself.length)
      for(const w of ['AA','AAA','ABC','AC','PC']) await assert.rejects(store.lookup(l,w),/Invalid dictionary data/)
    }
  }
  console.log('probe batch incl logging',count,now()-start)
}
assert.deepEqual(await store.installed(),[])
for(const l of langs) await install(l,false)
await seed()
for(const l of langs) await replay(l,false)
for(const l of langs){
  await faults(l)
  await install(l,true)
  await replay(l,true)
}
assert.equal([...active.values()].reduce((n,x)=>n+x.bytes,0),640624837)
await probes()
for(const l of langs){
  await remove(l)
  await install(l,true)
}
for(const l of langs) await remove(l)
for(const l of langs) await install(l,true)
await probes()
await recovery()
assert.equal(locks.size,0)
db.close()
console.log('integrated passed')
