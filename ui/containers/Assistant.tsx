import {useState,useEffect} from 'preact/hooks'
import {Icon} from '../atoms/Icon'
function Orb(){
 return <svg class="orb" viewBox="0 0 120 120" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="arc" x2=".36" y2="1"><stop stop-color="#a3f8ff"/><stop offset=".38" stop-color="#31edff"/><stop offset=".72" stop-color="#1888ff"/><stop offset="1" stop-color="#6860ff"/></linearGradient>
   <radialGradient id="aura"><stop stop-color="#205afc" stop-opacity=".3"/><stop offset="1" stop-color="#0fbffc" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="60" cy="60" r="60" fill="url(#aura)"/>
  <g stroke="url(#arc)" stroke-width=".88">
   {Array.from({length:48},(_,i)=>{
    const pts=Array.from({length:97},(_,j)=>{
     const a=j*Math.PI/48
     const r=34+7*Math.sin(3*a+i*.105)+5*Math.cos(2*a-i*.082)+3*Math.cos(i*.23)
     return (60+r*Math.cos(a)).toFixed(1)+','+(60+r*Math.sin(a)).toFixed(1)
    })
    return <path d={'M'+pts.join('L')+'Z'} opacity=".63"/>
   })}
  </g>
 </svg>
}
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
  <Orb/>
  <h3>Ask about this {lab?'trial':'change'}</h3>
  <p>Choose a question or write your own.</p>
  {(lab?['Which checks failed?','Is the repair safe to test?']:['What changed between versions?','Is this repair safe to approve?']).map(q=>
   <button type="button" onClick={()=>draft(q)}>{q}<Icon name="turn" size={16}/></button>)}
 </div>
}
