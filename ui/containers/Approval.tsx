import {render} from 'preact'
import {Checks} from '../organisms/Link'
import type {AuditRow} from '../molecules/Control'
export function requestApproval(row:AuditRow,origin:HTMLButtonElement,approve:()=>void){
 const target=row.options.find(o=>o.id===row.to)
 if(!target||target.faults.length||row.status!=='proposed')return
 const dialog=document.createElement('dialog')
 dialog.className='approval'
 dialog.setAttribute('aria-labelledby','approval-title')
 dialog.setAttribute('aria-describedby','approval-text')
 document.body.append(dialog)
 render(<form method="dialog">
  <h2 id="approval-title">Review repair</h2>
  <p id="approval-text">Check that both controls perform the same action. Approval only adds this change to the export.</p>
  <dl>{[[row.label,row.from],[target.label,target.id]].map(([label,id],i)=><div><dt>{i?'Updated':'Original'}</dt><dd>{label}<code>#{id}</code></dd></div>)}</dl>
  <Checks row={row}/>
  <nav><button value="cancel" autoFocus>Cancel</button><button class="primary" value="approve">Approve repair</button></nav>
 </form>,dialog)
 dialog.onclose=()=>{
  const ok=dialog.returnValue==='approve'
  render(null,dialog)
  dialog.remove()
  origin.focus()
  if(ok)approve()
 }
 dialog.showModal()
}
