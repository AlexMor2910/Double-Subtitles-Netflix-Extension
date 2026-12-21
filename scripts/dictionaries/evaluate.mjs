import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { segmentWords } from '../../src/services/wordSegments.ts'

const inputs = JSON.parse(readFileSync('scripts/dictionaries/conversation.json'))

export async function evaluate(tab, work, label) {
  const results = {}
  for (const [language, input] of Object.entries(inputs)) {
    const { ranking } = JSON.parse(readFileSync(work+'/'+language+'-top3000.targets.json'))
    const targets = new Set(ranking.map(r=>r.lemma))
    const tokens = segmentWords(input.text,language).filter(t=>t.isWordLike).map(t=>t.text)
    const lemmas = input.lemmas.split(' ')
    assert.equal(tokens.length,lemmas.length)
    const types = [...new Set(tokens)]
    const stress = Object.entries(input.stress).filter(([,lemma])=>targets.has(lemma))
    const boundary = ranking.slice(-3).map(r=>r.lemma)
    const demo = readFileSync('scripts/dictionaries/demo/'+language+'.ttml','utf8').replace(/<[^>]*>/g,' ')
    const demonstration = segmentWords(demo,language).filter(t=>t.isWordLike).map(t=>t.text)
    const queries = [...new Set([...types,...Object.keys(input.stress),...input.probe,...boundary,...demonstration,'zzzxqv'])]
    const rows = await tab.evaluate(`(async()=>{
      const rows={}
      for(const word of ${JSON.stringify(queries)}){
        const result=await chrome.runtime.sendMessage({type:'dictionary.lookup',language:'${language}',word})
        rows[word]={status:result?.status,words:result?.candidates?.map(c=>c.word)??[],
          defined:result?.candidates?.filter(c=>c.senses.some(s=>s.definitions.length)).map(c=>c.word)??[]}
      }
      return rows
    })()`,true)
    const count = words=>words.filter(w=>rows[w].status==='found').length
    const metrics = {
      tokens:[count(tokens),tokens.length], types:[count(types),types.length],
      definitions:tokens.filter(w=>rows[w].defined.length).length,
      oov:lemmas.filter(l=>!targets.has(l)).length,
      missingExpected:tokens.filter((w,i)=>targets.has(lemmas[i])&&!rows[w].defined.includes(lemmas[i])),
      errors:types.filter(w=>!['found','missing'].includes(rows[w].status)),
      misses:types.filter(w=>!rows[w].defined.length),
      stress:[stress.filter(([w,l])=>rows[w].defined.includes(l)).length,stress.length]
    }
    results[language]={metrics,rows,boundary,demoMisses:demonstration.filter(w=>!rows[w].defined.length)}
    console.log(label,language,JSON.stringify({...metrics,missingExpected:metrics.missingExpected.length,misses:metrics.misses.length}))
    assert.equal(rows.zzzxqv.status,'missing')
    if(label.endsWith('expanded')){
      const expected={de:{ging:'gehen',Haus:'Haus'},es:{fui:'ir',tengo:'tener'},en:{coffee:'coffee',went:'go',saw:'see'}}
      for(const [w,l] of Object.entries(expected[language])) {
        assert(rows[w].defined.includes(l),w)
      }
      if(language==='es') assert(rows.fui.defined.includes('ser'))
      if(language==='en') assert(rows.saw.defined.includes('saw'))
    }
  }
  writeFileSync(work+'/'+label+'.json',JSON.stringify(results,null,2))
}
