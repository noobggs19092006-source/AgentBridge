// No DOM or model dependencies. The score affects order only.
export function compare(oldList,newList,score){
 const counts=list=>{const m=new Map();for(const a of list)m.set(a.id,(m.get(a.id)||0)+1);return m}
 const before=counts(oldList),after=counts(newList)
 const rows=oldList.map(a=>{
 const opts=newList.map(b=>{
 const faults=[]
 if(!b.id||after.get(b.id)!==1)faults.push('No unique target ID')
 if(!a.id||before.get(a.id)!==1)faults.push('No unique source ID')
 if(!a.task||!b.task||a.task!==b.task)faults.push('Missing or different declared task')
 if(!['read','write','irreversible'].includes(a.effect)||a.effect!==b.effect)faults.push('Permission mismatch or unknown effect')
 if(a.disabled||b.disabled)faults.push('Inactive control')
 if(a.kind!==b.kind)faults.push('Control type changed')
 if(a.fields!==b.fields)faults.push('Form fields changed')
 if(a.route!==b.route)faults.push('Form destination changed')
 return {id:b.id,label:b.label,score:Math.round(score(a.label,b.label)*10)/10,faults}
 }).sort((a,b)=>b.score-a.score)
 const exact=opts.find(o=>o.id===a.id&&a.id)
 const valid=opts.filter(o=>!o.faults.length)
 const status=exact?(exact.faults.length?'review':'stable'):!valid.length?'blocked':valid.length>1?'ambiguous':'proposed'
 return {from:a.id,label:a.label,status,to:status==='proposed'?valid[0].id:null,options:opts}
 })
 for(const r of rows)if(r.to&&rows.some(q=>q!==r&&(q.to===r.to||q.from===r.to))){r.status='ambiguous'}
 for(const r of rows)if(r.status==='ambiguous')r.to=null
 return rows
}
export function remap(rows,previous,from,to){
 const row=rows.find(r=>r.from===from)
 if(!row||row.status!=='proposed'||row.to!==to||previous.some(p=>p.from===from||p.to===to))throw Error('No unique approved target')
 return [...previous,{from,to}]
}
export function snapshot(html){
 if(!html||html.length>500000)throw Error('Use a nonempty HTML file under 500 KB.')
 const t=document.createElement('template')
 t.innerHTML=html
 const root=t.content
 const all=[...root.querySelectorAll('[id]')],ids=new Set(),dupes=new Set()
 for(const n of all){if(ids.has(n.id))dupes.add(n.id);ids.add(n.id)}
 const controls=[...root.querySelectorAll('button,input[type=submit],input[type=button],input[type=image],a[href],[role=button]')]
 if(controls.length>80)throw Error('Select a smaller HTML section with at most 80 controls.')
 return controls.map(n=>{
 const form=n.form
 const fields=form?[...form.elements].filter(x=>x!==n&&!['button','submit','reset'].includes(x.type)).map(x=>[x.name,x.type,x.required,x.disabled,x.multiple]).sort():[]
 const label=(n.getAttribute('aria-label')||n.textContent||n.getAttribute('value')||n.id||'Unnamed control').trim().replace(/\s+/g,' ').slice(0,100)
 return {id:n.id,label,task:n.dataset.task||'',effect:n.dataset.effect||'',kind:[n.localName,n.type,n.name,n.getAttribute('role')].join('|'),disabled:!!(n.matches(':disabled,[aria-disabled=true]')||n.closest('[hidden],[inert]')||dupes.has(n.id)||n.hasAttribute('form')),fields:JSON.stringify(fields),route:JSON.stringify([n.getAttribute('href'),form?.getAttribute('action'),form?.method,n.getAttribute('formaction'),n.getAttribute('formmethod')])}
 })
}
