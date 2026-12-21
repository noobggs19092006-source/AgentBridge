import {load} from './site/engine.js'
import {compare,remap} from './site/contracts.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const score=await load(fs.readFileSync('site/core.wasm'))
const a={id:'hold',task:'reserve',effect:'write',label:'Reserve book',kind:'button',fields:'bookId',route:'/reserve'}
const b={...a,id:'reserve-title',label:'Reserve title'}
const test=(list,expected)=>{const rows=compare([a],list,score);assert.equal(rows[0].status,expected);return rows}
const good=test([b],'proposed')
test([a],'stable');test([],'blocked');test([b,b],'blocked')
test([b,{...b,id:'more'}],'ambiguous')
test([{...a,effect:'read'}],'review')
const patch=remap(good,[],a.id,b.id)
assert.throws(()=>remap(good,patch,a.id,b.id))
assert.throws(()=>remap(good,[],a.id,'other'))
let ok=0
for(let i=0;i<120;i++){
 const change=[{}, {task:'cancel'},{route:'/delete'},{fields:'userId'}, {effect:'read'}, {disabled:true}, {kind:'link'},{task:''},{effect:''},{id:''}][i%10]
 const candidate={...b,id:'new'+i,label:'Reserve '+i,...change}
 const rows=test([candidate],i%10?'blocked':'proposed')
 if(i%10)assert.throws(()=>remap(rows,[],a.id,candidate.id))
 ok++
}
console.log('PASS',ok,'synthetic metadata cases plus ambiguity, duplicate, stable and invalid mapping checks')
function js(x,y){
 const a=[...x.toLowerCase()],b=[...y.toLowerCase()]
 if(!a.length&&!b.length)return 100
 let p=Array.from({length:b.length+1},(_,i)=>i),r=p.slice()
 for(let i=1;i<=a.length;i++){r[0]=i;for(let j=1;j<=b.length;j++)r[j]=Math.min(r[j-1]+1,p[j]+1,p[j-1]+Number(a[i-1]!==b[j-1]));[p,r]=[r,p]}
 return (1-p[b.length]/Math.max(a.length,b.length))*100
}
const pairs=Array.from({length:10000},(_,i)=>['Reserve book '+i,'Reserve title '+(i+1)])
for(const p of pairs)assert(Math.abs(score(...p)-js(...p))<1e-8)
function time(fn,n){let start=performance.now(),sum=0;for(let i=0;i<n;i++)sum+=fn(...pairs[i]);assert(sum>0);return performance.now()-start}
for(const n of [100,1000,5000,10000]){
 let runs=[[],[]]
 for(let k=0;k<9;k++)for(const i of k%2?[1,0]:[0,1])runs[i].push(time([js,score][i],n))
 console.log(n,'pairs | JS / WASM ms',runs.map(x=>x.sort((a,b)=>a-b)[4].toFixed(2)).join(' / '))
}
