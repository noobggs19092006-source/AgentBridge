import {compare,remap,snapshot} from './contracts.js'
const sampleSource='<form action="/reserve" method="post" id="desk"><label>Book <select required name="bookId"><option value="bk1">The Data Atlas</option><option value="bk2">Practical Robotics</option><option value="bk3">Learning Rust</option></select></label><button id="hold" data-task="reserve" data-effect="write">Reserve book</button><output id="receipt" role="status"></output></form>'
const next=sampleSource.replace('id="hold"','id="reserve-title"').replace('Reserve book','Reserve title')
const examples={
 'Renamed control':next,
 'Similar but opposite':next.replace('Reserve title','Reverse book').replace('data-task="reserve"','data-task="cancel"'),
 'Input change':next.replace('bookId','copyId'),
 'Two candidates':next+next.replace('reserve-title','second').replace('desk','desk2').replace('receipt','receipt2'),
 'Permission change':next.replace('write','irreversible'),
 'Removed control':'<p>Service closed</p>'}
export function studio(score){
 const el=id=>document.getElementById(id)
 const panel=el('studio')
 panel.innerHTML=`<nav><small>HTML COMPARISON</small><select id="example" aria-label="Example"></select></nav>
 <h2>What changed between releases?</h2>
 <p>Choose an example or load two HTML files. The analysis stays in this tab. Scripts remain inactive.</p>
 <div class="pair"><label>Original HTML<input id="oldFile" type="file" accept=".htm,.html"><textarea id="oldHtml" spellcheck="false"></textarea></label>
 <label>Updated HTML<input id="newFile" type="file" accept=".htm,.html"><textarea id="newHtml" spellcheck="false"></textarea></label></div>
 <nav><button class="primary" id="analyze">Compare versions</button><button id="undo">Undo last change</button><button id="patch">Export mapping</button></nav>
 <p role="status" id="summary"></p><div id="changes"></div>
 <details><summary>How to qualify a repair</summary><p>Use a unique id on each button. Both versions need the same data-task and data-effect (read, write or irreversible). Check the form destination and inputs. The score measures label similarity only. This review cannot verify backend behavior.</p></details>`
 let rows=[],patch=[]
 function clear(){panel.audit=null;rows=[];patch=[];el('changes').replaceChildren();el('summary').textContent='Compare the two versions to review changes.';el('undo').disabled=el('patch').disabled=true}
 function render(){
 panel.audit={total:rows.length,approved:patch.length}
 for(const r of rows)panel.audit[r.status]=(panel.audit[r.status]||0)+1
 el('summary').textContent=rows.length+' original controls · '+rows.filter(r=>r.status==='stable').length+' stable · '+patch.length+' approved. Changes affect the export only.'
 el('undo').disabled=el('patch').disabled=!patch.length
 const list=el('changes');list.replaceChildren()
 for(const r of rows){
 const item=document.createElement('article'),line=document.createElement('nav'),name=document.createElement('strong'),flag=document.createElement('code')
 const applied=patch.some(p=>p.from===r.from)
 name.textContent=r.label+' · #'+(r.from||'no ID');flag.textContent=applied?'approved':r.status
 line.append(name,flag);item.append(line)
 const opts=[...r.options].sort((a,b)=>a.faults.length-b.faults.length)
 for(const o of opts.slice(0,4)){
 const p=document.createElement('p');p.textContent='#'+(o.id||'no ID')+' · '+o.label+' · '+o.score+'% · '+(o.faults.join(', ')||'Compatible metadata');item.append(p)}
 if(!opts.length)item.append('No updated controls.')
 if(r.to&&!applied){const btn=document.createElement('button');btn.textContent='Review #'+r.from+' → #'+r.to
 btn.onclick=()=>{if(confirm('Approve this ID mapping for export? No website files will change.')){patch=remap(rows,patch,r.from,r.to);render()}}
 item.append(btn)}
 list.append(item)}
 }
 function run(){clear();try{rows=compare(snapshot(el('oldHtml').value),snapshot(el('newHtml').value),score);render()}catch(e){el('summary').textContent=e.message}}
 for(const k in examples)el('example').add(new Option(k,k))
 el('example').onchange=()=>{for(const side of ['old','new'])el(side+'File').value='';el('oldHtml').value=sampleSource;el('newHtml').value=examples[el('example').value];run()}
 for(const side of ['old','new']){
 const box=el(side+'Html'),file=el(side+'File')
 box.oninput=()=>{file.value='';clear()}
 file.onchange=async()=>{const f=file.files[0];clear();box.value='';if(!f)return
 if(f.size>500000){el('summary').textContent='File exceeds 500 KB.';return}
 try{const html=await f.text();if(file.files[0]===f){box.value=html;clear()}}catch{el('summary').textContent='Cannot read file.'}}}
 el('analyze').onclick=run;el('undo').onclick=()=>{patch.pop();render()}
 el('patch').onclick=()=>{const a=document.createElement('a');a.download='agentbridge-mapping.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'agentbridge-id-map/v1',changes:patch},null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 el('example').onchange()
}
