export async function load(bytes){
 const {instance:{exports:w}}=await WebAssembly.instantiate(bytes)
 return (a,b)=>{const enc=new TextEncoder(),x=enc.encode(a),y=enc.encode(b)
 if(Math.max(x.length,y.length)>1024)throw Error('Limit each label to 1024 bytes.')
 const buf=new Uint8Array(w.memory.buffer,w.buffer(),x.length+y.length);buf.set(x);buf.set(y,x.length);return w.score(x.length,y.length)}
}
export const books=['The Data Atlas','Practical Robotics','Learning Rust']
const base={name:'reserve_book',label:'Reserve book',arg:'bookId',effect:'write',purpose:'reserve'}
const renamed={...base,name:'reserve_title',label:'Reserve title'}
export const cases={
 'Original website':[base],
 'Renamed function':[renamed,{...base,name:'reverse_book',label:'Reverse book',purpose:'cancel'}],
 'New input field':[{...renamed,arg:'itemId'}],
 'Ambiguous match':[renamed,{...renamed,name:'reserve_copy'}],
 'Removed function':[],
 'Changed permission':[{...base,effect:'irreversible'}],
 'Incorrect result':[{...renamed,wrong:true}]
}
export function lab(score){
 let scenario,binding,held,history,revision=0
 function select(key){if(!Object.hasOwn(cases,key))throw Error('Unknown case');scenario=key;binding=base.name;held=[];history=[];revision++}
 select('Renamed function')
 function compatible(a){return ['arg','effect','purpose'].every(k=>a[k]===base[k])}
 function call(name,id,allow,records){
 const a=cases[scenario].find(x=>x.name===name)
 if(!allow||!a||!compatible(a)||!Number.isInteger(id)||!books[id]||records.includes(id))return false
 records.push(a.wrong?(id+1)%books.length:id);return true}
 function tests(name){
 const r=[];const denied=!call(name,0,false,r)&&!r.length
 const valid=call(name,0,true,r)&&r.length===1&&r[0]===0
 const duplicate=valid&&!call(name,0,true,r)&&r.length===1
 return {'Function exists':cases[scenario].some(a=>a.name===name),'Input and permission match':cases[scenario].some(a=>a.name===name&&compatible(a)),'No change without consent':denied,'Correct book reserved':valid,'Duplicate blocked':duplicate}}
 const pass=t=>Object.values(t).every(Boolean)
 function inspect(){
 const checks=tests(binding),ok=pass(checks)
 const options=cases[scenario].map(a=>({...a,similarity:score(base.label,a.label),compatible:compatible(a)})).sort((a,b)=>b.similarity-a.similarity)
 const good=options.filter(a=>a.compatible)
 const proposal=!ok&&good.length===1?good[0].name:null
 const trial=proposal?tests(proposal):null
 const reason=ok?'All checks pass.':!good.length?'No compatible function. Restore the original contract.':good.length>1?'Multiple compatible functions. Manual review required.':!pass(trial)?'Trial failed. The function reserved the wrong book.':'Trial passed. Review the change before approval.'
 return {scenario,binding,checks,ok,options,proposal,trial,ready:!!trial&&pass(trial),reason,revision,held:held.map(i=>books[i]),history:[...history]}}
 function apply(version,approved){const s=inspect();if(approved!==true||version!==revision||!s.ready)return false
 const old=binding;binding=s.proposal;if(!pass(tests(binding))){binding=old;return false}
 history.push(old+' → '+binding);revision++;return true}
 function reserve(id,approved){return approved===true&&inspect().ok&&call(binding,id,true,held)}
 return {select,inspect,apply,reserve}
}
