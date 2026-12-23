import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {installHelp} from '../site/help.js'
test('Agent distinguishes a unique proposal from an ambiguous conflict',()=>{
 const config=JSON.parse(readFileSync('site/agentbridge.network.json','utf8'))
 const prompt=config.tools.find(t=>t.name==='diagnostician').instructions
 assert.match(prompt,/For proposed with one compatible candidate/)
 assert.match(prompt,/With ambiguous status and fewer than two/)
 assert.doesNotMatch(prompt,/If fewer than two compatible candidates exist/)
})
test('Show a local result immediately and preserve it on timeout and retry',t=>{
 const elements=new Map()
 function el(id){
  if(!elements.has(id))elements.set(id,new EventTarget())
  return elements.get(id)
 }
 const old={document:globalThis.document,window:globalThis.window,MutationObserver:globalThis.MutationObserver}
 t.after(()=>Object.assign(globalThis,old))
 globalThis.document=Object.assign(new EventTarget(),{getElementById:el})
 globalThis.window=new EventTarget()
 globalThis.MutationObserver=class {observe(){}}
 el('studio').audit={total:1,reasons:{},suggestions:[{status:'proposed',control:1,compatibleCount:1}]}
 el('localResult').hidden=true
 installHelp({})
 const fire=name=>el('agent-app').dispatchEvent(new Event(name))
 fire('ab-start')
 fire('ab-error')
 assert.equal(el('localResult').hidden,false)
 assert.match(el('localResult').textContent,/One compatible candidate/)
 el('studio').audit.suggestions[0]={status:'ambiguous',control:1,compatibleCount:2}
 fire('ab-start')
 try {assert.match(el('localResult').textContent,/2 compatible candidates/)}
 finally {fire('ab-success')}
 assert.equal(el('assistant-status').textContent,'Response received.')
})
