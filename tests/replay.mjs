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
// Local third-party documents. The mutations simulate changes, not vendor releases.
for(const key of Object.keys(samples).filter(k=>k.startsWith('external'))){
 const input=samples[key]
 if(input.controls.length>1500){
  assert.throws(()=>snapshot(key),/at most 1500/)
  console.log('LIMIT',key,input.controls.length,'controls, rejected intact')
  continue
 }
 const original=snapshot(key)
 assert(original.length>0)
 const same=compare(original,snapshot(key),score)
 assert(same.every(r=>['stable','unchanged'].includes(r.status)))
 const changed=structuredClone(input)
 for(const c of changed.controls){
  if(c.tag==='a')c.attrs.href='/different'
  else if(c.form)c.form.action='/different'
  else c.attrs.disabled=''
 }
 samples.modified=changed
 const updated=snapshot('modified')
 const check=()=>compare(original,updated,score)
 const result=check()
 assert(result.every(r=>!r.to&&!['unchanged','stable'].includes(r.status)))
 const timings=[]
 for(let i=0;i<21;i++){
  const start=performance.now()
  check()
  timings.push(performance.now()-start)
 }
 timings.sort((a,b)=>a-b)
 console.log('PASS',key,original.length,'unchanged;',result.length,'mutations, no export; median comparison ms',timings[10].toFixed(2))
}
