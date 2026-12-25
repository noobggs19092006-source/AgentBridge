import {studio} from './studio.js'
import {state,score} from './site-actions.js'
import {cases,books} from './engine.js'
const $=id=>document.getElementById(id)
if(document.createElement){
 BridgeUI.decorate()
 BridgeUI.sky($('fjord'))
 $('loading').hidden=true
 const shortcut=document.querySelector('.mobile')
 if(shortcut)shortcut.onclick=event=>{
  event.preventDefault()
  $('assistant').scrollIntoView()
  $('localCheck').focus({preventScroll:true})
 }
 const header=document.querySelector('header')
 const shadow=()=>header.classList.toggle('scrolled',scrollY>8)
 window.addEventListener('scroll',shadow,{passive:true})
 shadow()
}
studio(score)
if(document.documentElement){
 const theme=$('theme')
 function applyTheme(light){
  document.documentElement.dataset.theme=light?'light':'dark'
  theme.title=light?'Dark mode':'Light mode'
  theme.setAttribute('aria-label',theme.title)
 }
 let light=false
 try{light=localStorage.getItem('agentbridge.theme')==='light'}catch{}
 applyTheme(light)
 theme.onclick=()=>{
  light=!light
  applyTheme(light)
  try{localStorage.setItem('agentbridge.theme',light?'light':'dark')}catch{}
 }
}
if(document.querySelector){
 function route(){
  const labOpen=location.hash==='#lab'
  $('lab').hidden=!labOpen
  $('studio').hidden=labOpen
  $('toolbar').hidden=labOpen
  $('mode').textContent=labOpen?'Repair tests':'Inspector'
  $('headline').textContent=labOpen?'Test a repair':'Control inspector'
  $('subtitle').textContent=labOpen?'Compare the current action with a trial. The trial leaves the current action intact.':'Compare website controls before you approve an agent repair.'
  for(const a of document.querySelectorAll('header nav a'))a.setAttribute('aria-current',a.hash===(labOpen?'#lab':'#studio')?'page':'false')
  if(document.documentElement)document.title='AgentBridge · '+$('headline').textContent
  if(location.hash==='#assistant')$('assistant')?.scrollIntoView()
  else window.scrollTo(0,0)
 }
 window.addEventListener('hashchange',()=>{
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&['#lab','#studio'].includes(location.hash))document.startViewTransition(route)
  else route()
 })
 route()
}
// Opt-in timing display. Sample browser frame callbacks only when requested.
if(typeof requestAnimationFrame==='function'&&new URLSearchParams(location.search).get('fps')==='1'){
 const meter=document.createElement('output')
 meter.id='fps-meter'
 meter.textContent='FPS: sampling…'
 document.body.append(meter)
 let start=0,count=0,previous=0,maxGap=0,lastScroll=-Infinity
 window.addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true,capture:true})
 function measure(now){
  if(!start||!previous||now-previous>2000){start=now;count=0;maxGap=0}
  else{count++;maxGap=Math.max(maxGap,now-previous)}
  previous=now
  if(now-start>=1000){
   const fps=Math.round(count*1000/(now-start))
   meter.textContent='FPS: '+fps+' · '+(now-lastScroll<350?'scroll':'idle')+' · longest frame: '+Math.round(maxGap)+' ms'
   start=now;count=0;maxGap=0
  }
  requestAnimationFrame(measure)
 }
 requestAnimationFrame(measure)
}
function compare(){$('pct').textContent=score($('first').value,$('second').value).toFixed(1)+'%'}
$('first').oninput=$('second').oninput=compare;compare()
for(const k of Object.keys(cases))$('version').add(new Option(k,k))
for(const [i,k] of books.entries())$('book').add(new Option(k,i))
function render(msg=''){
 const s=state.inspect()
 const step=s.held.length?3:s.ok?2:s.ready?1:0
 $('stage').textContent=['Repair blocked','1 / 3 · Review the trial','2 / 3 · Test a reservation','3 / 3 · Reservation complete'][step]
 $('hint').textContent=[
  'No safe repair. Select Renamed function to try the full demo.',
  'Compare the candidates. Select Review repair to check the proposed change.',
  'Select a book. Use Reserve to test the current function.',
  'Try the same book again to check duplicate protection. Reset scenario clears the demo.'
 ][step]
 $('version').value=s.scenario
 $('progress').value=Object.values(s.checks).filter(Boolean).length
 $('score').textContent=Object.values(s.checks).filter(Boolean).length+' / 5 passed'
 $('bind').textContent='Current function · '+s.binding
 $('tests').innerHTML=Object.entries(s.checks).map(([k,v])=>'<div class=row>'+k+'<span class='+(v?'ok>✓ Pass':'bad>× Fail')+'</span></div>').join('')
 $('reason').textContent=s.reason
 $('candidates').innerHTML=s.options.map(a=>'<div class=row><code>'+a.name+'</code><span>'+a.similarity.toFixed(1)+'% label match</span><span class='+(a.compatible?'ok>Compatible':'bad>Blocked')+'</span></div>').join('')
 $('proposal').textContent=s.proposal?s.binding+' → '+s.proposal+' · Trial '+Object.values(s.trial).filter(Boolean).length+'/5':s.history.join(', ')
 $('approve').disabled=!s.ready;$('reserve').disabled=!s.ok
 $('records').textContent='Reservations · '+(s.held.join(', ')||'None')
 $('notice').textContent=msg
}
$('version').onchange=$('reset').onclick=()=>{state.select($('version').value);render('The lab reset the demo records.')}
function review(title,detail,fn){$('title').textContent=title;$('detail').textContent=detail;$('cancel').onclick=()=>$('review').close();$('confirmAction').onclick=()=>{$('review').close();render(fn())};$('review').showModal()}
$('approve').onclick=()=>{const s=state.inspect();review('Approve this repair?',s.binding+' → '+s.proposal+' · This change affects only the current demo.',()=>state.apply(s.revision,true)?'Repair complete. All five checks passed.':'Repair blocked.')}
$('reserve').onclick=()=>{const id=Number($('book').value);review('Reserve this book?',books[id],()=>state.reserve(id,true)?'Reservation complete.':'The book already has a reservation or the action failed.')}
$('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state.inspect(),null,2)],{type:'application/json'}));a.download='agentbridge-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
render()
import {installHelp} from './help.js'
installHelp(state)
let settingsRequested=false
$('provider').querySelector('summary').onclick=()=>{settingsRequested=true}
try{
 const {boot}=await import('./runtime/index.js')
 await boot('#agent-app',{
  originUrl:new URL('./',import.meta.url).href,
  sandboxWorkerUrl:new URL('./runtime/sandbox-worker.js',import.meta.url).href
 })
 if(!settingsRequested)$('provider').open=false
 BridgeUI.assistant()
 $('assistant-status').textContent='Runs in your browser.'
}catch(e){
 $('assistant-status').textContent='AI unavailable. Local tests remain available.'
 console.error(e)
}
