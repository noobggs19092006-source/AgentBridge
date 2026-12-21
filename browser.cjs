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
 for(const v of ['Similar but opposite','Input change','Two candidates','Permission change','Removed control']){
 await p.selectOption('#example',{label:v});assert.equal(await p.locator('#changes button').count(),0)}
 const ref=path.join(process.env.HOME,'Projects/AgentBridge/reference/agentic-web/examples')
 for(const name of ['guesthouse_agentified','marrow_point_pizza_agentified']){
 const f=path.join(ref,name,'index.html')
 if(fs.existsSync(f)){for(const id of ['#oldFile','#newFile'])await p.setInputFiles(id,f)
 await p.waitForFunction(()=>document.querySelector('#oldHtml').value.includes('<html')&&document.querySelector('#newHtml').value.includes('<html'))
 await p.click('#analyze');assert(await p.locator('#changes article').count()>0);console.log(name,await p.textContent('#summary'))}}
 await p.selectOption('#example',{label:'Renamed control'})
 await p.click('#changes button');await p.click('#undo');await p.click('#changes button')
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#patch')])
 assert.equal(dl.suggestedFilename(),'agentbridge-mapping.json')
 const buffer=fs.readFileSync(await dl.path())
 assert.deepEqual(JSON.parse(buffer.toString('utf8')),{
   format:'agentbridge-id-map/v1',changes:[{from:'hold',to:'reserve-title'}]
 })
 const file={name:dl.suggestedFilename(),mimeType:'application/json',buffer}
 await p.goto(pathToFileURL(path.resolve('site/library.html')).href)
 await p.click('#rollback');await p.click('#attempt');assert.match(await p.textContent('#receipt'),/unavailable/)
 await p.setInputFiles('#map',file)
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('reserve-title'))
 await p.click('#attempt');assert.match(await p.textContent('#receipt'),/Reserved: The Data Atlas/)
 await p.click('#rollback');await p.click('#attempt');assert.match(await p.textContent('#receipt'),/unavailable/)
 assert.deepEqual(errors,[]);console.log('PASS browser repair, record and rollback')
 }finally{
   try{await browser?.close()}finally{fs.rmSync(downloadsPath,{recursive:true,force:true})}
 }
}
check().catch(e=>{console.error(e);process.exitCode=1})
