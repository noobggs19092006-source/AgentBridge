import assert from 'node:assert/strict'
import test from 'node:test'
import {compare,infer,remap,snapshot,summarize} from '../site/contracts.js'
// A small DOM adapter; browser.cjs separately exercises the real HTML parser.
function metadata(fields,id='hold',label='Reserve book',attrs={}){
 const form={elements:fields,getAttribute:k=>({action:'/reserve',method:'post'})[k]??null,hasAttribute:()=>false}
 const button={id,textContent:label,localName:'button',type:'submit',name:'',dataset:{task:'reserve',effect:'write'},form,attributes:Object.entries(attrs).map(([name,value])=>({name,value})),
  getAttribute:k=>attrs[k]??null,hasAttribute:k=>Object.hasOwn(attrs,k),matches:()=>false,closest:()=>null}
 globalThis.document={createElement:()=>({content:{querySelector:()=>null,querySelectorAll:()=>[button]}})}
 return snapshot('fixture')
}
const input=(attrs={},props={})=>({localName:'input',name:'bookId',type:'hidden',getAttribute:k=>attrs[k]??null,...props})
const select=(options)=>({...input({}, {localName:'select',type:'select-one'}),options})
const option=(value,textContent,defaultSelected=false,disabled=false)=>({value,textContent,defaultSelected,disabled})
const compareFields=(a,b)=>compare(metadata(a),metadata(b,'reserve-title','Reserve title'),()=>61.5)
for(const [name,a,b] of [
 ['hidden default changed',[input({value:'bk1'})],[input({value:'bk2'})]],
 ['external field added',[input()],[input(),input({}, {name:'external'})]],
 ['duplicate field order changed',[input({value:'a'}),input({value:'b'})],[input({value:'b'}),input({value:'a'})]],
 ['checked flag changed',[input({}, {defaultChecked:false})],[input({}, {defaultChecked:true})]],
 ['select option value changed',[select([option('bk1','Book')])],[select([option('bk2','Book')])]],
 ['select default changed',[select([option('a','A',true),option('b','B')])],[select([option('a','A'),option('b','B',true)])]],
 ['select option disabled',[select([option('a','A')])],[select([option('a','A',false,true)])]],
 ['text input limit changed',[input({maxlength:'10'})],[input({maxlength:'100'})]],
 ['fieldset disabled',[input({}, {matches:()=>false})],[input({}, {matches:()=>true})]]
]){
 test(name,()=>{
  const rows=compareFields(a,b)
  assert.equal(rows[0].status,'blocked')
  assert(rows[0].options[0].faults.includes('Form fields changed'))
  assert.throws(()=>remap(rows,[],'hold','reserve-title'))
 })
}
test('Unchanged defaults preserve the valid rename',()=>{
 const fields=[input({value:'private-book-id'}),select([option('bk1','Book')])]
 const rows=compareFields(fields,fields)
 assert.deepEqual(remap(rows,[],'hold','reserve-title'),[{from:'hold',to:'reserve-title'}])
 assert.doesNotMatch(JSON.stringify(summarize(rows,[])),/private-book-id/)
})
test('Mixed action label cannot override a declared contract',()=>{
 assert.equal(infer('Cancel book'),'cancel')
 assert.equal(infer('Reserve and cancel'),'conflicting')
 const rows=compare(metadata([]),metadata([],'reserve-title','Reserve and cancel'),()=>100)
 assert.equal(rows[0].status,'blocked')
})
test('Target or download attribute changes block a mapping',()=>{
 for(const changed of [{target:'_blank'},{download:'report'},{ping:'/other'}]){
  const rows=compare(metadata([]),metadata([],'reserve-title','Reserve title',changed),()=>100)
  assert.equal(rows[0].status,'blocked')
 }
})

test('Changed inline handlers block a mapping without exposing handler text',()=>{
 const rows=compare(metadata([],'hold','Reserve book',{onclick:'originalAction()'}),
 metadata([],'reserve-title','Reserve title',{onclick:'privateAction()'}),()=>100)
 assert.equal(rows[0].status,'blocked')
 assert(rows[0].options[0].faults.includes('Inline action handler changed'))
 assert.doesNotMatch(JSON.stringify(summarize(rows,[])),/privateAction|originalAction/)
})
test('Unsafe destinations cannot grant export eligibility',()=>{
 for(const href of ['javascript:void(0)','java\nscript:void(0)','data:text/plain,hello']){
  const rows=compare(metadata([],'hold','Reserve book',{href}),metadata([],'reserve-title','Reserve title',{href}),()=>100)
  assert.equal(rows[0].status,'blocked')
  assert(rows[0].options[0].faults.includes('Unsafe destination scheme'))
 }
})
test('Field event handler changes require review',()=>{
 const a=input({}, {attributes:[{name:'onchange',value:'old()'}]})
 const b=input({}, {attributes:[{name:'onchange',value:'new()'}]})
 assert.equal(compareFields([a],[b])[0].status,'blocked')
})

test('Detached form attributes resolve external fields independently of form.elements',()=>{
 const get=(id,value)=>{
  const form={id:'desk',elements:[],getAttribute:k=>k==='action'?'/reserve':null,hasAttribute:()=>false}
  const field=input({form:'desk',value})
  const button={id,textContent:'Reserve book',localName:'button',type:'submit',name:'',dataset:{task:'reserve',effect:'write'},form,getAttribute:()=>null,hasAttribute:()=>false,matches:()=>false,closest:()=>null}
  globalThis.document={createElement:()=>({content:{querySelector:()=>null,querySelectorAll:s=>s==='[id]'?[form,button]:s.startsWith('input[form]')?[field]:[button]}})}
  return snapshot('fixture')
 }
 const before=get('hold','bk1')
 const changed=compare(before,get('reserve-title','bk2'),()=>100)
 assert.equal(changed[0].status,'blocked')
 assert(changed[0].options[0].faults.includes('Form fields changed'))
 assert.equal(compare(before,get('reserve-title','bk1'),()=>100)[0].status,'proposed')
})
