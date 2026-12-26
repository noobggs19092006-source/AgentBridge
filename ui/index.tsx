import {Preview,type SnapshotControl} from './containers/Preview'
import {render} from 'preact'
import {Icon,type SymbolName} from './atoms/Icon'
import {Link} from './organisms/Link'
import {Assistant} from './containers/Assistant'
import type {AuditRow} from './molecules/Control'
export {requestApproval} from './containers/Approval'
export {loadCore} from './api'
export function bridge(root:HTMLElement,row:AuditRow,approved:boolean,serial:number){
 render(<Link row={row} approved={approved} serial={serial}/>,root)
}
export function decorate(root:ParentNode=document){
 root.querySelectorAll<HTMLElement>('[data-icon]').forEach(slot=>render(<Icon name={slot.dataset.icon as SymbolName}/>,slot))
}
export function assistant(){
 const input=document.querySelector<HTMLInputElement>('#ns-input')
 const first=document.querySelector<HTMLElement>('#ns-msgs > .ns-msg.bot:first-child')
 if(!input||!first)return
 const log=document.querySelector('#ns-msgs')
 log?.setAttribute('role','log')
 log?.setAttribute('aria-label','Agent conversation')
 const actions=document.querySelector<HTMLElement>('.ns-action-status')
 if(actions){
  const summary=actions.querySelector('summary')
  if(summary?.textContent==='1 website actions connected')summary.textContent='1 website action available'
  document.querySelector('[data-ns-slot="agents"]')?.before(actions)
 }
 input.setAttribute('aria-label','Message for the agent')
 input.placeholder='Ask the agent…'
 first.classList.add('intro-message')
 first.replaceChildren()
 render(<Assistant input={input}/>,first)
}

export {sky} from './harbor'

export function candidates(node:HTMLElement,row:AuditRow,approved:boolean){
 render(<>
  <h3 tabIndex={-1}>Which button still reserves a book?</h3>
  <p>A similar name can hide a different action. Check the task and permission.</p>
  {[...row.options].sort((a,b)=>b.score-a.score).map(target=>{
    const eligible=target.id===row.to&&row.status==='proposed'&&!target.faults.length
    return <div class="candidate">
     <strong>{target.label}</strong>
     <span class="match-score"><i aria-hidden="true" style={{width:target.score+'%'}}/>{target.score}% similar</span>
     <b class={eligible?'ok':'bad'}>{eligible?(approved?'Approved':'Eligible for review'):target.faults.length?'Blocked':'Manual review'}</b>
     <small>{target.faults.join(' · ')||'The declared task and permission match.'}</small>
    </div>
  })}
 </>,node)
}

export function preview(node:HTMLElement,row:AuditRow,before:SnapshotControl,after?:SnapshotControl){
 render(<Preview before={before} after={after} row={row}/>,node)
}
