import {lab,load} from './engine.js'
export const state=lab(await load(await (await fetch(new URL('./core.wasm',import.meta.url))).arrayBuffer()))
export function registerActions(actions){
actions.register({name:'inspect_integration',description:'Run isolated library tests. Return current checks, candidate metadata and the proposed repair. No persistent change.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>({library:state.inspect(),htmlAudit:document.getElementById('studio')?.audit??null})})
}
