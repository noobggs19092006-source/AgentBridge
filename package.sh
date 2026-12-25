#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
git diff --quiet HEAD -- || { echo "Commit or stash tracked edits before packaging."; exit 1; }
rev=$(git rev-parse HEAD)
out="releases/${rev:0:12}"
mkdir -p "$out"
tmp=$(mktemp -d "$out/.build-XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
node test.mjs | tee "$tmp/tests.txt"
node controls.mjs | tee -a "$tmp/tests.txt"
node --test tests/*.test.mjs | tee -a "$tmp/tests.txt"
node audit.mjs | tee "$tmp/benchmark.txt"
git archive --format=zip --prefix=AgentBridge/ "$rev" > "$tmp/AgentBridge-source.zip"
git archive --format=zip "$rev:site" > "$tmp/AgentBridge-Pages.zip"
git show "$rev:AgentBridge.html" > "$tmp/AgentBridge.html"
git show "$rev:README.md" > "$tmp/README.md"
git show "$rev:SUBMISSION.md" > "$tmp/SUBMISSION.md"
printf '%s\n' "$rev" > "$tmp/commit.txt"
(
 cd "$tmp"
 python3 - <<'PY'
import zipfile
for name,required in [('AgentBridge-source.zip',['AgentBridge/core/src/lib.rs','AgentBridge/test.mjs']),('AgentBridge-Pages.zip',['index.html','design.css','ui.js','type.css','inter-license.txt','fluted.svg','contracts.js','studio.js','library.html','core.wasm','_headers','.well-known/agentbridge.json','agent-manifest.json'])]:
 with zipfile.ZipFile(name) as z:
  if z.testzip() or not set(required)<=set(z.namelist()): raise RuntimeError(name)
PY
 sha256sum AgentBridge* README.md SUBMISSION.md tests.txt benchmark.txt commit.txt > SHA256SUMS
 sha256sum -c SHA256SUMS
)
mv "$tmp"/* "$out/"
echo "Release verified: $PWD/$out"
