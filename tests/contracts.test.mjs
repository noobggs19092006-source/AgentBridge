import assert from 'node:assert/strict'
import test from 'node:test'
import {compare,infer,remap,summarize,snapshot} from '../site/contracts.js'
import {load} from '../site/engine.js'
import {readFile} from 'node:fs/promises'
const score=await load(await readFile(new URL('../site/core.wasm',import.meta.url)))
const a={id:'first',label:'Find books',task:'',effect:'',fields:'one',kind:'submit',route:'/search'}
const b={...a,id:'second',label:'Search catalog'}
const define=c=>({...c,task:'catalog',effect:'read'})
const pair=(x,y)=>compare([x],[y],score)
for(const [desc,first,second,status] of [
 ['plain search hint',a,b,'suggestion'],
 ['same plain ID',a,a,'unchanged'],
 ['same ID without same label',a,{...b,id:a.id},'review'],
 ['explicit search rename',define(a),define(b),'proposed'],
 ['same declared action',define(a),define(a),'stable'],
 ['inactive',define(a),{...define(b),disabled:true},'blocked'],
 ['task change',define(a),{...define(b),task:'delete'},'blocked'],
 ['URL change',a,{...b,route:'/delete'},'blocked'],
 ['permission escalation',define(a),{...define(b),effect:'irreversible'},'blocked'],
 ['deceptive label',define(a),{...define(b),label:'Delete books'},'blocked'],
 ['negative',define(a),{...define(b),label:'Do not search'},'blocked'],
 ['unrecognized new label',define(a),{...define(b),label:'Proceed'},'blocked'],
 ['missing ID gives advice only',a,{...b,id:''},'suggestion'],
 ['form input changed',a,{...b,fields:'two'},'blocked']
]){
 test(desc,()=>{
 const rows=pair(first,second)
 assert.equal(rows[0].status,status)
 if(status!=='proposed')assert.throws(()=>remap(rows,[],first.id,second.id))
 else assert.deepEqual(remap(rows,[],first.id,second.id),[{from:'first',to:'second'}])
 })
}
test('Identical ID-free samples cannot become repair proposals',()=>{
 const x={...a,id:''}
 assert.equal(pair(x,x)[0].status,'unchanged')
 assert.throws(()=>remap(pair(x,x),[],'',''))
})
test('Two old controls cannot claim the same ID',()=>{
 const rows=compare([define(a),{...define(a),id:'third'}],[define(b)],score)
 assert(rows.every(r=>!r.to&&r.status==='ambiguous'))
})
test('An uncertain match cannot override a changed existing ID',()=>{
 const rows=compare([define(a)],[define(b),{...define(a),task:'other'}],score)
 assert.equal(rows[0].status,'review')
})
test('No raw identifiers, text, destinations or HTML in model summaries',()=>{
 const x={...a,id:'sensitive-id',label:'Find sensitive-label',route:'/sensitive-path'}
 const report=summarize(pair(x,{...b,route:x.route}),[])
 assert.equal(report.suggestions[0].originalIntent,'search')
 assert(!JSON.stringify(report).includes('sensitive'))
})
test('Unicode size boundary rejects oversized pasted HTML',()=>{
 assert.throws(()=>snapshot('€'.repeat(166667)),/500 KB/)
})
test('No match for unrecognized labels',()=>assert.equal(infer('Proceed'),'unknown'))
test('A sibling change leaves an ID-free control unchanged',()=>{
 const x={...a,id:''}
 const rows=compare([a,x],[x,b],score)
 assert.equal(rows[1].status,'unchanged')
 assert(!rows[0].to)
})
test('Two identical links and one surviving link have one unchanged result',()=>{
 const x={...a,id:''}
 const rows=compare([x,x],[x],score)
 assert.equal(rows.filter(r=>r.status==='unchanged').length,1)
 assert(rows.every(r=>!r.to))
})
