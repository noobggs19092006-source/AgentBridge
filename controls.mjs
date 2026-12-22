import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync('AgentBridge.html','utf8')
const el={}
for(const [,id] of html.matchAll(/\bid="?(\w+)/g))el[id]={value:'',add(){},showModal(){},close(){}}
let navigate
globalThis.location={hash:''}
globalThis.window={scrollTo(){},addEventListener(k,f){if(k==='hashchange')navigate=f}}
globalThis.document={getElementById:id=>el[id],querySelector(){},querySelectorAll(){return []}}
globalThis.Option=class{}
await import('data:text/javascript;base64,'+Buffer.from(html.split('<script type=module>')[1].split('</script>')[0]).toString('base64'))
assert.equal(el.lab.hidden,true)
assert.equal(el.studio.hidden,false)
location.hash='#lab';navigate()
assert.equal(el.studio.hidden,true)
assert.equal(el.lab.hidden,false)
assert.equal(el.progress.value,1)
assert.match(el.stage.textContent,/Review the trial/)
assert.equal(el.approve.disabled,false)
el.approve.onclick();el.confirmAction.onclick();assert.equal(el.score.textContent,'5 / 5 passed')
assert.equal(el.progress.value,5)
location.hash='#studio';navigate()
assert.equal(el.lab.hidden,true)
location.hash='#lab';navigate()
assert.equal(el.progress.value,5)
el.book.value='1';el.reserve.onclick();el.confirmAction.onclick();assert.match(el.records.textContent,/Practical Robotics/)
assert.match(el.stage.textContent,/Reservation complete/)
el.version.value='Incorrect result';el.version.onchange();assert(el.approve.disabled)
console.log('PASS simulated page controls')
