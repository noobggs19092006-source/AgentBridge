import {Icon} from '../atoms/Icon'
export type Target={label:string,id:string,task?:string,effect?:string,score:number,faults:string[]}
export type AuditRow={label:string,from:string,task?:string,effect?:string,status:string,limited?:boolean,to:string|null,options:Target[]}
export function Control({updated=false,id,label,library}:{updated?:boolean,id?:string,label:string,library:boolean}){
 return <div class={updated?'right':'left'}>
  <small><i aria-hidden="true"/>{updated?'Updated':'Original'}</small>
  <strong class="control-face">
   <span class="control-name"><Icon name={library?updated?'bookmark':'book':'control'} size={18}/><span>{label||'Untitled'}</span></span>
   <code>{id?'#'+id:'No ID'}</code>
  </strong>
 </div>
}
