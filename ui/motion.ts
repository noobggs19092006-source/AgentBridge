import {animate} from 'motion/mini'

function start(){
 if(!Element.prototype.animate)return
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const sky=document.getElementById('fjord')
 const meter=document.createElement('div')
 meter.className='read-progress'
 meter.setAttribute('aria-hidden','true')
 document.querySelector('header')?.append(meter)
 const layers=['west','east'].map(side=>{
  const layer=document.createElement('div')
  layer.className='tide '+side
  sky?.append(layer)
  return layer
 })
 const drift=sky?layers.map((el,i)=>animate(el,{
  transform:['translate3d(0,0,0)',i?'translate3d(-12%,32%,0)':'translate3d(20%,-44%,0)']
 },{duration:6+i*2,ease:'easeInOut',repeat:Infinity,repeatType:'reverse'})):[]
 function sync(){
  for(const effect of drift){
   if(reduce.matches||document.hidden)effect.pause()
   else effect.play()
  }
 }
 sync()
 reduce.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 if(sky&&!CSS.supports('animation-timeline:scroll()')){
  const update=()=>{
   const root=document.documentElement
   meter.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,root.scrollHeight-root.clientHeight)))+')'
  }
  new ResizeObserver(update).observe(document.body)
  addEventListener('scroll',update,{passive:true})
  update()
 }
 function enter(el:Element){
  if(!reduce.matches)animate(el,el.matches('.pair, #auditMetrics, main > form')?{opacity:[.74,1],transform:['translateY(8px)','translateY(0)']}:{opacity:[.74,1]},{duration:.22,ease:'easeOut'})
 }
 document.addEventListener('toggle',event=>{
  const el=event.target
  if(el instanceof HTMLDetailsElement&&el.open&&el.lastElementChild!==el.firstElementChild&&el.lastElementChild)enter(el.lastElementChild)
 },true)
 addEventListener('hashchange',()=>{
  const view=document.querySelector('main:not([hidden])')
  if(view)enter(view)
 })
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   observer.unobserve(entry.target)
   enter(entry.target)
  }
 })
 document.querySelectorAll('main > section,main > form,#assistant,#auditMetrics,#studio > details').forEach(el=>observer.observe(el))
}
document.addEventListener('DOMContentLoaded',start,{once:true})
