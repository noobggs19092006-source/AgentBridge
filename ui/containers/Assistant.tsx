import {useState,useEffect} from 'preact/hooks'
import {Icon} from '../atoms/Icon'
function Beacon(){
 return <svg class="beacon" viewBox="0 0 96 80" aria-hidden="true" fill="none">
  <defs><linearGradient id="crystal" x2="1" y2=".8"><stop stop-color="#b6ffff"/><stop offset=".53" stop-color="#4beaff"/><stop offset="1" stop-color="#5872fc"/></linearGradient></defs>
  <g stroke="url(#crystal)" stroke-width="1.1" transform="translate(48 40)">
   {Array.from({length:26},(_,i)=>
    <ellipse rx={36-4*Math.cos(i*Math.PI/13)} ry={17+5*Math.sin(i*Math.PI/13)} transform={`rotate(${i*180/26})`} opacity=".72"/>)}
  </g>
  <path d="M48 28Q49 39 60 40Q49 41 48 52Q47 41 36 40Q47 39 48 28" fill="url(#crystal)"/>
 </svg>
}
export function Assistant({input}:{input:HTMLInputElement}){
 const example=document.querySelector<HTMLSelectElement>('#example')
 const [scenario,setScenario]=useState(example?.value)
 const [lab,setLab]=useState(location.hash==='#lab')
 useEffect(()=>{
  const route=()=>setLab(location.hash==='#lab')
  window.addEventListener('hashchange',route)
  const change=()=>setScenario(example?.value)
  example?.addEventListener('change',change)
  const sources=document.getElementById('sources')
  sources?.addEventListener('input',change)
  sources?.addEventListener('change',change)
  return ()=>{
   window.removeEventListener('hashchange',route)
   example?.removeEventListener('change',change)
   sources?.removeEventListener('input',change)
   sources?.removeEventListener('change',change)
  }
 },[example])
 const question=scenario==='Look-alike trap'?'Why does the closer label fail?':
  scenario==='Two candidates'?'Why do both candidates need review?':
  scenario==='Hotel · payment change'?'What financial risk did the permission change create?':
  'Is this repair safe to approve?'
 function draft(question:string){
  input.value='Inspect the current '+(lab?'library trial':'HTML comparison')+'. '+question
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
 }
 return <div class="welcome">
  <Beacon/>
  <h3>Ask about this {lab?'trial':'change'}</h3>
  <p>Select a question to edit it before you send it.</p>
  {(lab?['Which checks failed?','Is the repair safe to test?']:['What changed between versions?',question]).map(q=>
   <button type="button" onClick={()=>draft(q)}>{q}<Icon name="turn" size={16}/></button>)}
 </div>
}
