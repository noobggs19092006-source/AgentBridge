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
  const sky=c.createImageData(3200,680)
  for(let i=0;i<3200*680;i++){
   const x=(i%3200)/2,y=floor(i/3200)/2
   const d=hypot(x-1245,y-81),alt=min(1,y/235)**1.6
   const halo=exp(-d/76),dust=rand()*2
   const n=cloud(x/145,y/37+noise(x/120,6)*.78)
   const vapor=max(0,n-.41)*1.8
   const lum=halo*(.7+vapor)+alt*.34+exp(-d/26)*.8
   let r=3+lum*49+alt*8,g=9+lum*106+alt*15,b=24+lum*155+alt*23
   if(d<25){
    const rock=cloud(x/8,y/8)*.55+noise(x/2,y/2)*.2
    const m=275-112*max(0,rock-.32)-22*(d/25)**5
    r=m-23;g=m-4;b=m+9
   }
   const trans=exp(-vapor*(d<25?.85:1.9))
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
  for(let l=0;l<3;l++)for(let x=0;x<1600;x+=.5){
   const y=192+24*l-58*cloud(x/118,16*l+3)-20*sin(x/87+l)
   rect(x,y,.5,269-y,['#20436a','#102f50','#081c36'][l])
  }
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
  // Suspension cables, secondary cables, hangers and marker lights.
  for(const [x0,x1,y0,y1,bow] of [[460,1000,202,28,71],[1000,1390,28,70,120],[1390,1640,70,175,44]]){
   const cable=x=>{const t=(x-x0)/(x1-x0);return mix(y0,y1,t)+4*bow*t*(1-t)}
   for(let x=x0;x<x1;x+=10){
    const y=cable(x),u=min(x1,x+10),v=cable(u)
    line(x,y,x,199,'#071933cc',1.1)
    line(x,y+6,u,v+6,'#57b5e1aa',.75)
    line(x,y,u,v,'#020d21',3)
    line(x,y-1,u,v-1,'#79d7ff',1)
    glow(x,y,5,6,'#45baffab');rect(x-1,y-1,2,2,'#cffaff')
   }
  }
  for(const [x,y,w] of [[1000,28,16],[1390,70,11]]){
   rect(x-w-10,245,w*2+20,18,'#061025')
   for(const top of [y+9,y+39,177,220]){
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
  const shade=c.createLinearGradient(0,0,1000,0)
  shade.addColorStop(0,'#071225');shade.addColorStop(.39,'#071225f2');shade.addColorStop(.75,'#07122555');shade.addColorStop(1,'#07122500')
  rect(0,0,1600,340,shade)
  const scene=c.getImageData(0,0,3200,524).data
  const backdrop=canvas.toDataURL('image/webp',.94)
  // Each frame samples the same mirror plane with a different wave normal.
  const W=768,H=48,N=20
  canvas.width=W;canvas.height=H*N
  const frame=c.createImageData(W,H)
  for(let f=0;f<N;f++){
   const phase=f*PI*2/N
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*1080/W+520,z=y/H
    const X=(u-800)/(1+3*z),Z=1000/(1+3*z)
    const angle=Z*.21+X*.025+phase
    const dx=cos(angle)*.0028+.006*sin(X*.41+Z*.63+phase)
    const dz=sin(angle)*.009+.009*cos(Z*.54+phase*2+X*.085)+.004*sin(X*.59+Z*.43-phase)
    const normal=1+dx*dx+dz*dz
    const dot=((u-800)*dx-18*(1+3*z)+1000*dz)/normal
    const distance=(1000-Z)/(1000-2*dot*dz)
    const sx=800+X+distance*(u-800-2*dot*dx)
    const sy=244+distance*(18*(1+3*z)+2*dot)
    const id=4*(min(3199,max(0,floor(sx*2)))+3200*min(523,max(0,floor(sy*2))))
    const fresnel=.02+.98*(1-min(1,abs(dot)/1000))**5
    const sparkle=exp(-(((sx-1245)/24)**2))*max(0,-dz*45)
    const spread=abs(cos((sx-564)*PI/44))
    const shine=(.15+.85*max(0,sin(angle)*.62+.38))*spread**17*min(1,z*9)
      +exp(-(((sy-183)/12)**2))*spread**10
    const marker=exp(-(((sx-1000)/25)**2))+exp(-(((sx-1390)/16)**2))
    const shadow=1-.6*exp(-(((sx-1000)/25)**2))-.5*exp(-(((sx-1390)/18)**2))
    const surface=fresnel*(.92-z*.38)*shadow
    // Approximate shallow subsurface light with wavelength-dependent attenuation.
    const diffuse=(1-fresnel)*(.6+dz*20)*shadow
    const k=4*(y*W+x)
    for(let ch=0;ch<3;ch++){
     frame.data[k+ch]=scene[id+ch]*surface+diffuse*[4,52,83][ch]+shine*[187,104,36][ch]+marker*[6,73,142][ch]*max(0,dz*47)+sparkle*[102,183,215][ch]
    }
    frame.data[k+3]=255
   }
   c.putImageData(frame,0,f*H)
  }
  const waves=canvas.toDataURL('image/webp',.72)
  return '.harbor{background-image:url('+backdrop+')}\n.water b{background-image:url('+waves+');height:'+N*100+'%;animation:surface 2s steps('+N+') infinite}\n'
 })
 await writeFile('site/waves.css',css)
}finally{await browser.close()}
