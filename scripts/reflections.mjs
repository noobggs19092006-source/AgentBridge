// Bake two water surfaces. The browser only needs to crossfade the results.
import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
try{
 const page=await browser.newPage()
 const source=await readFile('site/harbor.svg','base64')
 const frames=await page.evaluate(async src=>{
  const image=new Image()
  image.src='data:image/svg+xml;base64,'+src
  await image.decode()
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  canvas.width=3200
  canvas.height=680
  ctx.drawImage(image,0,0,3200,680)
  const scene=ctx.getImageData(0,0,3200,680).data
  const W=2160,H=156
  canvas.width=W
  canvas.height=H
  const water=ctx.createImageData(W,H)
  const {sin,cos,hypot,min,max,pow}=Math
  // Camera at (800,18,0). The water plane ends at the vertical scenery at z=1000.
  function frame(time){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const pixel=4*(y*W+x)
    let r=0,g=0,b=0
    for(let i=0;i<4;i++){
     const dx=(x+(i%2)*.5)/2-280,dy=18+(y+(i>>1)*.5)/2
     const t=18/dy,X=dx*t,Z=1000*t
     // Wave slopes define the surface normal. Reflect the incident camera ray.
     const nx=.008*cos(X*.34+Z*.29+time)+.005*sin(X*.76-Z*.51)+.006*cos(Z*.21)
     const nz=.023*sin(Z*.34+time+sin(.042*X))+.024*cos(Z*.76-X*.07-time)+.009*sin(1.4*Z+.1*X)
     const dot=(dx*nx-dy+1000*nz)/(1+nx*nx+nz*nz)
     const u=(1000-Z)/(1000-2*dot*nz)
     const sx=800+X+u*(dx-2*dot*nx),sy=244+u*(dy+2*dot)
     const idx=4*(min(522,max(0,Math.floor(sy*2)))*3200+min(3199,max(0,Math.floor(sx*2))))
     const fresnel=.025+.975*pow(1-min(1,Math.abs(dot)/hypot(dx,dy,1000)),5)
     const glint=pow(max(0,1-hypot((sx-1245)/32,(sy-96)/40)),2)*180
     const light=fresnel*(.55+.25*cos(.25*Z+time))
     r+=scene[idx]*light+glint+3
     g+=scene[idx+1]*light+glint+15
     b+=scene[idx+2]*light+glint+31
    }
    water.data.set([r/4,g/4,b/4,255],pixel)
   }
   ctx.putImageData(water,0,0)
   return canvas.toDataURL('image/webp',.86)
  }
  return [frame(0),frame(1.35)]
 },source)
 await writeFile('site/waves.css',frames.map((url,i)=>'.water'+(i?' b':'')+'{background-image:url('+url+')}').join('\n')+'\n')
}finally{await browser.close()}
