import {useState,useEffect} from 'preact/hooks'
import {Icon} from '../atoms/Icon'
function Beacon(){
 return <svg class="beacon" viewBox="0 0 96 80" aria-hidden="true" fill="none">
  <defs><linearGradient id="crystal" x2="1" y2=".8"><stop stop-color="#b6ffff"/><stop offset=".53" stop-color="#4beaff"/><stop offset="1" stop-color="#5872fc"/></linearGradient></defs>
  <path d="M43 4Q48 36 78 40Q48 44 43 76Q38 44 8 40Q38 36 43 4" fill="url(#crystal)"/>
  <path d="M43 4V76L35 40ZM8 40H78L43 49Z" fill="#203cc3" opacity=".38"/>
  <path d="M74 3Q76 16 89 18Q76 20 74 33Q72 20 59 18Q72 16 74 3" fill="var(--blue)"/>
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
  <p>Choose a question or ask your own.</p>
  {(lab?['Which checks failed?','Is the repair safe to test?']:['What changed between versions?',question]).map(q=>
   <button type="button" onClick={()=>draft(q)}>{q}<Icon name="turn" size={16}/></button>)}
 </div>
}
