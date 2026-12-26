import {Icon} from '../atoms/Icon'
import {Control,type AuditRow} from '../molecules/Control'
export function Link({row,approved,serial}:{row:AuditRow,approved:boolean,serial:number}){
 const target=row.options.find(o=>o.id===row.to)??row.options[0]
 const library=row.task==='reserve'
 const name='spectrum'+serial
 return <>
  <Control label={row.label} id={row.from} library={library}/>
  <div class="wire" aria-hidden="true">
   <svg viewBox="0 0 320 160" preserveAspectRatio="none" fill="none">
    <defs><linearGradient id={name} gradientUnits="userSpaceOnUse" x2="320"><stop stop-color="var(--blue)"/><stop offset=".48" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--signal)"/></linearGradient></defs>
    <g stroke={'url(#'+name+')'}>
     <path d="M0 79L54 22Q160 107 266 22L320 79" stroke-width="2" opacity=".85"/>
     <path d="M0 85H320M54 17V95M266 17V95" stroke-width="3" opacity=".55"/>
     <path d="M0 80H320" stroke-width="1.5"/>
     {Array.from({length:13},(_,i)=>{
      const x=18+(284/12)*i
      const y=x<54||x>266?79-Math.min(x,320-x)*57/54:64.5-42.5*((x-160)/106)**2
      return <path d={`M${x} ${y}V80`} opacity=".44" stroke-width="1.4"/>
     })}
     <path class="particle" d="M0 80H320" stroke-width="4" stroke-linecap="round"/>
     <circle cx="6" cy="80" r="5" fill="var(--blue)"/>
     <circle cx="314" cy="80" r="5" fill="var(--signal)"/>
    </g>
   </svg>
  </div>
  <span class="link" aria-hidden="true"><Icon name={approved?'check':row.status==='blocked'?'cross':row.status==='ambiguous'?'scan':'arrow'} size={26}/></span>
  <Control updated label={row.limited?'Narrow the comparison':target?.label??'No replacement'} id={target?.id} library={library}/>
 </>
}
export function Checks({row}:{row:AuditRow}){
 const target=row.options.find(o=>o.id===row.to)
 if(!target||target.faults.length)return null
 return <ul class="checks">{['Task','Permission','Form fields','Destination'].map(k=><li><Icon name="check" size={16}/>{k} match{k==='Form fields'?'':'es'}</li>)}</ul>
}
