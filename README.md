# AgentBridge | Library integration lab
Open AgentBridge.html in a modern browser. It runs locally without an API key.
1. Start with Renamed function. Compare the labels and the purpose checks.
2. Select Review repair, then Confirm. Verify 5/5 and reserve a book.
3. Export the JSON report before you change the scenario. A reset clears the records.
4. Try Incorrect result. The trial rejects a function that reserves the wrong book.
5. Try Changed permission or Ambiguous match. Neither permits a repair.

The seven cases use local examples with explicit action metadata. The repair changes an in-memory function mapping. This prototype does not inspect arbitrary sites or edit source code. The Rust score ranks labels only. Consent, contract checks, uniqueness and a trial determine eligibility. The trial uses one book, so it cannot prove general correctness.

## Local checks from this folder
    node test.mjs
    node controls.mjs
    cargo test --manifest-path core/Cargo.toml
    bash build.sh
    python3 offline.py

Use Node 22+, Python 3, Rust with wasm32-unknown-unknown. The build script extracts the original similarity function and adds a bounded byte buffer instead of the wasm-bindgen CLI. Each label can use up to 1024 UTF-8 bytes. controls.mjs simulates page controls, not a browser.

## Full site with optional AI
Use your local Cognizant clone. From this folder run:
    R="$HOME/Projects/AgentBridge/reference/agentic-web"
    node "$R/skills/agentify-website/scripts/build_network.mjs" site/agentbridge.hocon --manifest site/agent-manifest.json --check
    node "$R/skills/agentify-website/scripts/serve_site.mjs" site --host 127.0.0.1 --port 8174

Open http://127.0.0.1:8174/ and expand Optional AI diagnosis. A provider may charge for model requests. The assistant can read the diagnostic report. Only the user can approve a repair. Never put keys in source files or reports.
In another terminal use:
    node "$HOME/Projects/AgentBridge/reference/agentic-web/conformance/check_site.mjs" http://127.0.0.1:8174/

Browser checks, live model calls and official conformance remain unverified. Do not submit before these checks and public deployment.
The runtime, assistant styles, mount and network templates come from https://github.com/cognizant-ai-labs/agentic-web. See COGNIZANT-LICENSE and site/runtime/LICENSE.txt.
59efd7299d35fc4b49153d3c8436178a2c523254
