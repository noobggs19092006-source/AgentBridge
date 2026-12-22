import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,snapshot,summarize,remap} from '../site/contracts.js'
const control=(i)=>({id:'id'+i,label:'Reserve book',kind:'button',task:'reserve',effect:'write',fields:'book',route:'/book/'+i})
const list=n=>Array.from({length:n},(_,i)=>control(i))
const run=(a,b)=>compare(a,b,()=>100)
for(const n of [1,12,13,80,81,1000,1500]){
 test('Stable IDs at '+n,()=>{
 const a=list(n)
 assert.equal(summarize(run(a,a.slice().reverse()),[]).stable,n)
 })
 test('Safe ID changes at '+n,()=>{
 const a=list(n),b=a.map(c=>({...c,id:'new'+c.id}))
 const rows=run(a,b)
 assert.equal(rows.filter(r=>r.status==='proposed').length,n)
 assert.equal(remap(rows,[],a.at(-1).id,b.at(-1).id).length,1)
 })
}
for(const [key,val] of Object.entries({task:'cancel',effect:'irreversible',route:'/other',kind:'link',fields:'new',disabled:true,truncated:true,label:'Cancel book'})){
 test('Reject '+key+' changes on a large page',()=>{
 const a=list(1000),b=a.slice()
 b[999]={...b[999],id:'changed',[key]:val}
 assert.equal(run(a,b)[999].to,null)
 })
}
test('Never pick from an oversized bucket',()=>{
 const a=list(81).map(c=>({...c,route:'/same'}))
 const rows=run(a,a.map(c=>({...c,id:'new'+c.id})))
 assert.equal(summarize(rows,[]).limited,81)
 assert(rows.every(r=>!r.to))
})
test('Changed route on an existing ID outranks a plausible rename',()=>{
 const a=list(81),b=a.slice()
 b.push({...a[0],id:'copy'})
 b[0]={...a[0],route:'changed'}
 assert.equal(run(a,b)[0].status,'review')
})
test('Two compatible targets on a large page remain ambiguous',()=>{
 const a=list(81),b=a.slice(1)
 b.push({...a[0],id:'x'},{...a[0],id:'y'})
 assert.equal(run(a,b)[0].status,'ambiguous')
})
test('A duplicate target ID across routes prevents export',()=>{
 const a=list(81),b=a.slice()
 b[0]={...b[0],id:b[1].id}
 assert.equal(run(a,b)[0].to,null)
})
test('Snapshot accepts exactly 5 MB and rejects one more byte',()=>{
 globalThis.document={createElement:()=>({content:{querySelector:()=>null,querySelectorAll:()=>[]}})}
 assert.deepEqual(snapshot('x'.repeat(5000000)),[])
 assert.throws(()=>snapshot('x'.repeat(5000001)),/5 MB/)
})
test('Reject 1501 controls before comparison',()=>{
 globalThis.document={createElement:()=>({content:{querySelectorAll:q=>q==='[id]'?[]:Array(1501)}})}
 assert.throws(()=>snapshot('sample'),/1500/)
})
