from pathlib import Path
import base64, re
def read(f):return Path('site/'+f).read_text()
page=read('index.html')
texture='data:image/svg+xml;base64,'+base64.b64encode(read('fluted.svg').encode()).decode()
style=read('design.css').replace('fluted.svg',texture)
html=page.split('<div>\n<section id="assistant"')[0].replace('<link rel=stylesheet href=assistant.css>','').replace('<a href="#assistant">Ask the agent</a>','')+'</div><dialog'+page.split('<dialog')[1].split('<script')[0]
html=html.replace('class="workspace"','class="workspace offline"').replace('<link rel=stylesheet href=design.css>','<style>'+style+'</style>')
html=html.replace('href="library.html" target="_blank" rel="noopener"', 'download="NorthHall.html" href="data:text/html;base64,'+base64.b64encode(read('library.html').encode()).decode()+'"').replace('Open sample library ↗','Download sample library')
js=read('engine.js')+'\n'+read('contracts.js').replace('function compare(', 'function compareRows(')+'\n'+read('studio.js').split('\n',1)[1].replace('rows=compare(', 'rows=compareRows(')
app='const $='+read('app.js').split('let settingsRequested=')[0].split('const $=')[1]
data=base64.b64encode(Path('site/core.wasm').read_bytes()).decode()
app=app.replace("await (await fetch('./core.wasm')).arrayBuffer()","Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0))").replace('studio(score)','const state=lab(score);if(document.createElement)studio(score)')
js=re.sub(r'^export (?=(?:async )?function |const )','',js,flags=re.MULTILINE)
Path('AgentBridge.html').write_text(html+'<script type=module>'+js+'\n'+app+'</script></html>')
