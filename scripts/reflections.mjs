// Offline rendering pass. Run CHROME_BIN=/path/to/chrome node scripts/reflections.mjs
// All distances in the panoramic projection use a 1600 x 340 reference frame.
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
try{
 const page=await browser.newPage()
 const css=await page.evaluate(()=>{
  const {min,max,exp,sin,cos,hypot,floor,abs,sqrt,PI}=Math
  let seed=8467
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const noiseTable=Float32Array.from({length:65536},rand)
  const mix=(a,b,t)=>a+(b-a)*t
  const smooth=t=>t*t*(3-2*t)
  function noise(x,y){
   const a=floor(x),b=floor(y),u=smooth(x-a),v=smooth(y-b)
   const i=(a+b*256)&65535
   return mix(mix(noiseTable[i],noiseTable[i+1&65535],u),
    mix(noiseTable[i+256&65535],noiseTable[i+257&65535],u),v)
  }
  function cloud(x,y){
   let n=0
   for(let a=.51;a>.01;a*=.51){
    n+=a*noise(x,y)
    const nx=1.92*x+.72*y
    y=1.92*y-.72*x;x=nx
   }
   return n
  }
  const canvas=document.createElement('canvas')
  canvas.width=3200;canvas.height=680
  const c=canvas.getContext('2d',{willReadFrequently:true})
  // Store independent transparent planes and compose a copy for the mirror pass.
  const planes=[]
  function capture(name){
   const layer=document.createElement('canvas')
   layer.width=canvas.width;layer.height=canvas.height
   layer.getContext('2d').drawImage(canvas,0,0)
   planes.push([name,layer])
   c.clearRect(0,0,3200,680)
  }
  const sky=c.createImageData(3200,680)
  for(let i=0;i<3200*680;i++){
   const x=(i%3200)/2,y=floor(i/3200)/2
   const d=hypot(x-1245,y-81),alt=min(1,y/235)**1.6
   const halo=exp(-d/76),dust=rand()*2
   const n=cloud(x/145,y/37+noise(x/120,6)*.78)
   const vapor=max(0,n-.41)*1.8
   const lum=halo*(.7+vapor)+alt*.34+exp(-d/26)*.8
   let r=3+lum*49+alt*8,g=9+lum*106+alt*15,b=24+lum*155+alt*23
   const trans=exp(-vapor*1.9)
   const light=12+alt*21+halo*94
   sky.data.set([mix(light*.45,r,trans)+dust,mix(light*.85,g,trans)+dust,mix(light*1.32+10,b,trans)+dust,255],i*4)
  }
  c.putImageData(sky,0,0);c.scale(2,2)
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(x,y,X,Y,col,width=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  function glow(x,y,w,h,color){
   c.save();c.translate(x,y);c.scale(w,h)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.globalCompositeOperation='lighter';rect(-1,-1,2,2,g);c.restore()
  }
  for(let i=0;i<480;i++){
   const x=rand()*1600,y=rand()*163
   if(hypot(x-1245,y-81)<26)continue
   const size=.25+rand()**6*1.25
   rect(x,y,size,size,'#d8faff88')
   if(size>1)glow(x,y,4,4,'#66c7ff59')
  }
  capture('skyline')
  // Separate circular texture. Maria form irregular basins with brighter highlands.
  const lunar=document.createElement('canvas')
  lunar.width=lunar.height=256
  const lc=lunar.getContext('2d'),rock=lc.createImageData(256,256)
  const basins=[[-.31,-.48,.26],[-.65,-.22,.29],[-.43,.08,.18],
   [-.55,.31,.12],[.28,-.35,.16],[.45,-.11,.19],[.73,-.22,.098],[.65,.14,.12],[.39,.24,.095]]
  for(let j=0;j<256*256;j++){
   const u=(j%256-127.5)/128,v=(floor(j/256)-127.5)/128,r=hypot(u,v)
   if(r>1)continue
   const grain=cloud(u*9,v*9)
   let dark=0
   for(const [x,y,radius] of basins)dark=max(dark,min(1,(radius-hypot(u-x,v-y)+.17*(grain-.5))*25))
   const light=241+grain*20-dark*45-19*r**7
   rock.data.set([light-8,light,light+6,255],4*j)
  }
  lc.putImageData(rock,0,0)
  // Ridge profiles with successively less aerial haze, and lit rock faces.
  for(let l=0;l<3;l++){
   const heights=[]
   for(let k=0;k<3200;k++){
    const x=k/2
    const ridge=abs(2*noise(x/113+3,9+l*14)-1)
    const peaks=46*cos(x/71+l*3)+18*sin(x/29)
    heights.push(160+l*36+peaks*.53-23*ridge+(cloud(x/22,l*4)-.5)*28)
   }
   for(let k=0;k<3200;k++){
    const h=heights[k],x=k/2
    rect(x,h,.5,268-h,['#254264','#152f50','#091e37'][l])
    const slope=(heights[min(3199,k+10)]-h)*(x<1245?1:-1)
    const face=max(0,min(1,.13+slope*.09))
    const length=5+cloud(x/11,l*27)*36
    const g=c.createLinearGradient(x,h,x,h+length)
    g.addColorStop(0,'rgba(153,202,232,'+face*(.61-.18*l)+')')
    g.addColorStop(1,'rgba(90,151,200,0)')
    rect(x,h,.5,length,g)
   }
  }
  capture('ridges')
  for(let x=460;x<1600;){
   const h=(10+rand()**2*86)*(.4+.6*abs(cos(x/117))),w=5+rand()*17
   rect(x,262-h,w,h,'#07182e')
   rect(x,262-h,2,h,'#173454')
   for(let j=0;j<h-6;j+=4)for(let k=2;k<w-2;k+=3){
    if(rand()>.42)continue
    rect(x+k,265-h+j,1.6,1.2,rand()>.4?'#8aceff9c':'#ffd29bc9')
   }
   if(h>50){line(x+w/2,262-h,x+w/2,252-h,'#08233b');glow(x+w/2,252-h,3,3,'#ff4439')}
   x+=w+1
  }
  // Integrate fog density from back to front along the view ray.
  const fog=c.getImageData(0,0,3200,524)
  for(let y=220;y<524;y++)for(let x=820;x<3200;x++){
   let transmission=1,scatter=0
   for(let j=0;j<10;j++){
    const depth=j/10
    const q=noise(x/200+depth*2,y/45+depth*3)
    const density=max(0,q-.2)*.21*exp(-(((y-450+depth*62)/78)**2))
    const next=exp(-density)
    scatter+=transmission*(1-next)*(.47+.53*noise(x/78,j))
    transmission*=next
   }
   const k=4*(y*3200+x)
   for(let channel=0;channel<3;channel++)fog.data[k+channel]=fog.data[k+channel]*transmission+scatter*[78,164,238][channel]
  }
  c.putImageData(fog,0,0)
  for(let x=550;x<1600;x+=3+rand()*9){
   const y=254+rand()*7
   const warm=rand()>.42
   glow(x,y,9,5,warm?'#fe81286b':'#31bfff77')
   rect(x,y,2,1.5,warm?'#ffdc95':'#caffff')
  }
  capture('quay')
  // Suspension cables, secondary cables, hangers and marker lights.
  for(const [x0,x1,y0,y1,bow] of [[545,984,193,34,36],[1016,1379,34,62,100],[1401,1640,62,190,24]]){
   const cable=x=>{const t=(x-x0)/(x1-x0);return mix(y0,y1,t)+4*bow*t*(1-t)}
   for(let x=x0;x<x1;x+=10){
    const y=cable(x),u=min(x1,x+10),v=cable(u)
    line(x,y,x,194,'#071933dc',1.25)
    line(x,y+5,u,v+5,'#45729e',1)
    line(x+1,y+5,x+1,194,'#76abcc77',.5)
    line(x,y,u,v,'#020d21',3)
    line(x,y-1,u,v-1,'#79d7ff',1)
    glow(x,y,5,5,'#45baff88');rect(x-.8,y-.8,1.6,1.6,'#cffaff')
   }
  }
  capture('suspension')
  for(const [x,y,w] of [[1000,28,16],[1390,56,11]]){
   for(let a=y+12;a<160;a+=21){
    line(x-w,a,x+w,a+20,'#37658b',1.7)
    line(x+w,a,x-w,a+20,'#37658b',1.7)
   }
   rect(x-w-10,245,w*2+20,18,'#061025')
   for(const top of [y+5,y+49,178,220]){
    rect(x-w,top,w*2,7,'#08122a')
    line(x-w,top,x+w,top,'#83cfff')
    line(x-w,top,x+w,top+6,'#315979')
    line(x+w,top,x-w,top+6,'#315979')
   }
   for(const a of [x-w,x+w]){
    const steel=c.createLinearGradient(a-6,0,a+6,0)
    for(const [t,col] of [[0,'#4eaad1'],[.11,'#1c4973'],[.39,'#0b2542'],[.4,'#061225'],[.86,'#122345'],[1,'#6eeaff']])steel.addColorStop(t,col)
    rect(a-6,y,12,250-y,steel)
    for(let h=y+7;h<245;h+=12)rect(a-6,h,12,.75,'#041227')
    glow(a,y,12,12,'#ff4127b8');rect(a-1.5,y-1.5,3,3,'#ffb094')
    glow(a,184,13,70,'#139fff88')
   }
   glow(x,236,32,17,'#00193477')
  }
  capture('pylons')
  // The wet deck mirrors the lamps across the lane. Roughness spreads each highlight.
  rect(420,194,1180,23,'#040f21')
  rect(420,195,1180,9,'#192d46')
  for(let x=420;x<1600;x+=10){
   line(x,207,x+5,215,'#265179',1.3);line(x+5,215,x+10,207,'#265179',1.3)
  }
  for(let x=560;x<1590;x+=44){
   line(x,198,x,181,'#0e1826',1.5);line(x,181,x+4,181,'#061322')
   glow(x+4,181,16,17,'#ff872a9c');glow(x+4,181,5,6,'#ffd187')
   rect(x+2,180,4,2,'#fff9cf')
   glow(x+4,200,20,4,'#ffac45a0')
   // A downward beam intersects the mist above the road.
   for(let h=1;h<17;h++){
    const radius=h*.55
    const beam=c.createLinearGradient(x+4-radius,0,x+4+radius,0)
    beam.addColorStop(0,'transparent');beam.addColorStop(.5,'#ffdb9f2b');beam.addColorStop(1,'transparent')
    rect(x+4-radius,181+h,2*radius,1,beam)
   }
   for(let n=0;n<25;n++)rect(x+rand()*9,195+rand()*8,rand()*3,.45,'#ffda9766')
   glow(x+4,214,20,20,'#1078f966')
  }
  rect(420,205,1180,1.4,'#79d9ff')
  rect(420,216,1180,1,'#2063a4')
  capture('deck-layer')
  const shade=c.createLinearGradient(0,0,1000,0)
  shade.addColorStop(0,'#071225');shade.addColorStop(.39,'#071225f2');shade.addColorStop(.75,'#07122555');shade.addColorStop(1,'#07122500')
  rect(0,0,1600,340,shade)
  capture('bank-shade')
  // Composite fixed geometry once, without a stack of full-screen GPU textures.
  for(const [name,plane] of planes){
   if(name==='bank-shade')continue
   c.drawImage(plane,0,0,1600,340)
  }
  const scene=c.getImageData(0,0,3200,524).data
  const css='.skyline{background-image:url('+canvas.toDataURL('image/webp',.93)+')}'
  // The bridge deck sits 62 units above the waterline, so its mirror lies 62 below.
  // Small variations in slope displace the reflection without breaking vertical edges.
  const W=1536,H=112
  canvas.width=W;canvas.height=H
  const frame=c.createImageData(W,H)
  function surface(phase){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=520+1080*x/W,v=y*78/H,z=y/H
    const wave=sin(v*1.21+u*.032+phase)+.54*cos(v*2.62-u*.058-phase*.84)
    const fine=noise(u/13,v*1.8+phase)-.5
    const sx=u+(.25+z*.9)*(wave+fine)
    const sy=262-v+(wave*.6+fine*3.8)*(.28+z)
    const id=4*(min(3199,floor(sx*2))+3200*min(523,max(0,floor(sy*2))))
    const spec=exp(-(((u-1245)/(7+z*30))**2))*max(0,.4+wave*.22+fine)*(.4+z*.6)
    const shine=abs(cos((sx-564)*PI/44))**32*(.22+fine*.27)*min(1,z*2)
    for(let ch=0;ch<3;ch++){
     frame.data[4*(y*W+x)+ch]=scene[id+ch]*(.84-z*.22+fine*.09)+[2,7,14][ch]
       +spec*[84,123,155][ch]+shine*[180,92,29][ch]
    }
    frame.data[4*(y*W+x)+3]=255
   }
   c.putImageData(frame,0,0)
   return canvas.toDataURL('image/webp',.78)
  }
  return css+'\n.lunar{background-image:url('+lunar.toDataURL('image/webp',.91)+')}\n.water{background-image:url('+surface(0)+')}\n.water b{background-image:url('+surface(2.2)+')}\n.water s{background-image:url('+surface(4.4)+')}\n'
 })
 await writeFile('site/waves.css',css)
}finally{await browser.close()}
