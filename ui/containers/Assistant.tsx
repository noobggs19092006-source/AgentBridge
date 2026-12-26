import {useState,useEffect} from 'preact/hooks'
import {Icon} from '../atoms/Icon'
export function Assistant({input}:{input:HTMLInputElement}){
 const [lab,setLab]=useState(location.hash==='#lab')
 useEffect(()=>{
  const route=()=>setLab(location.hash==='#lab')
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 function draft(question:string){
  input.value='Inspect the current '+(lab?'library trial':'HTML comparison')+'. '+question
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
 }
 return <div class="welcome">
  <svg aria-hidden="true" class="proofmark" width="88" height="56" viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="2">
   <path d="M4 5h32v38H4zM11 14h17M11 21h13M11 28h16M46 13h32v38H46zM53 22h17M53 29h9"/>
   <path stroke-width="4" d="m59 38 7 7 19-21"/>
  </svg>
  <h3>Ask about this {lab?'trial':'change'}</h3>
  <p>Choose a question or write your own.</p>
  {(lab?['Which checks failed?','Is the repair safe to test?']:['What changed between versions?','Is this repair safe to approve?']).map(q=>
   <button type="button" onClick={()=>draft(q)}>{q}<Icon name="turn" size={16}/></button>)}
 </div>
}
