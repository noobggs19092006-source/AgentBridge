const paths={
 book:'M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14',
 bookmark:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z',
 control:'M5 3l15 9-7 1 5 7-3 2-5-7-5 5Z',
 arrow:'M4 12h16m-7-7 7 7-7 7', check:'M4 12l5 5L20 6', cross:'M6 6l12 12M6 18 18 6',
 upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 spark:'M10 4q1 9 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6ZM8 12l3 3 5-6',
 turn:'M4 18 18 4M6 4h12v12',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 lab:'M8 2h8M9 2v7l-6 10q-1 3 2 3h14q3 0 2-3L15 9V2M7 14h10',
 scan:'M8 3H3v5m0 8v5h5m8 0h5v-5m0-8V3h-5M16 11a5 5 0 1 0-10 0 5 5 0 1 0 10 0Zm-1 4 3 3',
 history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
}
export type SymbolName=keyof typeof paths
export function Icon({name,size=18}:{name:SymbolName,size?:number}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.8} stroke-linejoin="round" stroke-linecap="round"><path d={paths[name]}/></svg>
}
