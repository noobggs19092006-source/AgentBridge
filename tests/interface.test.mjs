// Exercise the real studio renderer and handlers with a small stand-in for the
// example's button. Playwright checks the browser DOM separately.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../site/engine.js'
import {studio} from '../site/studio.js'
const score=await load(readFileSync('site/core.wasm'))
const elements={}
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.value='';this.attrs={}}
 setAttribute(k,v){this.attrs[k]=v}
 add(o){if(!this.value)this.value=o.value}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 set innerHTML(value){
 if(this.tag==='template'){
 const m=value.match(/<button id="([^"]+)"([^>]*)>([^<]*)<\/button>/)
 const control=m?{id:m[1],textContent:m[3],dataset:{task:m[2].match(/data-task="([^"]+)"/)?.[1],effect:m[2].match(/data-effect="([^"]+)"/)?.[1]},matches:()=>false,closest:()=>null,hasAttribute:()=>false,getAttribute:()=>null,localName:'button',type:'submit',name:''}:null
 this.content={querySelector:()=>null,querySelectorAll:()=>control?[control]:[]}
 }else for(const [,name] of value.matchAll(/ id="(\w+)"/g))elements[name]=new Element('node')
 }
}
const e=elements
const panel=e.studio=new Element('section')
globalThis.document={getElementById:key=>e[key],createElement:tag=>new Element(tag)}
globalThis.Option=class{constructor(text,value){this.value=value}}
function review(){return e.changes.children[0].children[3].children.find(n=>n.tag==='button')}
function select(name){e.example.value=name;e.example.onchange()}
test('Approval, rejection, undo and source edits',()=>{
 studio(score)
 assert.equal(panel.audit.proposed,1)
 assert.equal(e.patch.disabled,true)
 globalThis.confirm=()=>false
 review().onclick()
 assert.equal(panel.audit.approved,0)
 globalThis.confirm=()=>true
 review().onclick()
 assert.equal(panel.audit.approved,1)
 assert.equal(e.patch.disabled,false)
 e.undo.onclick()
 assert.equal(e.patch.disabled,true)
 review().onclick()
 e.oldHtml.oninput()
 assert.equal(panel.audit,null)
 assert.equal(e.patch.disabled,true)
})
test('Changes to the sample selection clear prior approvals',()=>{
 select('Renamed control');review().onclick()
 select('Plain HTML')
 assert.equal(panel.audit.suggestion,1);assert.equal(e.patch.disabled,true)
 assert.equal(review(),undefined)
 select('Similar but opposite')
 assert.equal(panel.audit.blocked,1)
 assert.equal(review(),undefined)
 select('Removed control')
 assert.equal(panel.audit.reasons.removed,1)
 select('custom')
 assert.equal(e.sources.hidden,false)
 assert.equal(e.changes.children.length,0)
})
test('Late file reads cannot replace a new sample',async()=>{
 let finish
 const f={size:50,text:()=>new Promise(resolve=>finish=resolve)}
 e.newFile.files=[f]
 const pending=e.newFile.onchange()
 select('Renamed control')
 finish('obsolete')
 await pending
 assert.match(e.newHtml.value,/reserve-title/)
 assert.equal(panel.audit.proposed,1)
})
test('Restaurant accepts a rename and hotel blocks a permission change',()=>{
 select('Restaurant · table request')
 assert.equal(panel.audit.proposed,1)
 globalThis.confirm=()=>true
 review().onclick()
 assert.match(e.timeline.children[0].textContent,/Approved #request-table → #find-table/)
 e.undo.onclick()
 assert.match(e.timeline.children[0].textContent,/Undid #request-table/)
 select('Hotel · payment change')
 assert.equal(panel.audit.blocked,1)
 assert.equal(review(),undefined)
 for(let i=0;i<30;i++)select('Hotel · payment change')
 assert.equal(e.timeline.children.length,25)
})

test('Audit counters reflect proposals, approval and blocked states',()=>{
 select('Renamed control')
 const counts=()=>e.auditMetrics.children.map(n=>n.children[1].textContent)
 assert.deepEqual(counts(),['0','1','0','0'])
 globalThis.confirm=()=>true
 review().onclick()
 assert.deepEqual(counts(),['0','0','0','1'])
 select('Hotel · payment change')
 assert.deepEqual(counts(),['0','0','1','0'])
 select('custom')
 assert.equal(e.auditMetrics.hidden,true)
})
