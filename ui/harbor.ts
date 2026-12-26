import {animate} from 'motion/mini'

export function sky(host:HTMLElement){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElement('div')
 layer.className='harbor'
 host.append(layer)
 if(!Element.prototype.animate)return
 const trips=Array.from({length:4},(_,i)=>{
  const beacon=document.createElement('i')
  layer.append(beacon)
  const from=i%2?'101vw':'35vw'
  const to=i%2?'35vw':'101vw'
  return animate(beacon,{transform:['translateX('+from+')','translateX('+to+')']},
    {duration:11+i,delay:-i*3,repeat:Infinity,ease:'linear'})
 })
 const mist=document.createElement('span')
 layer.append(mist)
 trips.push(animate(mist,{opacity:[.22,.8],transform:['translateX(-15%)','translateX(16%)']},
  {duration:7,ease:'easeInOut',repeat:Infinity,repeatType:'reverse'}))
 let visible=true
 const sync=()=>{
  for(const effect of trips){
   if(!visible||document.hidden||reduce.matches)effect.pause()
   else effect.play()
  }
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host)
 reduce.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 sync()
 const bar=document.createElement('div')
 bar.className='progress-line'
 bar.setAttribute('aria-hidden','true')
 document.querySelector('header')?.append(bar)
 if(!CSS.supports('animation-timeline:scroll()')){
  const update=()=>{
   const total=document.documentElement.scrollHeight-innerHeight
   bar.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(total,1)))+')'
  }
  new ResizeObserver(update).observe(document.body)
  addEventListener('scroll',update,{passive:true})
  update()
 }
}

document.addEventListener('DOMContentLoaded',()=>{
 if(!Element.prototype.animate)return
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const show=(el:Element)=>{
  if(!reduce.matches)animate(el,{opacity:[.65,1],transform:['translateY(10px)','none']},{duration:.28,ease:'easeOut'})
 }
 const reveal=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting){
   reveal.unobserve(item.target)
   show(item.target)
  }
 })
 document.querySelectorAll('.intro>div,main>section,main>form,#auditMetrics,#studio>details').forEach(el=>reveal.observe(el))
 document.addEventListener('toggle',e=>{
  const target=e.target
  if(target instanceof HTMLDetailsElement&&target.open&&target.matches('.preview,.choices')&&target.lastElementChild)show(target.lastElementChild)
 },true)
 document.addEventListener('change',e=>{
  if((e.target as Element)?.id==='example'){
   const first=document.querySelector('.trace')
   if(first)show(first)
  }
 })
})
