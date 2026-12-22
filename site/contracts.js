// Only the explicit contract can grant export eligibility. Labels can veto a repair.
const intentWords={
 reserve:['reserve','reservation','hold','book'],
 search:['search','find','lookup'],cancel:['cancel','reverse','revoke','undo'],
 remove:['remove','delete','erase'],purchase:['purchase','buy','pay'],
 send:['submit','send'],edit:['update','edit','change'],add:['add','insert'],
 return:['return'],download:['download','export'],login:['login','signin']
}
export function infer(label){
 const words=String(label).trim().toLowerCase().split(/[^a-z]+/).filter(Boolean)
 if(words.some(w=>['never','not','dont','without','stop'].includes(w)))return 'negative'
 const intents=new Set()
 for(const [i,word] of words.entries())for(const [task,synonyms] of Object.entries(intentWords))
 if(synonyms.includes(word)&&(!['book','reservation'].includes(word)||i===0||['and','or'].includes(words[i-1])||!intents.size))intents.add(task)
 return intents.size>1?'conflicting':intents.size===1?[...intents][0]:'unknown'
}
export function compare(oldList,newList,score){
 const counts=list=>{const m=new Map();for(const a of list)m.set(a.id,(m.get(a.id)||0)+1);return m}
 const before=counts(oldList),after=counts(newList)
 // Match unchanged controls as a multiset, even when their page order changes.
 const available=new Map()
 for(const control of newList){
 const key=JSON.stringify(control)
 available.set(key,(available.get(key)||0)+1)
 }
 // A compatible replacement must preserve both kind and route.
 const large=Math.max(oldList.length,newList.length)>80
 const byId=new Map(),groups=new Map()
 const groupKey=c=>JSON.stringify([c.kind,c.route])
 if(large)for(const c of newList){
  if(c.id)byId.set(c.id,c)
  const key=groupKey(c)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(c)
 }
 const rows=oldList.map(a=>{
 const key=JSON.stringify(a)
 if(!a.truncated&&available.get(key)&&!a.task&&!a.effect){
   available.set(key,available.get(key)-1)
   return {from:a.id,inactive:a.disabled,label:a.label,original:infer(a.label),status:'unchanged',to:null,options:[{id:a.id,label:a.label,score:100,faults:[],sameMarkup:true,meaning:infer(a.label)}]}
 }
 const original=infer(a.label)
 let pool=newList
 if(large){
  // Always inspect a surviving ID, including a changed destination.
  const exact=byId.get(a.id)
  pool=exact?[exact]:(groups.get(groupKey(a))||[])
  if(pool.length>32)return {from:a.id,label:a.label,task:a.task,effect:a.effect,original,status:'review',to:null,options:[],limited:true}
 }
 const opts=pool.map(b=>{
 const faults=[],meaning=infer(b.label)
 const plain=!a.task&&!b.task&&!a.effect&&!b.effect
 if(a.truncated||b.truncated)faults.push('Long label requires manual review')
 if(!b.id||after.get(b.id)!==1)faults.push('No unique target ID')
 if(!a.id||before.get(a.id)!==1)faults.push('No unique source ID')
 if(a.disabled||b.disabled)faults.push('Inactive or ambiguous control')
 if(a.kind!==b.kind)faults.push('Control type changed')
 if(a.fields!==b.fields)faults.push('Form fields changed')
 if(a.route!==b.route)faults.push('Form destination changed')
 if(a.behavior!==b.behavior)faults.push('Inline action handler changed')
 if(a.unsafeDestination||b.unsafeDestination)faults.push('Unsafe destination scheme')
 if(['negative','conflicting'].includes(original)||['negative','conflicting'].includes(meaning)||(original!=='unknown'&&meaning!=='unknown'&&original!==meaning))faults.push('Action words conflict')
 if(!plain&&a.label!==b.label&&(original==='unknown'||meaning==='unknown'))faults.push('Unverified label change')
 const hint=plain&&faults.every(f=>f==='No unique target ID'||f==='No unique source ID')&&!a.disabled&&!b.disabled&&original!=='unknown'&&original===meaning
 const sameMarkup=plain&&!faults.length&&a.label===b.label&&a.id===b.id
 if(!a.task?.trim()||a.task!==b.task)faults.push('Missing or different declared task')
 if(!['read','write','irreversible'].includes(a.effect)||a.effect!==b.effect)faults.push('Permission mismatch or unknown effect')
 return {id:b.id,label:b.label,score:Math.round(score(a.label,b.label)*10)/10,faults,hint,sameMarkup,meaning,
   task:b.task,effect:b.effect}
 }).sort((x,y)=>Number(y.id===a.id)-Number(x.id===a.id)||Number(y.hint)-Number(x.hint)||x.faults.length-y.faults.length||y.score-x.score)
 const exact=opts.find(o=>o.id===a.id&&a.id)
 const valid=opts.filter(o=>!o.faults.length)
 const hints=opts.filter(o=>o.hint)
 let status=exact?(exact.sameMarkup?'unchanged':exact.faults.length?'review':'stable'):!valid.length?'blocked':valid.length>1?'ambiguous':'proposed'
 if(!exact&&!valid.length&&hints.length)status=hints.length===1?'suggestion':'ambiguous'
 return {from:a.id,label:a.label,task:a.task,effect:a.effect,original,status,to:status==='proposed'?valid[0].id:null,options:opts}
 })
 const claims=new Map()
 for(const r of rows)if(r.to)claims.set(r.to,(claims.get(r.to)||0)+1)
 for(const r of rows)if(r.to&&(claims.get(r.to)>1||before.has(r.to)))r.status='ambiguous'
 for(const r of rows)if(r.status==='ambiguous')r.to=null
 return rows
}
export function remap(rows,previous,from,to){
 const row=rows.find(r=>r.from===from)
 if(!row||!from||!to||row.status!=='proposed'||row.to!==to||previous.some(p=>p.from===from||p.to===to))throw Error('No unique approved target')
 return [...previous,{from,to}]
}
export function summarize(rows,patch){
 const permission=value=>['read','write','irreversible'].includes(value)?value:'unknown'
 const data={total:rows.length,approved:patch.length,reasons:{},suggestions:[]}
 for(const r of rows){
 data[r.status]=(data[r.status]||0)+1
 const candidate=r.options[0]
 if(r.limited){data.limited=(data.limited||0)+1;continue}
 if(!candidate){data.reasons.removed=(data.reasons.removed||0)+1;continue}
 if(r.status!=='unchanged')for(const reason of candidate.faults)data.reasons[reason]=(data.reasons[reason]||0)+1
 if(data.suggestions.length<8&&['suggestion','proposed','review','blocked','ambiguous'].includes(r.status)){
 const compatible=r.options.filter(o=>!o.faults.length)
 const choices=r.status==='ambiguous'&&compatible.length?compatible:r.options
 data.suggestions.push({control:rows.indexOf(r)+1,status:r.status,originalIntent:r.original,
 originalPermission:permission(r.effect),targetPermission:permission(candidate.effect),
 targetIntent:candidate.meaning,labelScore:candidate.score,issues:candidate.faults,
 compatibleCount:compatible.length,candidateCount:r.options.length,
 candidates:choices.slice(0,4).map(o=>({number:r.options.indexOf(o)+1,intent:o.meaning,
 permission:permission(o.effect),labelScore:o.score,compatible:!o.faults.length}))})
 }
 }
 return data
}
// Keep values local. A change to a default, option, constraint or field order
// can alter the submitted request even when all field names still match.
function fieldMetadata(x){
 const attr=name=>x.getAttribute(name)
 const options=x.options?Array.from(x.options,o=>[
  o.value,o.textContent,o.defaultSelected,o.disabled,o.closest?.('optgroup')?.disabled||false
 ]):null
 return [x.name,x.type,x.required,x.disabled,x.matches?.(':disabled')||false,x.multiple,
  ...['value','min','max','pattern','step','minlength','maxlength','accept','dirname','autocomplete'].map(attr),
  x.defaultValue??null,x.defaultChecked??null,options,handlers(x)]
}
function handlers(n){
 return Array.from(n?.attributes||[]).filter(a=>/^on/i.test(a.name)).map(a=>[a.name,a.value]).sort((a,b)=>a[0].localeCompare(b[0]))
}
function unsafeDestination(value){
 return /^(?:javascript|vbscript|data):/i.test(String(value||'').replace(/[\u0000-\u0020]/g,''))
}
export function snapshot(html){
 if(!html||new TextEncoder().encode(html).length>5000000)throw Error('Use a nonempty HTML file up to 5 MB.')
 const t=document.createElement('template')
 t.innerHTML=html
 const root=t.content
 const all=[...root.querySelectorAll('[id]')],ids=new Set(),dupes=new Set()
 for(const n of all){if(ids.has(n.id))dupes.add(n.id);ids.add(n.id)}
 const controls=[...root.querySelectorAll('button,input[type=submit],input[type=button],input[type=image],a[href],[role=button]')]
 if(controls.length>1500)throw Error('Select a smaller HTML section with at most 1500 controls.')
 const baseUrl=root.querySelector('base[href]')?.getAttribute('href')
 const baseTarget=root.querySelector('base[target]')?.getAttribute('target')
 // Template content is inert. Some browsers do not associate fields that
 // use form="id" in a detached document fragment. Resolve them explicitly.
 const associated=new Map()
 for(const field of root.querySelectorAll('input[form],select[form],textarea[form]')){
 const id=field.getAttribute('form')
 if(!id)continue
 if(!associated.has(id))associated.set(id,[])
 associated.get(id).push(field)
 }
 const forms=new Map()
 return controls.map(n=>{
 const form=n.form
 if(form&&!forms.has(form)){
 const elements=form.elements?Array.from(form.elements):[...form.querySelectorAll('input,select,textarea')]
 const linked=form.id?associated.get(form.id)||[]:[]
 const members=[...new Set([...elements.filter(x=>x.getAttribute('form')===null||x.getAttribute('form')===form.id),...linked])]
 // Preserve document order, including fields before or after the form.
 if(linked.length)members.sort((a,b)=>a===b?0:a.compareDocumentPosition(b)&4?-1:1)
 const fields=members.filter(x=>(!x.localName||['input','select','textarea'].includes(x.localName))&&!['button','submit','reset','image'].includes(x.type)).map(fieldMetadata)
 forms.set(form,JSON.stringify(fields))
 }
 const label=(n.getAttribute('aria-label')||n.textContent||n.getAttribute('value')||n.id||'Unnamed control').trim().replace(/\s+/g,' ')
 return {id:n.id,label:label.slice(0,100),truncated:label.length>100,task:n.dataset.task||'',effect:n.dataset.effect||'',kind:JSON.stringify([n.localName,n.type,n.name,n.getAttribute('role'),n.getAttribute('value')]),disabled:!!(n.matches(':disabled,[aria-disabled=true]')||n.closest('[hidden],[inert],[aria-hidden=true]')||dupes.has(n.id)||dupes.has(form?.id)||n.hasAttribute('form')),fields:forms.get(form)||'[]',behavior:JSON.stringify([handlers(n),handlers(form)]),unsafeDestination:[baseUrl,n.getAttribute('href'),n.getAttribute('formaction'),form?.getAttribute('action')].some(unsafeDestination),route:JSON.stringify([baseUrl,baseTarget,n.getAttribute('href'),n.getAttribute('target'),n.getAttribute('download'),n.getAttribute('ping'),form?.getAttribute('action'),form?.getAttribute('method'),n.getAttribute('formaction'),n.getAttribute('formmethod'),form?.getAttribute('enctype'),n.getAttribute('formtarget'),n.hasAttribute('formnovalidate'),form?.getAttribute('target'),form?.hasAttribute('novalidate'),n.getAttribute('formenctype')])}
 })
}
