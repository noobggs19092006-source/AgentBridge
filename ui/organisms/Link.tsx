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
    <defs><linearGradient id={name}><stop stop-color="var(--blue)"/><stop offset=".48" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--signal)"/></linearGradient></defs>
    <g stroke={'url(#'+name+')'}>
    {Array.from({length:31},(_,i)=>{
     const a=(i-15)*3.5, b=Math.sin(i*.23)*45
     const d='M0 '+(80+a*.08)+' C70 '+(80+a*2)+' 82 '+(80+b)+' 160 80 S250 '+(80-a*2)+' 320 '+(80-a*.08)
     return <g><path class="particle" d={d} pathLength="300" style={{animationDelay:-i*.38+'s'}}/><path opacity=".32" d={d} stroke-width=".75"/></g>
    })}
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
