#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
R="$HOME/Projects/AgentBridge/reference/agentic-web"
D="$R/skills/agentify-website/scripts"
node test.mjs
node controls.mjs
node audit.mjs
node --test tests/*.test.mjs
node "$D/build_network.mjs" site/agentbridge.hocon --manifest site/agent-manifest.json --check
export NODE_PATH="${NODE_PATH:+$NODE_PATH:}$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
if [[ -z "${CHROME_BIN:-}" ]]; then
  if [[ -x /snap/bin/brave ]]; then CHROME_BIN=/snap/bin/brave; else
  CHROME_BIN=$(node -p 'require("playwright").chromium.executablePath()')
  fi
  if [[ ! -x "$CHROME_BIN" ]]; then
    CHROME_BIN=$(command -v google-chrome || command -v chromium || true)
  fi
fi
if [[ ! -x "$CHROME_BIN" && "${1:-}" == --install-browser && -z "$CHROME_BIN" ]]; then
  node "$(node -p 'require("path").join(require("path").dirname(require.resolve("playwright")), "cli.js")')" install chromium
  CHROME_BIN=$(node -p 'require("playwright").chromium.executablePath()')
fi
if [[ ! -x "$CHROME_BIN" ]]; then
  echo 'No Chrome or Chromium executable. Run bash verify.sh --install-browser or set CHROME_BIN.'
  exit 2
fi
export CHROME_BIN
node browser.cjs
node "$D/serve_site.mjs" site --host 127.0.0.1 --port 8174 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
node browser-ui.cjs http://127.0.0.1:8174/
args=()
if [[ -n "${CHROME_BIN:-}" ]]; then args+=(--chrome "$CHROME_BIN"); fi
node "$R/conformance/check_site.mjs" http://127.0.0.1:8174/ --local-site "${args[@]}"
