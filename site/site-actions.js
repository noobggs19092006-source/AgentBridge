import {lab,load} from './engine.js'
export const state=lab(await load(await (await fetch(new URL('./core.wasm',import.meta.url))).arrayBuffer()))
export function registerActions(actions){
actions.register({name:'inspect_integration',description:'Read current HTML audit totals and up to eight control summaries without raw labels, then inspect separate simulated library tests. No persistent changes.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>({library:state.inspect(),htmlAudit:document.getElementById('studio')?.audit??null})})
}
