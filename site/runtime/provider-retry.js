// Only repeat rejected model requests. Never retry a website action or a partial stream.
export async function requestModel(url,options,wait=pause){
 const response=await fetch(url,options)
 if(response.status!==503||options.signal?.aborted)return response
 const hint=response.headers.get('Retry-After')
 const ms=hint===null?1500:Number(hint)*1000
 if(!Number.isFinite(ms)||ms<0||ms>5000)return response
 await response.body?.cancel().catch(()=>{})
 await wait(Math.max(1500,ms),options.signal)
 options.signal?.throwIfAborted()
 return fetch(url,options)
}
function pause(ms,signal){
 return new Promise((resolve,reject)=>{
  signal?.throwIfAborted()
  const cancel=()=>{clearTimeout(id);reject(signal.reason)}
  const id=setTimeout(()=>{signal?.removeEventListener('abort',cancel);resolve()},ms)
  signal?.addEventListener('abort',cancel,{once:true})
 })
}
