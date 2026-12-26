// Run against local review assets only. The test never supplies a provider key.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const base=path.resolve('site')
const types={svg:'image/svg+xml',mjs:'text/javascript',html:'text/html',js:'text/javascript',css:'text/css',wasm:'application/wasm',json:'application/json'}
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const file=path.resolve(base,name)
 if(!file.startsWith(base+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(error,data)=>{
  res.writeHead(error?404:200,{'content-type':types[path.extname(file).slice(1)]||'text/plain'})
  res.end(data)
 })
})
async function run(){
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.CHROME_BIN||undefined})
 const url='http://127.0.0.1:'+server.address().port
 const errors=[],external=[],violations=new Set()
 try{
  const context=await browser.newContext({reducedMotion:'reduce'})
  const page=await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  await context.route('**/*',route=>{
   const dest=new URL(route.request().url())
   if(dest.origin===url)return route.continue()
   external.push(dest.origin)
   return route.abort()
  })
  async function layout(name){
   const width=page.viewportSize().width
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   assert(overflow<=1,name+' overflow '+overflow+' at '+width)
   if(process.env.CAPTURE){
    const dir=path.resolve('releases','review')
    fs.mkdirSync(dir,{recursive:true})
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:path.join(dir,name+'-'+width+'.png'),fullPage:true})
   }
  }
  async function audit(name){
   await layout(name)
   const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
   for(const issue of scan.violations){
    for(const n of issue.nodes)violations.add(name+' '+issue.id+' '+n.target.join(' ')+' '+n.failureSummary.slice(0,180))
   }
  }
  await page.goto(url)
  await page.waitForSelector('.welcome button')
  await page.evaluate(()=>document.fonts.ready)
  const water=page.locator('.water b')
  assert.equal(await water.evaluate(n=>getComputedStyle(n).animationName),'none')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForSelector('#sceneSwitch:visible')
  await page.waitForFunction(()=>document.querySelector('.water b').getAnimations().some(a=>a.currentTime>150))
  await page.click('#sceneSwitch')
  await page.waitForFunction(()=>document.querySelector('.water b').getAnimations().every(a=>a.playState==='paused'))
  await page.click('#sceneSwitch')
  await page.waitForFunction(()=>document.querySelector('.water b').getAnimations().some(a=>a.playState==='running'))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('#sceneSwitch',{state:'hidden'})
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:width===390?844:940})
   for(const theme of ['dark','light']){
    if(await page.getAttribute('html','data-theme')!==theme)await page.click('#theme')
    await page.selectOption('#example','Renamed control')
    await audit('inspector-'+theme)
    await page.click('.preview summary')
    await page.waitForSelector('.preview iframe')
    assert.equal(await page.locator('.preview iframe').count(),2)
    assert.equal(await page.getAttribute('.preview iframe:first-of-type >> nth=0','sandbox'),'')
    await page.frameLocator('.preview iframe').first().getByText('Reserve book').waitFor()
    await layout('preview-'+theme)
    await page.click('.preview summary')
    await page.click('#changes .primary')
    await audit('approval-'+theme)
    await page.keyboard.press('Escape')
    await page.waitForSelector('.approval',{state:'detached'})
    assert(await page.locator('#changes .primary').evaluate(n=>n===document.activeElement))
    assert(await page.isHidden('#patch'))
    await page.selectOption('#example','Look-alike trap')
    await layout('trap-'+theme)
    const items=await page.locator('.candidate').allTextContents()
    assert.match(items[0],/Reverse book83.3% similarBlocked/)
    assert.match(items[1],/Reserve title61.5% similarEligible for review/)
    await page.click('#changes .primary')
    assert.match(await page.innerText('.approval'),/Reserve title/)
    await page.click('.approval [value=approve]')
    await page.waitForSelector('#patch')
    assert(await page.locator('#patch').evaluate(n=>n===document.activeElement))
    await layout('approved-'+theme)
    await page.click('#undo')
    await page.selectOption('#example','Hotel · payment change')
    assert.equal(await page.locator('#changes button').count(),0)
    await page.click('#localCheck')
    assert.match(await page.innerText('#localResult'),/irreversible/)
    await audit('blocked-'+theme)
    await page.selectOption('#example','Two candidates')
    await page.waitForFunction(()=>document.querySelector('#localResult').innerText.includes('2 compatible'))
    await page.click('#localCheck')
    await page.click('#provider > summary')
    await page.click('#provider .ns-settings-advanced summary')
    await audit('settings-'+theme)
    await page.click('#provider > summary')
    await page.click('a[href="#lab"]')
    await page.waitForSelector('#lab:visible')
    await audit('lab-'+theme)
    await page.click('a[href="#studio"]')
    await page.waitForSelector('#studio:visible')
   }
  }
  for(const width of [320,360,400,600,768,980,992,1024,1080,1280,1920]){
   await page.setViewportSize({width,height:850})
   await page.selectOption('#example','Renamed control')
   await layout('responsive')
   const moon=await page.locator('.lunar').boundingBox()
   assert(moon && moon.width>0 && Math.abs(moon.width-moon.height)<1,'Round moon at '+width)
   const drift=await page.evaluate(()=>{
    const center=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
    const a=center('.left strong'),b=center('.right strong')
    return Math.hypot(...center('.link svg').map((v,i)=>v-(a[i]+b[i])/2))
   })
   assert(drift<3,'Bridge offset '+drift+' at '+width)
  }
  await page.click('#quickDemo')
  await page.waitForSelector('.choices h3')
  assert.equal(await page.inputValue('#example'),'Look-alike trap')
  assert(await page.locator('.choices h3').evaluate(n=>n===document.activeElement))
  await page.getByRole('button',{name:'Why does the closer label fail?'}).click()
  assert.match(await page.inputValue('#ns-input'),/closer label/)
  assert.equal(await page.locator('.ns-msg.user').count(),0)
  await page.fill('#ns-input','')
  await page.selectOption('#example','Renamed control')
  await page.click('.tour summary')
  await page.click('#tryDemo')
  assert.equal(await page.inputValue('#example'),'Look-alike trap')
  await page.locator('.welcome button').first().click()
  assert.match(await page.inputValue('#ns-input'),/What changed/)
  assert.equal(await page.locator('.ns-msg.user').count(),0)
  await page.click('#ns-send')
  await page.waitForSelector('#ns-key:visible')
  assert(await page.locator('#ns-key').evaluate(n=>n===document.activeElement))
  await page.click('#ns-newchat')
  await page.waitForSelector('.welcome button')
  await page.setViewportSize({width:390,height:844})
  // Intercept every request to the configured model. No credentials leave this test.
  let rateLimit=false
  const messages=[]
  const endpoint='https://api.otari.ai/api/v1/chat/completions'
  await page.route(endpoint,async route=>{
   const request=route.request()
   if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':url,'Access-Control-Allow-Headers':'*'}})
   if(rateLimit){
    rateLimit=false
    return route.fulfill({status:429,contentType:'application/json',headers:{'Access-Control-Allow-Origin':url},body:JSON.stringify({error:{message:'Test limit'}})})
   }
   const data=request.postDataJSON()
   messages.push(data)
   const first=messages.length%2===1
   const delta=first?{role:'assistant',tool_calls:[{index:0,id:'demo-'+messages.length,type:'function',function:{name:'website_inspect_integration',arguments:'{}'}}]}:
    {role:'assistant',content:'Local script completed turn '+messages.length/2+'.'}
   const event={choices:[{index:0,delta,finish_reason:first?'tool_calls':'stop'}]}
   await route.fulfill({status:200,contentType:'text/event-stream',headers:{'Access-Control-Allow-Origin':url},body:'data: '+JSON.stringify(event)+'\n\ndata: [DONE]\n\n'})
  })
  await page.locator('#ns-key').fill('stand-in-only')
  await page.click('#ns-apply')
  await page.waitForFunction(()=>document.querySelector('.ns-key-help')?.hidden)
  for(const [i,scenario] of ['Hotel · payment change','Two candidates'].entries()){
   await page.selectOption('#example',scenario)
   await page.fill('#ns-input','Inspect this control.')
   await page.click('#ns-send')
   await page.getByText('Local script completed turn '+(i+1)+'.',{exact:true}).waitFor()
   assert.equal(messages.length,2*i+2)
   assert(messages[i*2].tools.some(t=>t.function.name==='website_inspect_integration'))
   const result=messages[i*2+1].messages.filter(m=>m.role==='tool').at(-1).content
   assert.match(result,i?/ambiguous/:/irreversible/)
   assert.doesNotMatch(result,/book-room|pay-now|reserve-title|<form|stand-in-only/)
   assert.equal(await page.locator('#changes .primary').count(),0)
   await layout('scripted-response-'+i)
  }
  await page.click('#ns-newchat')
  await page.waitForSelector('.welcome button')
  console.log('PASS two scripted assistant turns with actual inspection tool calls')
  rateLimit=true
  await page.fill('#ns-input','Check again.')
  await page.click('#ns-send')
  await page.waitForSelector('.ab-retry')
  assert.match(await page.innerText('#localResult'),/2 compatible/)
  assert.match(await page.innerText('#ns-msgs'),/429/)
  await page.click('.ab-retry')
  await page.getByText('Local script completed turn 3.',{exact:true}).waitFor()
  assert.equal(await page.locator('.ab-retry').count(),0)
  assert.equal(messages.length,6)
  console.log('PASS provider limit, local fallback and manual retry')

  await page.click('a[href="#lab"]')
  await page.click('.mobile')
  assert(await page.isVisible('#lab'))
  await page.click('a[href="#studio"]')
  await page.selectOption('#example','custom')
  const sample='<form><button id="find" data-task="search" data-effect="read">Search &lt;test&gt;</button><input name="query" value="local only"></form>'
  await page.fill('#oldHtml',sample)
  await page.fill('#newHtml',sample.replace('id="find"','id="lookup"'))
  await page.click('#analyze')
  await page.click('.preview summary')
  const preview=page.frameLocator('.preview iframe').last()
  await preview.getByText('Search <test>').waitFor()
  assert.doesNotMatch(await preview.locator('body').innerText(),/local only/)
  assert.equal(await preview.locator('test,input,script,link').count(),0)
  await page.goto(url+'/library.html')
  if(await page.getAttribute('html','data-theme')!=='dark')await page.click('#library-theme')
  await page.setViewportSize({width:390,height:844})
  await audit('library-dark')
  await page.click('#library-theme')
  await audit('library-light')
  await page.route('**/core.wasm',r=>r.fulfill({status:503,body:''}))
  await page.goto(url)
  await page.waitForSelector('#loading button')
  await page.unroute('**/core.wasm')
  await page.click('#loading button')
  await page.waitForSelector('#changes .primary')
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  assert.deepEqual([...violations],[])
  console.log('PASS 13 widths, both themes, approval, local advice, retry, no external requests, axe checks')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
