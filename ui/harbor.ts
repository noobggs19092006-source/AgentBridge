import {animate} from 'motion/mini'

export function sky(host:HTMLElement){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElement('div')
 layer.className='harbor'
 host.append(layer)
 function part(name:string){
  const el=document.createElement('div')
  el.className=name
  layer.append(el)
  return el
 }
 part('skyline')
 part('lunar')
 part('markers')
 const water=document.createElement('div')
 water.className='water'
 const ripples=document.createElement('b')
 water.append(ripples,document.createElement('s'))
 layer.append(water)
 if(!Element.prototype.animate){layer.classList.add("still");return}
 const road=document.createElement('div')
 road.className='road'
 layer.append(road)
 // Integrate a periodic speed profile. Cars in one lane follow at fixed time gaps.
 const trips=Array.from({length:9},(_,i)=>{
  const west=i>=5
  const car=document.createElement('i')
  car.className=(west?'westbound ':'')+['wagon','sedan','coupe','van'][i%4]
  for(const part of ['bodywork','windows','wheels','beam','tail','mirror']){
   const el=document.createElement('div')
   el.className=part
   car.append(el)
  }
  road.append(car)
  const period=west?15:13
  const offset=[0,2,5.4,7,10.8,1,4.5,9,11][i]
  car.style.setProperty('--period',period+'s')
  car.style.setProperty('--offset',-offset+'s')
  const path=Array.from({length:49},(_,step)=>{
   const t=step/48
   const distance=t-.024*Math.sin(2*Math.PI*t)
   // The car spans 1.85% of the road. Move fully past both edges before repeat.
   return 'translateX('+((west?1-distance:distance)*5650-120)+'%) scaleX('+(west?-1:1)+')'
  })
  // Cool glint on the roof as it passes under the moon.
  const glint=document.createElement('div')
  glint.className='glint'
  car.append(glint)
  return animate(car,{transform:path},{duration:period,delay:-offset,repeat:Infinity,ease:'linear'})
 })
 trips.push(animate(ripples,{opacity:[.02,.91]},{duration:2.1,ease:'easeInOut',repeat:Infinity,repeatType:'reverse'}))
 const mist=document.createElement('span')
 layer.append(mist)
 trips.push(animate(mist,{opacity:[.22,.8],transform:['translateX(-15%)','translateX(16%)']},
  {duration:7,ease:'easeInOut',repeat:Infinity,repeatType:'reverse'}))
 let visible=true,paused=false
 const toggle=document.getElementById('sceneSwitch') as HTMLButtonElement
 toggle.onclick=()=>{paused=!paused;sync()}
 const sync=()=>{
  layer.classList.toggle('still',paused||!visible||document.hidden||reduce.matches)
  toggle.hidden=reduce.matches
  toggle.title=paused?'Play scene':'Pause scene'
  toggle.setAttribute('aria-label',toggle.title)
  toggle.classList.toggle('paused',paused)
  for(const effect of trips){
   if(paused||!visible||document.hidden||reduce.matches)effect.pause()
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
