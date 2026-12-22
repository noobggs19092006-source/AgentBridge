import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,summarize} from '../site/contracts.js'
import {explain} from '../site/help.js'
import {requestModel} from '../site/runtime/provider-retry.js'
const source={id:'private-id',label:'Book private-title',task:'private-task',effect:'write',fields:'one',route:'/private-route',kind:'submit'}
const candidate={...source,id:'new',label:'Reserve private-title'}
const audit=targets=>summarize(compare([source],targets,()=>61.5),[])
test('Inspector reports both candidates without HTML, IDs or task names',()=>{
 const report=audit([candidate,{...candidate,id:'extra'}])
 const s=report.suggestions[0]
 assert.equal(s.status,'ambiguous')
 assert.equal(s.compatibleCount,2)
 assert.deepEqual(s.candidates.map(c=>c.number),[1,2])
 assert.doesNotMatch(JSON.stringify(report),/private-/)
 assert.match(explain(report),/2 compatible candidates/)
})
test('Hotel audit exposes only allowed permission values',()=>{
 const report=audit([{...candidate,label:'Pay now',effect:'irreversible'}])
 assert.equal(report.suggestions[0].status,'blocked')
 assert.match(explain(report),/write → irreversible/)
 assert.doesNotMatch(JSON.stringify(audit([{...candidate,effect:'private-value'}])),/private-/)
})
test('A missing control and an empty comparison need different advice',()=>{
 assert.match(explain(audit([])),/missing targets/)
 assert.match(explain(null),/Compare/)
})
for(const [status,hint,calls] of [[503,'2',2],[503,'60',1],[401,null,1],[429,null,1],[200,null,1]]){
 test('Provider HTTP '+status+' retry delay '+hint,async t=>{
 const f=t.mock.method(globalThis,'fetch',async()=>new Response('',{status,headers:hint?{'Retry-After':hint}:{}}))
 await requestModel('https://example.invalid',{},async ms=>assert.equal(ms,2000))
 assert.equal(f.mock.callCount(),calls)
 })
}
test('Cancellation stops a pending retry',async t=>{
 const c=new AbortController()
 const f=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:503}))
 await assert.rejects(requestModel('https://example.invalid',{signal:c.signal},async()=>c.abort()),{name:'AbortError'})
 assert.equal(f.mock.callCount(),1)
})
