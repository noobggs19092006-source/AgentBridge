import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync('AgentBridge.html','utf8')
const el={}
for(const [,id] of html.matchAll(/\bid=(\w+)/g))el[id]={value:'',add(){},showModal(){},close(){}}
globalThis.document={getElementById:id=>el[id]}
globalThis.Option=class{}
await import('data:text/javascript;base64,'+Buffer.from(html.split('<script type=module>')[1].split('</script>')[0]).toString('base64'))
assert.equal(el.approve.disabled,false)
el.approve.onclick();el.confirmAction.onclick();assert.equal(el.score.textContent,'5 / 5 passed')
el.book.value='1';el.reserve.onclick();el.confirmAction.onclick();assert.match(el.records.textContent,/Practical Robotics/)
el.version.value='Incorrect result';el.version.onchange();assert(el.approve.disabled)
console.log('PASS simulated page controls')
