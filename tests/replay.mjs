// Replay extracted HTML controls through the production snapshot and comparison logic.
// This adapter models only the DOM properties in these fixtures. It is not a browser.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {snapshot,compare,remap} from '../site/contracts.js'
import {load} from '../site/engine.js'
const score=await load(readFileSync('site/core.wasm'))
const samples=JSON.parse(readFileSync(0,'utf8'))
function attributes(attrs){
 return {getAttribute:k=>attrs[k]??null,hasAttribute:k=>Object.hasOwn(attrs,k),name:attrs.name||'',id:attrs.id||'',type:attrs.type||'text',required:'required' in attrs,disabled:'disabled' in attrs,multiple:'multiple' in attrs}
}
function control({tag,attrs,text,form,fields}){
 return {...attributes(attrs),localName:tag,type:attrs.type||(tag==='button'?'submit':''),textContent:text,
 dataset:{task:attrs['data-task'],effect:attrs['data-effect']},closest:()=>null,matches:()=>'disabled' in attrs||attrs['aria-disabled']==='true',
 form:form?{...attributes(form),querySelectorAll:()=>fields.map(attributes)}:null}
}
globalThis.document={createElement:()=>({set innerHTML(name){
 const sample=samples[name]
 this.content={querySelector:()=>null,querySelectorAll:q=>q==='[id]'?sample.ids.map(id=>({id})):sample.controls.map(control)}
}})}
for(const [name,count] of [['guesthouse',14],['marrow_point_pizza',8],['harbor_tours',15]]){
 const source=snapshot(name)
 assert.equal(source.length,count)
 const same=compare(source,snapshot(name),score)
 assert(same.every(r=>r.status==='unchanged'||r.status==='stable'))
 const partial=compare(source,[...source.slice(1),{...source[0],route:'changed'}],score)
 assert.equal(partial.filter(r=>r.status==='unchanged').length,count-1)
 const changed=compare(source,source.map(r=>({...r,route:'different'})),score)
 assert(!changed.some(r=>r.to))
 console.log('PASS',name,count,'unchanged, no patch after route mutation')
}
const rows=compare(snapshot('oldLibrary'),snapshot('library'),score)
assert.deepEqual(remap(rows,[],'hold','reserve-title'),[{from:'hold',to:'reserve-title'}])
console.log('PASS North Hall exported contract')
