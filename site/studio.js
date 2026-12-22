import {compare,remap,snapshot,summarize} from './contracts.js'
const sampleSource='<form action="/reserve" method="post" id="desk"><label>Book <select required name="bookId"><option value="bk1">The Data Atlas</option><option value="bk2">Practical Robotics</option><option value="bk3">Learning Rust</option></select></label><button id="hold" data-task="reserve" data-effect="write">Reserve book</button><output id="receipt" role="status"></output></form>'
const next=sampleSource.replace('id="hold"','id="reserve-title"').replace('Reserve book','Reserve title')
const venues={
 'Restaurant · table request':['tables','guests','request-table','find-table','Search tables','Find a table','availability','read'],
 'Hotel · payment change':['rooms','room','book-room','pay-now','Book room','Pay now','booking','irreversible']
}
function venue([route,field,oldId,newId,before,after,task,effect],updated){
 const permission=updated?effect:route==='rooms'?'write':'read'
 return `<form action="/${route}" method="post"><input name="${field}" required><button id="${updated?newId:oldId}" data-task="${task}" data-effect="${permission}">${updated?after:before}</button></form>`
}
const examples={
 'Renamed control':next,
 'Plain HTML':'<form action="/catalog"><button id="lookup">Search catalog</button></form>',
 'Similar but opposite':next.replace('Reserve title','Reverse book').replace('data-task="reserve"','data-task="cancel"'),
 'Input change':next.replace('bookId','copyId'),
 'Two candidates':next+next.replace('reserve-title','second').replace('desk','desk2').replace('receipt','receipt2'),
 'Permission change':next.replace('write','irreversible'),
 'Removed control':'<p>Service closed</p>',
 ...Object.fromEntries(Object.entries(venues).map(([key,v])=>[key,venue(v,true)]))}
export function studio(score){
 const el=id=>document.getElementById(id)
 const panel=el('studio')
 panel.innerHTML=`<nav class="picker"><label>Scenario <select id="example" aria-label="Example"></select></label>
 <button id="editSource" aria-expanded="false" aria-controls="sources">Import or edit HTML</button></nav>
 <section id="sources" hidden>
 <div class="pair"><label>Original HTML<input id="oldFile" type="file" accept=".htm,.html"><textarea id="oldHtml" aria-label="Original source" spellcheck="false"></textarea></label>
 <label>Updated HTML<input id="newFile" type="file" accept=".htm,.html"><textarea id="newHtml" aria-label="Updated source" spellcheck="false"></textarea></label></div>
 <nav><small>Up to 5 MB · 1,500 controls per file · Scripts stay inactive</small><button class="primary" id="analyze">Compare versions</button></nav></section>
 <details class="tour"><summary>Try the demo in three steps</summary><ol><li>Choose Renamed control. Compare the old and new IDs.</li><li>Review the repair and export the map. Import it in the sample library.</li><li>Choose Hotel · payment change. Check why AgentBridge blocks the payment.</li></ol></details>
 <p role="status" id="summary"></p><div id="auditMetrics" class="audit-metrics" aria-label="Audit results" hidden></div><div id="changes"></div>
 <nav class="tools"><button id="auditFile">Save audit</button><div><button id="undo">Undo approval</button> <button class="primary" id="patch">Export mapping ↓</button></div></nav>
 <details><summary>Repair history · <span id="eventCount">0</span></summary>
 <ol id="timeline" aria-live="polite"></ol><small>Last 25 events in this tab. Source files stay unchanged.</small></details>
 <details><summary>What qualifies for a repair?</summary><p>Each control needs a unique ID. The task, permission, form fields and destination must match. Add data-task and data-effect to declare the task and permission. Use read, write or irreversible. A label match alone cannot prove behavior. Only the sample library can import this format directly.</p></details>`
 const events=[]
 function logEvent(message){
  events.unshift({time:new Date().toISOString(),scenario:el('example').value,message})
  events.length=Math.min(events.length,25)
  el('eventCount').textContent=String(events.length)
  el('timeline').replaceChildren(...events.map(e=>make('li','',e.time.slice(11,19)+' UTC · '+e.scenario+' · '+e.message)))
 }
 let page=0
 let rows=[],patch=[],generation=0
 // Only links in or near the viewport need to animate.
 const visible=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.toggleAttribute('data-wire-paused',!entry.isIntersecting)
 },{rootMargin:'120px'}):null
 function clear(){page=0;if(patch.length)logEvent("Source change cleared "+patch.length+" approvals");visible?.disconnect();panel.audit=null;rows=[];patch=[];el('changes').replaceChildren();el('auditMetrics').hidden=true;el('summary').textContent='Compare both versions to inspect the changes.';el('undo').disabled=el('patch').disabled=el('auditFile').disabled=true}
 function make(tag,cls,value){const n=document.createElement(tag);n.className=cls;n.textContent=value;return n}
 function side(name,id,label,cls){
 const n=make('div',cls,'');n.append(make('small','',name),make('strong','',id?'#'+id:'No ID'),make('span','',label));return n}
 function render(){
 const audit=panel.audit=summarize(rows,patch)
 el('summary').textContent=rows.length?rows.length+' original control'+(rows.length===1?'':'s')+'   /   '+((audit.stable||0)+(audit.unchanged||0))+' unchanged   /   '+patch.length+' approved':'No controls in the original HTML. Try a form, button or link.'
 const metrics=el('auditMetrics');metrics.hidden=!rows.length
 metrics.replaceChildren(...[["Unchanged",(audit.stable||0)+(audit.unchanged||0),'stable'],["Review available",Math.max(0,(audit.proposed||0)-patch.length),'proposed'],["Needs attention",(audit.blocked||0)+(audit.ambiguous||0)+(audit.review||0)+(audit.suggestion||0),'blocked'],["Approved",patch.length,'accepted']].map(([name,count,kind])=>{const card=make('div','metric '+kind,'');card.append(make('span','',name),make('strong','',String(count)));return card}))
 el('undo').disabled=el('patch').disabled=!patch.length;el('auditFile').disabled=!rows.length
 const list=el('changes');visible?.disconnect();list.replaceChildren()
 const same=make('details','unchangedGroup','')
 const ordered=rows.map((r,i)=>({r,i,same:['stable','unchanged'].includes(r.status)})).sort((a,b)=>Number(a.same)-Number(b.same))
 const batch=ordered.slice(page*12,page*12+12)
 const count=batch.filter(entry=>entry.same).length
 if(rows.length>12){
  const nav=make('nav','pages','')
  const prev=make('button','','Previous'),nextPage=make('button','','Next')
  prev.disabled=page===0
  nextPage.disabled=(page+1)*12>=rows.length
  prev.onclick=()=>{page--;render()}
  nextPage.onclick=()=>{page++;render()}
  nav.append(prev,make('span','', 'Page '+(page+1)+' of '+Math.ceil(rows.length/12)+' · Changes first'),nextPage)
  list.append(nav)
 }
 same.append(make('summary','',count+' unchanged · View controls'))
 const labels={stable:'Same contract',unchanged:'Same markup',review:'Check the control',proposed:'Review a repair',blocked:'Repair blocked',suggestion:'Possible match',ambiguous:'Multiple matches'}
 batch.forEach(({r,i})=>{
 const applied=patch.some(p=>p.from===r.from)
 const item=make('article','inspection '+(applied?'accepted':r.status),'')
 const line=make('nav','decision',''),b=r.options[0]
 line.append(make('b','',(i+1)+' / '+(applied?'Approved for export':labels[r.status])),make('code','',b?b.score+'% label similarity':'No candidate'))
 const trace=make('div','trace','')
 const link=make('span','link','')
 link.setAttribute('aria-hidden','true')
 const glyph=applied?'M5 12l5 5 9-10':r.status==='blocked'?'M6 6l12 12M6 18L18 6':'M3 12H21M14 5L21 12L14 19'
 link.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyph+'"/></svg>'
 trace.append(side('Original',r.from,r.label,'left'),link,side('Updated',b?.id,r.limited?'Narrow the comparison':b?.label||'No replacement','right'))
 const wire=make('div','wire','')
 wire.setAttribute('aria-hidden','true')
 const paths=Array.from({length:19},(_,j)=>{
 const y=14+j*6
 const bend=80*Math.sin(j/18*Math.PI*2)
 return '<path d="M0 '+y+' C90 '+y+' 84 '+(68+bend)+' 160 68 S230 '+(136-y)+' 320 '+(136-y)+'" />'
 }).join('')
 wire.innerHTML='<svg viewBox="0 0 320 136" preserveAspectRatio="none" fill="none" stroke="currentColor">'+paths+'</svg>'
 trace.append(wire)
 const note=make('p','explain','')
 if(applied)note.textContent='Export the mapping and import it in the sample library to test this repair.'
 else if(r.status==='ambiguous'){
 const n=r.options.filter(o=>!o.faults.length).length
 note.textContent=n>1?n+' compatible candidates. Check which control starts the intended action before you change the HTML.':'Multiple possible matches or a shared target. Check the original HTML.'
 }
 else if(r.status==='suggestion')note.textContent='Both labels suggest “'+r.original+'”. Check the action. Both controls need unique IDs, a task and a permission before export.'
 else if(r.status==='unchanged')note.textContent=r.inactive?'Same markup. The control is inactive or ambiguous.':'The inspected attributes match. Neither version declares a task or permission.'
 else if(r.status==='stable')note.textContent='The ID and declared contract match. No repair required.'
 else if(r.limited)note.textContent='More than 32 controls share the same type and destination. Compare a smaller section. No export.'
 else if(!b)note.textContent='No matching control type and destination.'
 else if(b.faults.length)note.textContent=b.faults.join(' · ')
 else note.textContent='Same task and permission. The form fields and destination match.'
 const footer=make('nav','evidence','')
 footer.append(make('span','', 'Task · '+(r.task||'undeclared')),make('span','', 'Permission · '+(r.effect||'undeclared')+(b&&b.effect!==r.effect?' → '+(b.effect||'undeclared'):'')))
 if(b?.effect==='irreversible'&&r.effect!==b.effect)footer.append(make('strong','bad','High risk · irreversible action'))
 if(r.to&&!applied){const btn=make('button','primary','Review repair →')
 btn.onclick=()=>{if(confirm('Approve #'+r.from+' → #'+r.to+' for export? Your files will stay unchanged.')){patch=remap(rows,patch,r.from,r.to);logEvent('Approved #'+r.from+' → #'+r.to);render()}}
 footer.append(btn)}
 item.append(line,trace,note,footer)
 if(r.options.length>1){
 const more=make('details','','');more.append(make('summary','', 'Compare candidates ('+r.options.length+')'))
 more.ontoggle=()=>{if(more.open&&more.childElementCount===1)for(const [index,o] of r.options.entries())more.append(make('p','','Candidate '+(index+1)+' · '+o.label+' · #'+o.id+' · '+o.score+'% · '+(o.faults.join(', ')||'Compatible metadata')))}
 item.append(more)}
 if(rows.length>1&&['stable','unchanged'].includes(r.status))same.append(item)
 else list.append(item)
 visible?.observe(item)
 })
 if(count&&rows.length>1)list.append(same)
 }
 function run(){clear();try{rows=compare(snapshot(el('oldHtml').value),snapshot(el('newHtml').value),score);render();logEvent(rows.length+' controls · '+(panel.audit.proposed||0)+' proposed · '+(panel.audit.blocked||0)+' blocked')}catch(e){el('summary').textContent=e.message}}
 function toggle(open){el('sources').hidden=!open;el('editSource').setAttribute('aria-expanded',String(open));el('editSource').textContent=open?'Hide source':'Import or edit HTML'}
 el('editSource').onclick=()=>toggle(el('sources').hidden)
 for(const k in examples)el('example').add(new Option(k,k))
 el('example').add(new Option('Custom HTML','custom'))
 el('example').onchange=()=>{generation++;for(const side of ['old','new'])el(side+'File').value=''
 const choice=el('example').value
 if(choice==='custom'){el('oldHtml').value=el('newHtml').value='';clear();toggle(true);return}
 el('oldHtml').value=venues[choice]?venue(venues[choice],false):choice==='Plain HTML'?'<form action="/catalog"><button id="find">Find books</button></form>':sampleSource
 el('newHtml').value=examples[choice];run()}
 for(const side of ['old','new']){
 const box=el(side+'Html'),file=el(side+'File')
 box.oninput=()=>{file.value='';el('example').value='custom';clear()}
 file.onchange=async()=>{const f=file.files[0],token=generation;clear();box.value='';el('example').value='custom';if(!f)return
 if(f.size>5000000){el('summary').textContent='File exceeds 5 MB.';return}
 try{const html=await f.text();if(token===generation&&file.files[0]===f){box.value=html;clear()}}catch{el('summary').textContent='Cannot read file.'}}}
 function save(name,object){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([JSON.stringify(object,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 el('analyze').onclick=run;el('undo').onclick=()=>{const last=patch.pop();if(last)logEvent('Undid #'+last.from+' → #'+last.to);render()}
 el('patch').onclick=()=>save('agentbridge-mapping.json',{format:'agentbridge-id-map/v1',changes:patch})
 el('auditFile').onclick=()=>save('agentbridge-audit.json',{summary:panel.audit,changes:patch,controls:rows.map(r=>({id:r.from,status:r.status,target:r.to}))})
 el('example').onchange()
}
