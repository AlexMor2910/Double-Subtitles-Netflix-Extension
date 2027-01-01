// M20.6 only. Retain fake-indexeddb requests, cloning, scheduling and metadata.
// Replace the dictionary entries store's in-memory records and multiEntry index
// with transaction-scoped SQLite backing. No other database is intercepted.
import 'fake-indexeddb/auto'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'

const scratch = mkdtempSync('../../m206base.local/sql-')
console.log('scratch',scratch)
export const db = new DatabaseSync(scratch+'/records.db')
db.exec(`
  PRAGMA cache_size=-16384;
  PRAGMA synchronous=OFF;
  PRAGMA temp_store=FILE;
  CREATE TABLE entries(v TEXT, id TEXT, body TEXT, PRIMARY KEY(v,id)) WITHOUT ROWID;
  CREATE TABLE surfaces(v TEXT, key TEXT, id TEXT, PRIMARY KEY(v,key,id)) WITHOUT ROWID;
`)
const insert = db.prepare('INSERT INTO entries VALUES (?,?,?)')
const index = db.prepare('INSERT INTO surfaces VALUES (?,?,?)')
const query = db.prepare('SELECT body FROM surfaces JOIN entries USING(v,id) WHERE v=? AND key=? ORDER BY id LIMIT ?')
export function rows(v,key,count) {
  return query.all(v,key,count).map(r=>JSON.parse(r.body))
}
const transactions = new WeakMap()
// fake-indexeddb 6.2.4 keeps completed transactions in Database.transactions.
// Drop only finished dictionary requests from its scheduling list between calls.
const transaction = IDBDatabase.prototype.transaction
IDBDatabase.prototype.transaction = function(...args){
  if(this.name==='dictionary'){
    const raw=this._rawDatabase
    raw.transactions=raw.transactions.filter(tx=>tx._state!=='finished')
  }
  return transaction.apply(this,args)
}
const objectStore = IDBTransaction.prototype.objectStore
IDBTransaction.prototype.objectStore = function(name) {
  const store = objectStore.call(this,name)
  if(this.db.name !== 'dictionary' || name !== 'entries' || this.mode === 'versionchange') return store
  const raw = store._rawObjectStore
  transactions.set(this._rollbackLog,this)
  raw.storeRecord = ({key,value},add,log)=>{
    assert(add && key[1]===value.entry.id)
    begin(log)
    insert.run(...key,JSON.stringify(value))
    for(const [v,k] of value.surfaces) {
      assert.equal(v,key[0])
      index.run(v,k,key[1])
    }
    return key
  }
  raw.deleteRecord = (range,log)=>{
    const [v]=range.lower
    assert.deepEqual(range.upper,[v,[]])
    assert.deepEqual(range.lower,[v])
    begin(log)
    db.prepare('DELETE FROM surfaces WHERE v=?').run(v)
    db.prepare('DELETE FROM entries WHERE v=?').run(v)
  }
  raw.rawIndexes.get('surface').getAllValues = (range,count,direction)=>{
    assert.deepEqual(range.lower,range.upper)
    assert.equal(direction ?? 'next','next')
    return rows(...range.lower,count)
  }
  return store
}
let pending
function begin(log) {
  const tx=transactions.get(log)
  assert(tx)
  if(pending===tx) return
  assert(!pending)
  db.exec('BEGIN')
  pending=tx
  for(const event of ['complete','abort']) tx.addEventListener(event,()=>{
    db.exec(event==='complete'?'COMMIT':'ROLLBACK')
    pending=undefined
  },{once:true})
}

const limits={heap:0,disk:0,samples:0}
function sample(){
  limits.heap=Math.max(limits.heap,process.memoryUsage().heapUsed)
  let disk=0
  for(const name of readdirSync(scratch)) disk+=statSync(scratch+'/'+name).size
  limits.disk=Math.max(limits.disk,disk)
  limits.samples++
}
const timer=setInterval(sample,50)
timer.unref()
export function report(){
  sample()
  console.log('resources',JSON.stringify({...limits,rssKiB:process.resourceUsage().maxRSS,ms:Math.round(performance.now())}))
}
process.on('exit',report)
