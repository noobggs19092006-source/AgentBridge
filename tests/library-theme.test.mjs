import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const script=readFileSync('site/library.html','utf8').split('<script>')[1].split('</script>')[0]
function boot(storage,deny=false){
 const elements=Object.fromEntries(['library-theme','status','receipt','desk','map','attempt','rollback'].map(id=>[id,{}]))
 const document={documentElement:{dataset:{}},getElementById:id=>elements[id]}
 const localStorage={
  getItem:key=>{if(deny)throw Error('Storage unavailable');return storage.get(key)??null},
  setItem:(key,value)=>{if(deny)throw Error('Storage unavailable');storage.set(key,value)}
 }
 runInNewContext(script,{document,localStorage})
 return {elements,theme:()=>document.documentElement.dataset.theme}
}
test('North Hall starts dark and preserves a separate theme choice across visits',()=>{
 const storage=new Map([['north-hall-map-1','reserve-title']])
 let page=boot(storage)
 assert.equal(page.theme(),'dark')
 assert.equal(page.elements['library-theme'].textContent,'Light mode')
 page.elements['library-theme'].onclick()
 assert.equal(page.theme(),'light')
 assert.equal(page.elements['library-theme'].textContent,'Dark mode')
 assert.equal(storage.get('north-hall-map-1'),'reserve-title')
 page=boot(storage)
 assert.equal(page.theme(),'light')
 assert.equal(page.elements.status.textContent,'Integration target: #reserve-title')
 page.elements['library-theme'].onclick()
 assert.equal(page.theme(),'dark')
})
test('North Hall inherits the dashboard theme until it has its own preference',()=>{
 const storage=new Map([['agentbridge.theme','light']])
 assert.equal(boot(storage).theme(),'light')
 const page=boot(storage)
 page.elements['library-theme'].onclick()
 assert.equal(storage.get('agentbridge.theme'),'light')
 assert.equal(boot(storage).theme(),'dark')
})
test('Theme switch works when the browser blocks storage',()=>{
 const page=boot(new Map(),true)
 assert.equal(page.theme(),'dark')
 page.elements['library-theme'].onclick()
 assert.equal(page.theme(),'light')
})
