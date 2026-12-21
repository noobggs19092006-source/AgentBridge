# AgentBridge · v0.2
A browser tool for review of broken HTML control IDs. Rust WebAssembly ranks labels. Explicit contract checks decide which ID changes qualify for review. No login or provider key is necessary for local comparisons.

## Try the repair
1. Open AgentBridge.html. Download the North Hall example or use site/library.html.
2. In North Hall, select Restore original ID. Select Try integration. The old ID fails.
3. In AgentBridge, choose Renamed control. Review hold → reserve-title. Confirm the change and export the map.
4. Import that JSON file in North Hall. Approve the change. Try the integration again and confirm the reservation. Check the book ID.
5. Restore the original ID to reproduce the failure. The map uses local storage where available. Book records last for one page session.
6. Compare two local HTML snapshots or paste fragments. Check the opposite-action and ambiguous cases.

## Scope
The analyzer uses an inert HTML template. It reads up to 80 controls per snapshot and limits files to 500 KB. It supports explicit IDs, data-task and data-effect attributes. A stable status describes selected metadata only. A matching label cannot prove equal behavior. Never trust metadata alone. The analyzer does not execute uploaded code, infer arbitrary JavaScript behavior or write to external sites. Only the example consumes the ID map. The separate library lab simulates seven action changes.

## Verification
Run bash verify.sh from the repository on Ubuntu. It expects the Cognizant clone under ~/Projects/AgentBridge/reference/agentic-web, Node 22+, Playwright and Chromium. Set CHROME_BIN for a custom path. For a new machine install Playwright and Chromium first. The script also detects the local Codex Playwright folder and no longer launches the internal Brave Snap executable. Use bash verify.sh --install-browser to download Chromium through Playwright if no compatible browser exists. The conformance tool may require Chrome specifically. See its README for optional live provider tests. Do not commit credentials.
Use node test.mjs, node controls.mjs and node audit.mjs for local checks. The controls test uses a simulated page. The benchmark gives the median of nine warm Node runs with synthetic labels and includes JS-to-WASM conversion. These are neither browser timings nor production accuracy measurements. The 120 cases vary ten metadata patterns. The full browser and live model checks remain unverified.
Rebuild with bash build.sh and python3 offline.py from the project root. The browser build uses the original Rust function with a bounded UTF-8 buffer. Use cargo test --locked --manifest-path core/Cargo.toml for native tests.

## Hosting and privacy
Publish only site/ as the static output directory on Cloudflare Pages. Keep _headers, .well-known, and the runtime. No build command or server secret is necessary. Open the assistant panel on the hosted page to select a provider with a visitor key. Provider requests may cost money. The assistant reads library results and aggregate HTML counts. It cannot approve a repair. Do not paste secrets into chat. Check the public URL with the official conformance script before submission.
For a local preview use:
    node ~/Projects/AgentBridge/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs site --host 127.0.0.1 --port 8174

The runtime and modified assistant templates come from https://github.com/cognizant-ai-labs/agentic-web. See COGNIZANT-LICENSE and site/runtime/LICENSE.txt.
59efd7299d35fc4b49153d3c8436178a2c523254

## Project folder and releases
Run commands from ~/Projects/AgentBridge/application/AgentBridge. Use core/ for Rust changes and site/ for the dashboard, sample library and agent files. The sibling rust-core and Cognizant reference folders are not the active application.

Run bash package.sh after a clean Git update. It runs local checks and creates releases/<commit-prefix>/ with the offline HTML, the source ZIP, the Pages ZIP, documentation, test results, benchmark, exact commit and SHA-256 checksums. The Pages ZIP contains only the site. Upload only that ZIP to Cloudflare. Git tracks the inputs and packaging script. Local releases stay outside Git history. Packaging does not verify a browser or live model.
