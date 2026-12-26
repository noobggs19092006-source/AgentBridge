"""Build a self-contained Inspector and simulated library. Omit the network client."""
from pathlib import Path
import base64
import re

def read(name):
    return Path('site',name).read_text()

def encode(data):
    return base64.b64encode(data).decode()

font_sheet='/* '+read('inter-license.txt')+' */\n'+read('type.css')
page=read('index.html')
html=page.split('<section id="assistant"')[0]+'</div></main>\n<dialog'+page.split('<dialog')[1].split('<script')[0]
html=html.replace('class="workspace"','class="workspace offline"')
html=html.replace('<link rel=stylesheet href=assistant.css>','')
html=re.sub(r'<a href="#assistant".*?</a>', '', html)
html=html.replace('<link rel=stylesheet href=type.css>','<style>'+font_sheet+'</style>')
html=html.replace('<link rel=stylesheet href=design.css>','<style>'+read('design.css').replace('harbor.svg','data:image/svg+xml;base64,'+encode(read('harbor.svg').encode()))+'</style>')
html=html.replace('<script src="ui.js"></script>','<script>'+read('ui.js')+'</script>')
html=html.replace('<link rel=stylesheet href=waves.css>','<style>'+read('waves.css')+'</style>')
library=read('library.html').replace('<script defer src="ui.js"></script>','<script>'+read('ui.js')+'</script>').replace('<link rel=stylesheet href=type.css>','<style>'+font_sheet+'</style>')
html=html.replace('href="library.html" target="_blank" rel="noopener"', 'download="NorthHall.html" href="data:text/html;base64,'+encode(library.encode())+'"').replace('Sample library','Save library')
js=read('engine.js')+'\n'+read('contracts.js').replace('function compare(', 'function compareRows(')+'\n'+read('studio.js').split('\n',1)[1].replace('rows=compare(', 'rows=compareRows(')
data=encode(Path('site/core.wasm').read_bytes())
app="const score=await load(Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0)))\nconst $="+read('app.js').split('import {installHelp}')[0].split('const $=')[1]
app=app.replace('studio(score)','const state=lab(score);if(document.createElement)studio(score)')
js=re.sub(r'^export (?=(?:async )?function |const )','',js,flags=re.MULTILINE)
Path('AgentBridge.html').write_text(html+'<script type=module>'+js+'\n'+app+'</script></body></html>')
