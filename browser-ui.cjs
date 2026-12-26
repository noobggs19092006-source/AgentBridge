// Hosted UI checks. No provider key or live model call is necessary.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function main(){
 const browser=await chromium.launch({
  chromiumSandbox:true,
  ...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})
 })
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  page.setDefaultTimeout(12000)
  const url=new URL(process.argv[2]||'http://127.0.0.1:8174/')
  url.searchParams.set('fps','1')
  await page.goto(url.href)
  await page.waitForFunction(()=>/FPS: \d+/.test(document.getElementById('fps-meter')?.textContent||''))
  console.log('Frame callback sample:',await page.textContent('#fps-meter'))
  await page.waitForSelector('#changes button')
  const dir=require('node:path').resolve('releases','review')
  require('node:fs').mkdirSync(dir,{recursive:true})
  async function capture(name){
    // A full-page capture at a nonzero offset clips the fixed background.
    const size=page.viewportSize()
    try{
      await page.setViewportSize({width:1440,height:name==='repaired'?1440:1240})
      await page.evaluate(async()=>{
        await document.fonts.ready
        window.scrollTo({top:0,behavior:'instant'})
        await Promise.all(document.getAnimations().filter(a=>a.timeline===document.timeline&&a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))
      })
      await page.screenshot({path:dir+'/'+name+'.png',style:'#fps-meter { visibility:hidden !important }'})
    }finally{await page.setViewportSize(size)}
  }
  await capture('inspector')
  await page.selectOption("#example",{label:"Two candidates"})
  await page.click("#localCheck")
  assert.match(await page.textContent("#localResult"),/2 compatible candidates/)
  await page.click("#expandChat")
  assert.equal(await page.isVisible(".desk"),false)
  await page.keyboard.press("Escape")
  assert.equal(await page.isVisible(".desk"),true)
  await page.selectOption('#example',{label:'Hotel · payment change'})
  assert.equal(await page.locator('#changes button').count(),0)
  await capture('blocked')
  await page.selectOption('#example',{label:'Restaurant · table request'})
  await page.waitForSelector('#changes button')
  await page.click('a[href="#lab"]')
  await page.waitForSelector('#lab:visible')
  assert.match(await page.textContent('#score'),/1 \/ 5/)
  await page.click('#approve')
  await page.click('#confirmAction')
  assert.match(await page.textContent('#score'),/5 \/ 5/)
  await page.click('#reserve')
  await page.click('#confirmAction')
  assert.match(await page.textContent('#records'),/The Data Atlas/)
  await capture('repaired')
  await page.click('a[href="#studio"]')
  await page.waitForSelector('#studio:visible')
  await page.selectOption('#example',{label:'Renamed control'})
  await page.setViewportSize({width:1280,height:600})
  const timing=await page.evaluate(async()=>{
    const limit=document.documentElement.scrollHeight-innerHeight
    if(limit<=0)throw Error('No vertical scroll range')
    const stamps=[]
    await new Promise(resolve=>{
      function tick(now){
        stamps.push(now)
        const phase=(now-stamps[0])/3000
        window.scrollTo({top:limit*(1-Math.cos(2*Math.PI*phase))/2,behavior:'instant'})
        if(phase<1)requestAnimationFrame(tick)
        else resolve()
      }
      requestAnimationFrame(tick)
    })
    const gaps=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b)
    return {callbacksPerSecond:Math.round(gaps.length*1000/(stamps.at(-1)-stamps[0])),
      p95GapMs:gaps[Math.ceil(.95*gaps.length)-1],worstGapMs:gaps.at(-1),scrollRangePx:limit}
  })
  console.log('Headless scroll sample',timing)
  require('node:fs').writeFileSync(dir+'/scroll.json',JSON.stringify(timing,null,2))
  await page.setViewportSize({width:1440,height:900})
  await page.locator('summary').filter({hasText:'Agent activity'}).click()
  const card=page.locator('.ns-anode').first()
  await card.waitFor()
  async function checkContrast(locator,backgroundSelector){
   const ratio=await locator.evaluate((node,selector)=>{
    function luminance(value){
     const rgb=value.match(/[\d.]+/g).slice(0,3).map(v=>Number(v)/255)
        .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
     return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
    }
    const a=luminance(getComputedStyle(node).color)
    const b=luminance(getComputedStyle(node.closest(selector)).backgroundColor)
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
   },backgroundSelector)
   assert(ratio>=4.5,'Text contrast '+ratio)
  }
  for(const mode of ['dark','light']){
   if(await page.getAttribute('html','data-theme')!==mode)await page.click('#theme')
   await checkContrast(card.locator('.ns-aname'),'.ns-anode')
   await checkContrast(card.locator('.ns-arole'),'.ns-anode')
   await card.click()
   const dialog=page.locator('.ns-modal-card')
   await dialog.waitFor()
   await checkContrast(dialog.locator('h4'),'.ns-modal-card')
   await checkContrast(dialog.locator('.ns-mrole').first(),'.ns-modal-card')
   if(await dialog.locator('pre').count())await checkContrast(dialog.locator('pre').first(),'pre')
   const full=await dialog.evaluate(n=>{
    const r=n.getBoundingClientRect()
    return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
   })
   assert(full,'Agent detail extends outside the viewport')
   await dialog.locator('.ns-modal-close').click()
   assert.equal(await page.locator('.ns-modal').isVisible(),false)
  }
  assert.equal(await page.locator('#assistant').evaluate(n=>getComputedStyle(n).backdropFilter),'none')
  console.log('PASS hosted agent cards, detail contrast, theme and FPS display')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
