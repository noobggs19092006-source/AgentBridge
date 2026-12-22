import {lab,load} from './engine.js'
export const state=lab(await load(await (await fetch(new URL('./core.wasm',import.meta.url))).arrayBuffer()))
export function registerActions(actions){
actions.register({name:'inspect_integration',description:'Read only the active tab: HTML audit summaries in Inspector or simulated library results in Repair tests. No persistent changes.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>{
 const panel=document.getElementById('studio')
 if(panel?.hidden)return {activeView:'library',library:state.inspect()}
 return {activeView:'inspector',htmlAudit:panel?.audit??null}
}})
}
