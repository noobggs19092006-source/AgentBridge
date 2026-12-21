#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
R="$HOME/Projects/AgentBridge/reference/agentic-web"
D="$R/skills/agentify-website/scripts"
node test.mjs
node controls.mjs
node audit.mjs
node "$D/build_network.mjs" site/agentbridge.hocon --manifest site/agent-manifest.json --check
export NODE_PATH="${NODE_PATH:-}:$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
if [[ -z "${CHROME_BIN:-}" && -x /snap/brave/current/opt/brave.com/brave/brave ]]; then export CHROME_BIN=/snap/brave/current/opt/brave.com/brave/brave; fi
node browser.cjs
node "$D/serve_site.mjs" site --host 127.0.0.1 --port 8174 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
args=()
if [[ -n "${CHROME_BIN:-}" ]]; then args+=(--chrome "$CHROME_BIN"); fi
node "$R/conformance/check_site.mjs" http://127.0.0.1:8174/ --local-site "${args[@]}"
