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
     <path class="particle" d="M0 80H320" stroke-width="4" stroke-linecap="round"/>
     <path d="M0 80H320" stroke-width="1.5" opacity=".8"/>
     <path d="M0 54C70 54 70 80 160 80S250 54 320 54M0 106C70 106 70 80 160 80S250 106 320 106" opacity=".36" stroke-width="1.5"/>
     <circle cx="6" cy="80" r="5" fill="var(--blue)"/>
     <circle cx="314" cy="80" r="5" fill="var(--signal)"/>
    </g>
   </svg>
  </div>
  <span class="link" aria-hidden="true"><Icon name={approved?'check':row.status==='blocked'?'cross':'arrow'} size={26}/></span>
  <Control updated label={row.limited?'Narrow the comparison':target?.label??'No replacement'} id={target?.id} library={library}/>
 </>
}
export function Checks({row}:{row:AuditRow}){
 const target=row.options.find(o=>o.id===row.to)
 if(!target||target.faults.length)return null
 return <ul class="checks">{['Task','Permission','Form fields','Destination'].map(k=><li><Icon name="check" size={16}/>{k} match{k==='Form fields'?'':'es'}</li>)}</ul>
}
