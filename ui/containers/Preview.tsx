import {useEffect,useState} from 'preact/hooks'
import type {AuditRow} from '../molecules/Control'

// Accept only the label, element kind and number of inputs from a parsed snapshot.
// Do not copy markup, field values, URLs, attributes or styles into a live document.
export type SnapshotControl={id:string,label:string,fields:string,kind:string,disabled:boolean}
function describe(item?:SnapshotControl){
 if(!item)return
 const [element,type]=JSON.parse(item.kind)
 const kind=element==='a'?'Link':element==='input'&&type==='submit'?'Submit input':'Button'
 const count=JSON.parse(item.fields).length
 return {kind,count,label:item.label,inactive:item.disabled}
}
type Description=ReturnType<typeof describe>
function frame(item:NonNullable<Description>,title:string,light:boolean){
 const label=item.label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const control=item.kind==='Link'?'<a role="link">'+label+'</a>':'<button type="button">'+label+'</button>'
 return `<!doctype html><html lang="en" class="${light?'day':'night'}"><head><meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
  <style>
   body{margin:0;display:grid;place-items:center;min-height:100vh;background:radial-gradient(ellipse at bottom,${title==="Original"?"#193360":"#103448"},#0b1628);color:#bccfe5;--mark:${title==="Original"?"#94baff":"#59e4ef"};font:14px/1.5 system-ui}
   main{padding:12px;display:grid;gap:12px;text-align:center;min-width:0;max-width:100%;box-sizing:border-box}
   button,a{font:600 15px/1.4 system-ui;border:0;border-radius:6px;padding:10px 16px;color:var(--mark);background:#10213a;outline:1px solid var(--mark);outline-offset:0;overflow-wrap:anywhere}
   a{text-decoration:underline}
   .day body{background:#eaf2fc;color:#344866;--mark:${title==="Original"?"#1e48a6":"#045d72"}}.day :is(button,a){background:#dceaff}
   [data-inactive] :is(button,a){background:#495d77;color:white;outline-color:#495d77}
  </style></head>
  <body><main inert ${item.inactive?'data-inactive':''}><span>${item.kind} · ${item.count} form field${item.count===1?'':'s'}</span>${control}</main></body></html>`
}
function Side({title,item}:{title:string,item:Description}){
 const root=document.documentElement
 const [light,setLight]=useState(root.dataset.theme==='light')
 useEffect(()=>{
  const observer=new MutationObserver(()=>setLight(root.dataset.theme==='light'))
  observer.observe(root,{attributes:true,attributeFilter:['data-theme']})
  return ()=>observer.disconnect()
 },[root])
 return <div>
  <h3>{title}</h3>
  {item?<iframe sandbox="" referrerPolicy="no-referrer" tabIndex={-1} title={title+' control preview'} srcDoc={frame(item,title,light)}/>:<p>No unique control to display.</p>}
 </div>
}
export function Preview({before,after,row}:{before:SnapshotControl,after?:SnapshotControl,row:AuditRow}){
 const [open,setOpen]=useState(false)
 return <details class="preview" onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>Preview controls</summary>
  {open&&<>
   <p>These previews show the control labels and field counts. They omit scripts, site styles and field values.</p>
   {row.status==='ambiguous'&&<p>The updated preview shows one candidate. Compare all candidates before you decide.</p>}
   <div class="pair"><Side title="Original" item={describe(before)}/><Side title="Updated" item={describe(after)}/></div>
  </>}
 </details>
}
