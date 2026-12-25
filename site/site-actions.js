import {lab,load} from './engine.js'
const url=new URL('./core.wasm',import.meta.url)
export const score=await load(globalThis.BridgeUI?await BridgeUI.loadCore(url):await (await fetch(url)).arrayBuffer())
export const state=lab(score)
export function registerActions(actions){
actions.register({name:'inspect_integration',description:'Read only the active tab: HTML audit summaries in Inspector or simulated library results in Repair tests. No persistent changes.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>{
 const panel=document.getElementById('studio')
 if(panel?.hidden)return {activeView:'library',library:state.inspect()}
 return {activeView:'inspector',htmlAudit:panel?.audit??null}
}})
}
