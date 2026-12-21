import {lab,load,cases} from './site/engine.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const score=await load(fs.readFileSync('site/core.wasm')),s=lab(score)
for(const [a,b,c] of [['book','books',80],['Book','Desk',25],['','',100],['abc','xyz',0],['BOOK','book',100],['नमस्ते','नमस्ते',100]])assert(Math.abs(score(a,b)-c)<.001)
for(const k of Object.keys(cases)){
 s.select(k);const t=s.inspect();assert.equal(t.ok,k==='Original website');assert.equal(t.ready,k==='Renamed function')
 assert(!s.reserve(0,false));assert(!s.apply(t.revision,false));assert(!s.apply(t.revision-1,true))
 assert.equal(s.apply(t.revision,true),t.ready)
 assert.equal(s.reserve(0,true),t.ready||t.ok);assert(!s.reserve(0,true))
 assert.deepEqual(s.inspect().held,t.ready||t.ok?['The Data Atlas']:[])
 console.log('PASS',k,t.reason)
}
