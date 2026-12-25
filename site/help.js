export function explain(audit){
 if(!audit)return 'Compare two HTML files first.'
 if(!audit.total)return 'The original file has no controls.'
 if(audit.total===1&&audit.approved===1)return 'You approved this repair. Export the mapping to test it.'
 const details=audit.suggestions.map(s=>{
  const prefix='Control '+s.control+' · '
  if(s.status==='ambiguous')return prefix+(s.compatibleCount>1?s.compatibleCount+' compatible candidates.':'Conflicting matches.')+' Review manually.'
  if(s.status==='proposed'&&audit.approved)return prefix+'One compatible candidate. Check the approval status in the inspector.'
  if(s.status==='proposed')return prefix+'One compatible candidate. The declared contract matches. Check the action before approval.'
  if(s.status==='suggestion')return prefix+'Label match only. Verify the contract.'
  return prefix+s.issues.join(', ')+'. Permission: '+s.originalPermission+' → '+s.targetPermission+'. Check the source.'
 })
 if(audit.limited)details.unshift(audit.limited+" large groups require a smaller section. No automatic match.")
 if(audit.reasons.removed)details.unshift(audit.reasons.removed+' missing targets. Restore the control.')
 return details.join('\n')||'No repair proposal. Check the inspector for unchanged or inactive controls.'
}
export function installHelp(state){
 const el=id=>document.getElementById(id)
 const root=el('agent-app'),panel=el('studio'),result=el('localResult'),timer=el('elapsed')
 let interval,start
 function local(){
  const lab=panel.hidden
  result.hidden=false
  el('localCheck').setAttribute?.('aria-expanded','true')
  result.textContent='Local check · '+(lab?'Library simulation\n'+state.inspect().reason:'Inspector\n'+explain(panel.audit))
 }
 el('localCheck').onclick=()=>{if(result.hidden)local();else {result.hidden=true;el('localCheck').setAttribute?.('aria-expanded','false')}}
 new MutationObserver(()=>{if(!result.hidden)local()}).observe(panel,{attributes:true,attributeFilter:['hidden']})
 const refresh=new MutationObserver(()=>{if(!result.hidden)local()})
 for(const id of ['summary','score'])refresh.observe(el(id),{childList:true})
 const expand=el('expandChat')
 function resize(on){
  el('assistant').classList.toggle('expanded',on)
  document.querySelector('.desk').hidden=on
  expand.title=on?'Restore dashboard':'Expand chat'
  expand.setAttribute('aria-label',expand.title)
  expand.setAttribute('aria-pressed',String(on))
  if(location.hash!=='#assistant'||on)window.scrollTo(0,0)
 }
 expand.onclick=()=>resize(expand.getAttribute('aria-pressed')!=='true')
 window.addEventListener('hashchange',()=>resize(false))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expand.getAttribute('aria-pressed')==='true'&&!root.querySelector('.ns-modal:not([hidden])'))resize(false)})
 root.addEventListener('ab-start',()=>{
  clearInterval(interval)
  el('assistant').setAttribute?.('data-busy','true')
  local()
  start=Date.now()
  timer.textContent='0 s'
  interval=setInterval(()=>{timer.textContent=Math.floor((Date.now()-start)/1000)+' s'},1000)
  el('assistant-status').textContent='Local check ready. The AI request is in progress.'
 })
 root.addEventListener('ab-success',()=>{
  clearInterval(interval)
  el('assistant').setAttribute?.('data-busy','false')
  timer.textContent=((Date.now()-start)/1000).toFixed(1)+' s'
  const model=root.querySelector?.('.ns-llmbadge.real')
  el('assistant-status').textContent=model?.textContent||'Response received.'
 })
 root.addEventListener('ab-error',()=>{
  clearInterval(interval)
  el('assistant').setAttribute?.('data-busy','false')
  timer.textContent=Math.round((Date.now()-start)/1000)+' s'
  el('assistant-status').textContent='No AI response. Use the local check or retry.'
  local()
 })
}
