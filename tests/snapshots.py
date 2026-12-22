"""Read local samples as inert HTML. Never execute page scripts or fetch resources."""
from pathlib import Path
from bs4 import BeautifulSoup
import json,subprocess
root=Path.home()/'Projects/AgentBridge/reference/agentic-web/examples'
def metadata(source):
    soup=BeautifulSoup(source,'html.parser')
    def attrs(node): return {k:v for k,v in node.attrs.items() if isinstance(v,str)}
    controls=[]
    for n in soup.select('button,input[type=submit],input[type=button],input[type=image],a[href],[role=button]'):
        form=n.find_parent('form')
        controls.append(dict(tag=n.name,attrs=attrs(n),text=n.get_text(),form=attrs(form) if form else None,
            fields=[attrs(x) for x in form.select('input,select,textarea')] if form else []))
    return dict(ids=[x['id'] for x in soup.select('[id]')],controls=controls)
import sys
samples={}
for name in ['guesthouse','marrow_point_pizza','harbor_tours']:
    file=root/(name+'_agentified')/'index.html'
    samples[name]=metadata(file.read_text())
library=Path('site/library.html').read_text()
samples['library']=metadata(library)
samples['oldLibrary']=metadata(library.replace('id="reserve-title"','id="hold"').replace('Reserve title','Reserve book'))
for index,arg in enumerate(sys.argv[1:]):
    samples["external"+str(index)]=metadata(Path(arg).read_text(encoding="utf-8"))
subprocess.run(['node','tests/replay.mjs'],input=json.dumps(samples),text=True,check=True)
