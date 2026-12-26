import './motion'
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

// A static, locally drawn field. The comparison remains the only moving graphic.
export function sky(node:HTMLElement){
 render(<svg class="fjord" viewBox="0 0 1440 350" preserveAspectRatio="none" fill="none">
  <defs><linearGradient id="tint">
   <stop stop-color="#164a99" stop-opacity="0"/><stop offset=".38" stop-color="#2973ef" stop-opacity=".23"/>
   <stop offset=".62" stop-color="#32f3ff" stop-opacity=".52"/><stop offset=".8" stop-color="#367cfd" stop-opacity=".38"/>
   <stop offset="1" stop-color="#38d8ff" stop-opacity=".15"/>
  </linearGradient></defs>
  <g stroke="url(#tint)">
  {Array.from({length:55},(_,i)=>{
   const t=i/54
   return <path stroke-width={t*1.3+.35} stroke-dasharray="1 5" d={'M30 '+(110+180*t)+' C400 '+(380-120*t)+' 575 '+(-145+310*t)+' 850 '+(84+120*t)+' S1160 '+(260-320*t)+' 1480 '+(-100+225*t)}/>
  })}
  </g></svg>,node)
}

export function candidates(node:HTMLElement,row:AuditRow){
 render(<>
  <h3>Why the closest label can fail</h3>
  <p>Label similarity measures text. The task and permission determine what the control can do.</p>
  {[...row.options].sort((a,b)=>b.score-a.score).map(target=>{
    const eligible=target.id===row.to&&row.status==='proposed'&&!target.faults.length
    return <div class="candidate">
     <strong>{target.label}</strong>
     <span>{target.score}% similar</span>
     <b class={eligible?'ok':'bad'}>{eligible?'Eligible for review':target.faults.length?'Blocked':'Manual review'}</b>
     <small>{target.faults.join(' · ')||'The declared task and permission match.'}</small>
    </div>
  })}
 </>,node)
}

export function preview(node:HTMLElement,row:AuditRow,before:SnapshotControl,after?:SnapshotControl){
 render(<Preview before={before} after={after} row={row}/>,node)
}
