import {build,context} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {readFile,writeFile} from 'node:fs/promises'
const font='node_modules/@fontsource-variable/inter/'
const data=await readFile(font+'files/inter-latin-wght-normal.woff2')
await writeFile('site/inter-license.txt',(await readFile(font+'LICENSE','utf8')).replace(/ +$/gm,''))
await writeFile('site/type.css',`@font-face{font-family:Inter;src:url(data:font/woff2;base64,${data.toString('base64')}) format("woff2");font-weight:100 900;font-display:swap}\n`)
const license=(await readFile('node_modules/motion/LICENSE.md','utf8'))+'\n'+await readFile('node_modules/preact/LICENSE','utf8')
const config={banner:{js:'/*! '+license.trim()+' */'},entryPoints:['ui/index.tsx'],bundle:true,format:'iife',globalName:'BridgeUI',
  outfile:'site/ui.js',target:'es2021',minify:true,legalComments:'inline'}
if(process.argv.includes('--dev')){
 const ctx=await context(config)
 await ctx.watch()
 const {port}=await ctx.serve({host:'127.0.0.1',port:8174,servedir:'site'})
 console.log('AgentBridge review at http://127.0.0.1:'+port)
}else{
 await build(config)
 for(const [file,budget] of [['ui.js',16000],['design.css',12000],['type.css',55000]]){
  const bytes=gzipSync(await readFile('site/'+file)).length
  console.log(file,bytes,'bytes gzip')
  if(bytes>budget) throw Error(file+' exceeds its size limit')
 }
}
