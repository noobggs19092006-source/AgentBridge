"""Serve the exact Pages archive on loopback and check its public paths offline."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from tempfile import TemporaryDirectory
from pathlib import Path
from threading import Thread
from urllib.request import build_opener, ProxyHandler
from zipfile import ZipFile
import json, sys
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with TemporaryDirectory() as tmp, ZipFile(sys.argv[1]) as archive:
    for item in archive.namelist():
        if item.endswith('/'): continue
        path=Path(item)
        assert not path.is_absolute() and '..' not in path.parts
        assert not path.name.startswith('.env') and path.suffix not in {'.pem','.key'}
        assert archive.read(item)==(Path('site')/path).read_bytes(),item
    archive.extractall(tmp)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        client=build_opener(ProxyHandler({}))
        try:
            paths=['','library.html','app.js','help.js','runtime/index.js','runtime/provider-retry.js',
                   'core.wasm','agent-manifest.json','agentbridge.network.json','links.json',
                   '.well-known/agentbridge.json','.well-known/agentbridge-agent.json','bridge/action-bridge.html']
            for path in paths:
                with client.open(f'http://127.0.0.1:{server.server_port}/{path}',timeout=4) as response:
                    data=response.read()
                    assert response.status==200 and data
                    if path.endswith('.json'):json.loads(data)
                    if path.endswith('.wasm'):assert data.startswith(b'\x00asm')
            print('PASS',len(paths),'local HTTP paths. HTTPS and host headers need a public test.')
        finally:server.shutdown()
