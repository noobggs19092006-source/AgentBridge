from pathlib import Path
import base64
def read(f):return Path('site/'+f).read_text()
html=read('index.html').split('<details>')[0].replace('<link rel=stylesheet href=assistant.css>','')+'<dialog'+read('index.html').split('<dialog')[1].split('<script')[0]
js=read('engine.js').replace('export ','')+'\nconst state=lab(score);\n'
app=read('app.js').split('try{const {boot}')[0].split('const $=')[1]
data=base64.b64encode(Path('site/core.wasm').read_bytes()).decode()
app='const $='+app.replace("await (await fetch('./core.wasm')).arrayBuffer()","Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0))")
app=app.replace('function compare()', 'const state=lab(score);function compare()')
Path('AgentBridge.html').write_text(html+'<script type=module>'+js.split('const state=lab(score);')[0]+app+'</script></html>')
