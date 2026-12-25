// Only static assets enter this cache. The provider runtime owns all user requests.
let core:Promise<ArrayBuffer>|undefined
export function loadCore(url:URL){
 return core??=(async()=>{
  for(let attempt=0;;attempt++){
   const controller=new AbortController()
   const timer=setTimeout(()=>controller.abort(),8000)
   try{
    const response=await fetch(url,{signal:controller.signal})
    if(!response.ok)throw Error('Core HTTP '+response.status)
    const data=await response.arrayBuffer()
    if(!WebAssembly.validate(data))throw Error('Invalid core')
    return data
   }catch(error){
    if(attempt)throw error
   }finally{clearTimeout(timer)}
  }
 })().catch(error=>{core=undefined;throw error})
}
