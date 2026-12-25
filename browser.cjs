const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function check(){
 // Snap may give the browser a different /tmp from the Node process.
 const downloadsPath=fs.mkdtempSync(path.join(__dirname,'browser-downloads-'))
 let browser
 try{
 browser=await chromium.launch({downloadsPath,chromiumSandbox:true,...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})})
 const p=await browser.newPage()
 p.setDefaultTimeout(8000)
 p.on('dialog',d=>d.accept())
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(path.resolve('AgentBridge.html')).href)
 await p.waitForSelector('#changes button')
 for(const width of [360,1024,1440,1920]){
   await p.setViewportSize({width,height:900})
   const distance=await p.evaluate(()=>{
     const center=selector=>{
       const r=document.querySelector('.trace '+selector).getBoundingClientRect()
       return [r.x+r.width/2,r.y+r.height/2]
     }
     const a=center('.left strong'),b=center('.right strong'),c=center('.link svg')
     return Math.hypot(...c.map((v,i)=>v-(a[i]+b[i])/2))
   })
   assert(distance<3,'Arrow offset '+distance+' at '+width)
 }
 // A two-cycle animation used to finish after 4.8 seconds.
 await p.emulateMedia({reducedMotion:'no-preference'})
 const signal=p.locator('.wire path').first()
 assert.equal(await signal.evaluate(n=>getComputedStyle(n).animationIterationCount),'infinite')
 await p.waitForTimeout(5500)
 assert(await signal.evaluate(n=>n.getAnimations().some(a=>a.playState==='running'&&a.currentTime>4800)))
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await signal.evaluate(n=>getComputedStyle(n).animationName),'none')
 await p.emulateMedia({reducedMotion:'no-preference'})
 for(const label of await p.locator('#example option:not([value="custom"])').allTextContents()){
   await p.selectOption('#example',{label})
   await signal.scrollIntoViewIfNeeded()
   await p.waitForFunction(()=>{
     const path=document.querySelector('.wire path')
     return path?.getAnimations().some(a=>a.playState==='running'&&a.currentTime>80&&a.effect.getTiming().iterations===Infinity)
   },null,{timeout:3000})
   if(label.startsWith('Hotel'))assert.equal(await p.locator('#changes article button').count(),0)
 }
 await p.selectOption('#example',{label:'Renamed control'})
 assert.deepEqual(await p.locator('#auditMetrics strong').allTextContents(),['0','1','0','0'])
 const glassSupported=await p.evaluate(()=>CSS.supports('appearance','base-select')&&CSS.supports('selector(::picker(select))'))
 if(glassSupported){
   const select=p.locator('#example')
   assert.equal(await select.evaluate(n=>getComputedStyle(n).appearance),'base-select')
   await select.click()
   assert(await select.evaluate(n=>n.matches(':open')))
   assert.match(await select.evaluate(n=>getComputedStyle(n,'::picker(select)').backdropFilter),/blur/)
   await select.press('Escape')
   assert.equal(await select.evaluate(n=>n.matches(':open')),false)
 }else console.log('Browser uses the native select fallback')
 await p.click('#theme')
 assert.equal(await p.getAttribute('html','data-theme'),'light')
 await p.click('#theme')
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await p.click('a[href="#lab"]')
 await p.waitForSelector('#lab:visible')
 assert.equal(await p.isVisible('#studio'),false)
 await p.click('a[href="#studio"]')
 await p.waitForSelector('#studio:visible')
 assert.equal(await p.isVisible('#lab'),false)
 for(const v of ['Similar but opposite','Input change','Two candidates','Permission change','Removed control']){
 await p.selectOption('#example',{label:v});assert.equal(await p.locator('#changes article button').count(),0)}
 await p.selectOption('#example',{label:'Plain HTML'})
 assert.equal(await p.locator('#changes article button').count(),0)
 assert.match(await p.textContent('#changes'),/Possible match/)
 for(const width of [360,768,1440]){
   await p.setViewportSize({width,height:900})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow at '+width)
 }
 await p.click('#editSource')
 await p.fill('#oldHtml','<button id="old">Find</button>')
 await p.fill('#newHtml','<button id="new">Search</button><script>window.badImport=1</script>')
 await p.click('#analyze')
 assert.equal(await p.evaluate(()=>window.badImport),undefined)
 assert.match(await p.textContent('#changes'),/Possible match/)
 // A real browser must reject a changed default and a changed external field.
 for(const [before,after] of [
  ['<input type="hidden" name="bookId" value="bk1">','<input type="hidden" name="bookId" value="bk2">'],
  ['<select name="bookId"><option value="bk1">Book</option></select>','<select name="bookId"><option value="bk2">Book</option></select>']
 ]){
  const form=(id,field)=>'<form action="/reserve" method="post">'+field+'<button id="'+id+'" data-task="reserve" data-effect="write">Reserve book</button></form>'
  await p.fill('#oldHtml',form('hold',before))
  await p.fill('#newHtml',form('reserve-title',after))
  await p.click('#analyze')
  assert.match(await p.textContent('#changes'),/Form fields changed/)
  assert.equal(await p.locator('#changes article button').count(),0)
 }
 const form=(id,value)=>'<form id="desk" action="/reserve"><button id="'+id+'" data-task="reserve" data-effect="write">Reserve book</button></form><input form="desk" name="bookId" value="'+value+'">'
 await p.fill('#oldHtml',form('hold','bk1'))
 await p.fill('#newHtml',form('reserve-title','bk2'))
 await p.click('#analyze')
 assert.match(await p.textContent('#changes'),/Form fields changed/)
 assert.equal(await p.locator('#changes article button').count(),0)
 // Unchanged external fields preserve valid repairs; changes to their order do not.
 await p.fill('#oldHtml',form('hold','bk1'))
 await p.fill('#newHtml',form('reserve-title','bk1'))
 await p.click('#analyze')
 assert.equal(await p.locator('#changes article button').count(),1)
 const ordered=(id,reverse)=> {
  const field='<input form="desk" name="bookId" value="bk1">'
  const inner='<form id="desk" action="/reserve"><input name="bookId" value="bk2"><button id="'+id+'" data-task="reserve" data-effect="write">Reserve book</button></form>'
  return reverse?inner+field:field+inner
 }
 await p.fill('#oldHtml',ordered('hold',false))
 await p.fill('#newHtml',ordered('reserve-title',true))
 await p.click('#analyze')
 assert.match(await p.textContent('#changes'),/Form fields changed/)
 assert.equal(await p.locator('#changes article button').count(),0)
 const large=Array.from({length:1500},(_,i)=>'<a href="/item/'+i+'">Item '+i+'</a>').join('')
 await p.fill('#oldHtml',large)
 await p.fill('#newHtml',large.replace('/item/1499','/different'))
 await p.click('#analyze')
 assert.match(await p.textContent('#summary'),/1500 original controls/)
 assert.equal(await p.locator('#changes article').count(),12)
 assert.match(await p.locator('#changes article').first().textContent(),/Item 1499/)
 await p.locator('.pages button').last().click()
 assert.match(await p.textContent('.pages'),/Page 2 of 125/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 const ref=path.join(process.env.HOME,'Projects/AgentBridge/reference/agentic-web/examples')
 for(const name of ['guesthouse_agentified','marrow_point_pizza_agentified','harbor_tours_agentified']){
 const f=path.join(ref,name,'index.html')
 if(fs.existsSync(f)){for(const id of ['#oldFile','#newFile'])await p.setInputFiles(id,f)
 await p.waitForFunction(()=>document.querySelector('#oldHtml').value.includes('<html')&&document.querySelector('#newHtml').value.includes('<html'))
 await p.click('#analyze');assert(await p.locator('#changes article').count()>0);assert.equal(await p.locator('#changes article button').count(),0);console.log(name,await p.textContent('#summary'))}}
 await p.selectOption('#example',{label:'Renamed control'})
 await p.click('#changes button')
 await p.click('.approval [value=approve]')
 await p.click('#undo')
 await p.click('#changes button')
 await p.click('.approval [value=approve]')
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#patch')])
 assert.equal(dl.suggestedFilename(),'agentbridge-mapping.json')
 const buffer=fs.readFileSync(await dl.path())
 assert.deepEqual(JSON.parse(buffer.toString('utf8')),{
   format:'agentbridge-id-map/v1',changes:[{from:'hold',to:'reserve-title'}]
 })
 const file={name:dl.suggestedFilename(),mimeType:'application/json',buffer}
 await p.goto(pathToFileURL(path.resolve('site/library.html')).href)
 if(await p.getAttribute('html','data-theme')!=='dark')await p.click('#library-theme')
 await p.click('#library-theme')
 assert.equal(await p.getAttribute('html','data-theme'),'light')
 await p.reload()
 assert.equal(await p.getAttribute('html','data-theme'),'light')
 await p.click('#library-theme')
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await p.click('#rollback');await p.click('#attempt');assert.match(await p.textContent('#receipt'),/unavailable/)
 await p.setInputFiles('#map',{...file,buffer:Buffer.from('{}')})
 await p.waitForFunction(()=>document.querySelector('#receipt').textContent.includes('Invalid'))
 await p.setInputFiles('#map',file)
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('reserve-title'))
 await p.click('#attempt');assert.match(await p.textContent('#receipt'),/Reserved: The Data Atlas/)
 await p.click('#attempt');assert.match(await p.textContent('#receipt'),/Already reserved/)
 await p.click('#rollback');await p.click('#attempt');assert.match(await p.textContent('#receipt'),/unavailable/)
 assert.deepEqual(errors,[]);console.log('PASS browser repair, record and rollback')
 }finally{
   try{await browser?.close()}finally{fs.rmSync(downloadsPath,{recursive:true,force:true})}
 }
}
check().catch(e=>{console.error(e);process.exitCode=1})
