import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {ScriptedModel} from './scripted_model.mjs'
import {ActionRegistry} from '../site/runtime/actions.js'
import {AgentNetwork} from '../site/runtime/kernel.js'
import {TraceBus} from '../site/runtime/trace.js'
import {runAgent} from '../site/runtime/runner.js'
const read=f=>readFile(new URL('../site/'+f,import.meta.url))
const manifest=JSON.parse(await read('agent-manifest.json'))
const config=JSON.parse(await read('agentbridge.network.json'))
const network=new AgentNetwork(config,'agentbridge')
const base='https://agentbridge.example/'
const audit={total:3,blocked:2,proposed:1,approved:0}
const oldFetch=globalThis.fetch
globalThis.fetch=async url=>{
 assert.equal(url.href,new URL('../site/core.wasm',import.meta.url).href)
 return new Response(await read('core.wasm'))
}
const {state,registerActions}=await import('../site/site-actions.js')
globalThis.fetch=oldFetch
test('Cognizant runs a read-only inspection without a key or external request',async t=>{
 t.mock.method(globalThis,'fetch',async()=>{throw Error('Unexpected network request')})
 globalThis.document={getElementById:id=>id==='studio'?{audit,privatePage:'PRIVATE_PAGE_EXAMPLE'}:null}
 const actions=new ActionRegistry()
 registerActions({register:actions.register.bind(actions,{base,network:'agentbridge'})})
 const model=new ScriptedModel([{tool:'website_inspect_integration',arguments:{}},{text:'Report received'}])
 const ctx={network,manifest,actions,baseOrigin:base,displayOrigin:new URL(base).host,trace:new TraceBus(),isTop:true,frontMan:network.findFrontMan(),history:[],llm:model}
 const before=state.inspect()
 const result=await runAgent(ctx,ctx.frontMan,'Which checks failed?',null,[])
 assert.equal(result.text,'Report received')
 assert.deepEqual(model.toolNames(0).filter(x=>x.startsWith('website_')),['website_inspect_integration'])
 const response=model.toolResults(1)[0]
 assert.equal(response.status,'succeeded')
 assert.match(JSON.stringify(response),/"activeView":"inspector"/)
 assert.match(JSON.stringify(response),/"blocked":2/)
 assert.doesNotMatch(JSON.stringify(model.calls),/PRIVATE_PAGE_EXAMPLE/)
 assert.deepEqual(state.inspect(),before)
 assert.equal(globalThis.fetch.mock.callCount(),0)
})
test('Switching views excludes unrelated data even after a library trial',()=>{
 const panel={hidden:false,audit:{blocked:1,targetPermission:'irreversible'}}
 globalThis.document={getElementById:()=>panel}
 let inspect
 registerActions({register:action=>{inspect=action.execute}})
 assert.deepEqual(inspect(),{activeView:'inspector',htmlAudit:panel.audit})
 panel.hidden=true
 assert.deepEqual(inspect(),{activeView:'library',library:state.inspect()})
 panel.hidden=false
 assert.doesNotMatch(JSON.stringify(inspect()),/reserve_title|library/)
 panel.audit=null
 assert.deepEqual(inspect(),{activeView:'inspector',htmlAudit:null})
})
