import {useState} from 'preact/hooks'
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
function frame(item:NonNullable<Description>){
 const label=item.label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const control=item.kind==='Link'?'<a role="link">'+label+'</a>':'<button type="button">'+label+'</button>'
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
  <style>
   body{margin:0;display:grid;place-items:center;min-height:100vh;background:#f7f9fc;color:#0e1726;font:14px/1.5 system-ui}
   main{padding:12px;display:grid;gap:12px;text-align:center;min-width:0;max-width:100%;box-sizing:border-box}
   button,a{font:600 15px/1.4 system-ui;border:0;border-radius:6px;padding:10px 16px;color:white;background:#1f4fd8;outline:2px solid #3077d2;outline-offset:3px;overflow-wrap:anywhere}
   a{background:white;color:#1f4fd8;text-decoration:underline}
   [data-inactive] :is(button,a){background:#495d77;color:white;outline-color:#495d77}
  </style></head>
  <body><main inert ${item.inactive?'data-inactive':''}><span>${item.kind} · ${item.count} form field${item.count===1?'':'s'}</span>${control}</main></body></html>`
}
function Side({title,item}:{title:string,item:Description}){
 return <div>
  <h3>{title}</h3>
  {item?<iframe sandbox="" referrerPolicy="no-referrer" tabIndex={-1} title={title+' control preview'} srcDoc={frame(item)}/>:<p>No unique control to display.</p>}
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
