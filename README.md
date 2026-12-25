# AgentBridge · Prism review

This branch contains a static review build. It does not change the live Cloudflare project.

1. Run `npm ci` from the repository root.
2. Run `npm run build` to create the local UI bundle and the offline page.
3. Run `CHROME_BIN=/snap/bin/brave npm run test:review` for the review tests.
4. Run `npm run dev` to serve the site at http://127.0.0.1:8174/.
5. Open **Try the demo in three steps**. Select **Start the demo**.
6. Select **Local check** to see the audit without a provider key.

See [REVIEW.md](REVIEW.md) for the demo, architecture and test limits.

A browser tool for review of broken HTML control IDs. Rust WebAssembly ranks labels. Explicit contract checks decide which ID changes qualify for review. No login or provider key is necessary for local comparisons.

## Try the repair
1. Open AgentBridge.html. Download the North Hall example or use site/library.html.
2. In North Hall, select Restore original ID. Select Try integration. The old ID fails.
3. In AgentBridge, choose Renamed control. Review hold → reserve-title. Confirm the change and export the map.
4. Import that JSON file in North Hall. Approve the change. Try the integration again and confirm the reservation. Check the book ID.
5. Restore the original ID to reproduce the failure. The map uses local storage where available. Book records last for one page session.
6. Compare two local HTML snapshots or paste fragments. Check the opposite-action and ambiguous cases.

## Demo guide

1. Show the failed reservation in North Hall. Explain that the old integration still expects the ID `hold`.
2. Compare the two IDs in the inspector. Show the task, permission and form checks.
3. Export the approved map. Import it in North Hall. Show the receipt for The Data Atlas.
4. Try the same reservation twice. Show how the library prevents a duplicate.
5. Select **Permission change** and **Two candidates**. Show why the inspector blocks each export.
6. Select **Plain HTML**. The inspector uses a small English word list to suggest a possible match. This hint never grants approval.
7. On the hosted site, ask the agent "Why did this comparison fail?" The agent can inspect results. Only the user can approve a change.

## Scope
The analyzer uses an inert HTML template. It reads up to 1,500 controls per snapshot and limits each file to 5 MB. It supports explicit IDs, data-task and data-effect attributes. The inspector compares form defaults, selected options, field constraints, field order and declared link destinations. It checks for conflicting action words. A stable status describes selected metadata only. A matching label cannot prove equal behavior. Never trust metadata alone. The analyzer does not execute uploaded code, infer arbitrary JavaScript behavior or write to external sites. Only the example consumes the ID map. The separate library lab simulates seven action changes.

## Verification
Run bash verify.sh from the repository on Ubuntu. It expects the Cognizant clone under ~/Projects/AgentBridge/reference/agentic-web, Node 22+, Playwright and Brave or Chromium. Set CHROME_BIN for a custom path. For a new machine install Playwright and Brave or Chromium first. The script also detects the local Codex Playwright folder and no longer launches the internal Brave Snap executable. Use bash verify.sh --install-browser to download Chromium through Playwright if no compatible browser exists. The conformance tool may require Chrome specifically. See its README for optional live provider tests. Do not commit credentials.
Use node test.mjs, node controls.mjs and node audit.mjs for local checks. The controls test uses a simulated page. The benchmark gives the median of nine warm Node runs with synthetic labels and includes JS-to-WASM conversion. These are neither browser timings nor production accuracy measurements. The 120 cases vary ten metadata patterns. A successful scripted test does not verify a live provider.
Rebuild with bash build.sh and python3 offline.py from the project root. The browser build uses the original Rust function with a bounded UTF-8 buffer. Use cargo test --locked --manifest-path core/Cargo.toml for native tests.

## Test coverage

- Run `node --test tests/*.test.mjs` for the contract, interface and agent tests. The interface tests use a simulated document. The agent test uses the Cognizant runtime with a scripted model. It checks for unexpected network requests and changes to the library.
- Run `python3 tests/snapshots.py` with Beautiful Soup 4 and the reference clone. This test reads 37 controls across three sample pages. It checks unchanged controls and changes to destinations. It also checks the North Hall contract.
- Run `bash verify.sh` for the browser tests and the official local checks. The browser tests check four screen widths, the JSON file, the import and the rollback.
- Use the official provider selector for a separate live test. Use a visitor key only in the provider panel. The offline file omits the agent.
- The agent exposes one local read action. It shares no actions across sites. The optional CRUSE interface stays off.

## Hosting and privacy
Publish only site/ as the static output directory on Cloudflare Pages. Keep _headers, .well-known, and the runtime. No build command or server secret is necessary. Open the assistant panel on the hosted page to select a provider with a visitor key. Provider requests may cost money. The assistant reads library results and HTML counts and up to eight issue summaries with status and intent. It cannot approve a repair. Do not paste secrets into chat. Check the public URL with the official conformance script before submission.
For a local preview use:
    node ~/Projects/AgentBridge/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs site --host 127.0.0.1 --port 8174

The runtime and modified assistant templates come from https://github.com/cognizant-ai-labs/agentic-web. See COGNIZANT-LICENSE and site/runtime/LICENSE.txt.
59efd7299d35fc4b49153d3c8436178a2c523254

## Project folder and releases
Run commands from the root of your review checkout. Use core/ for Rust changes and site/ for the dashboard, sample library and agent files. The sibling rust-core and Cognizant reference folders are not the active application.

Run bash package.sh after a clean Git update. It runs local checks and creates releases/<commit-prefix>/ with the offline HTML, the source ZIP, the Pages ZIP, documentation, test results, benchmark, exact commit and SHA-256 checksums. The Pages ZIP contains only the site. Upload only that ZIP to Cloudflare. Git tracks the inputs and packaging script. Local releases stay outside Git history. Packaging does not verify a browser or live model.

## Dashboard

The Inspector and Repair tests tabs share one assistant. A tab change keeps the current approvals. The Inspector draws a link between the original control and the candidate. A check mark means the user approved the export. The library still needs the exported file. The offline version omits the assistant. The dashboard respects the reduced motion preference.

Design references from [Richard Eve's reel](https://www.instagram.com/reel/DhHv0TxhNtx/) include [affectUI](https://www.affectui.com/), [HorizonX](https://horizonx.so/), [Libraries.dev](https://libraries.dev/), [Bencho](https://bencho.dev/), [BoardUI](https://www.boardui.com/), [beUI](https://beui.dev/), [Transitions.dev](https://transitions.dev/), [Arc UI](https://uiarc.dev/), [Kobra](https://kobra.systems/), and [Evil Charts](https://evilcharts.com/). The dashboard uses local CSS and SVG graphics. The build bundles Preact and the Inter font locally.

The dashboard starts in dark mode. Select Light mode to change the theme. The browser stores the choice when local storage is available. Open AI model settings below the chat to select a provider.

All visible comparison lines move continuously unless the visitor requests reduced motion. A red cross still indicates a blocked repair. On browsers with customizable native selects, the scenario picker uses a glass surface. Older browsers keep their native menu. The sample library has a separate dark/light switch. It inherits the dashboard theme until the visitor chooses a library theme.

The normal dashboard uses static glass reflections and uses a small blur on the header, the dialog backdrop and the open menu. It pauses comparison animations outside the viewport. Add `?fps=1` to the page URL to see the approximate frame callback rate and the longest frame gap in each sample. The number depends on the display, browser and active workload. It is not a GPU benchmark. The hosted UI test checks the agent card and detail window in both themes.

## Review version 0.8
- Open Repair tests. Follow the three steps above the checks. Only the simulated library runs a trial.
- Choose Restaurant in the inspector to compare table search buttons. Choose Hotel to see a payment permission change. Both examples use small HTML samples. Neither sends a request.
- Open Repair history to view the last 25 events in this tab. Reload the tab to clear the history. Undo removes a pending approval. It does not change a file that you exported earlier.
- The hosted browser test saves three screenshots and a scroll report under releases/review. The report measures frame callbacks over a three-second scroll at 1280 × 600. The 95th percentile indicates the gap that 95 percent of the samples did not exceed. Compare runs on the same device. Use ?fps=1 for a separate check on your display.
- See SUBMISSION.md for the demo script and review checklist.

## Version 0.9
Select Local check for a rule-based summary without a provider request. The panel also opens after a failed AI turn. Expand chat enlarges the assistant. Escape restores the dashboard. Use Save and start to activate a model. Save setup only stores the profile.

Each inspection returns only the active tab. Switch to Repair tests for the library simulation. The Inspector returns the HTML summary. The summary includes up to eight issues with up to four numbered candidates each. It excludes raw labels and IDs. A match confirms only the declared attributes. A similarity score cannot prove the result of a website action.

The runtime retries a model request once after HTTP 503 with a short delay. It skips long or unsupported Retry-After values. It never replays a website action. A retry can consume provider quota. The original turn deadline still applies.

## Release review
Run the following commands from the repository root. The optional document paths require local copies. No test publishes a document or contacts its original site.

```bash
python3 tests/snapshots.py /usr/share/doc/{restic/html/search.html,python3-passlib/html/index.html,zlib1g-dev/examples/zlib_how.html,python3-pip/html/search.html}
bash package.sh
python3 tests/release.py "releases/$(git rev-parse --short=12 HEAD)/AgentBridge-Pages.zip"
```

Run bash tests/documents.sh on a system with the listed Ubuntu documentation packages. The local run used 12 independent documents with 1,796 controls. The adapter replayed unchanged inputs and simulated destination changes or disabled controls. These tests exclude live website scripts and browser layout. Document versions affect the counts.

## Large snapshots
The inspector shows 12 results per page with changes first. An audit export includes all pages. For more than 80 controls on either side, the engine checks existing IDs first. Otherwise it selects the same control type and destination. More than 32 candidates in a group require a smaller section. The engine withholds export for that row. A label over 100 characters also requires review. A change to a destination can appear as a missing match. HTML alone cannot establish actual behavior.

## Architecture
```mermaid
flowchart TD
 A[Two HTML snapshots] --> B[Inert browser parser]
 B --> C[ID and route index]
 C --> D[Contract checks]
 E[Rust and WebAssembly label scores] --> D
 D --> F[Inspector and local report]
 F --> G{Human approval}
 G -->|Eligible and approved| H[JSON map]
 H --> I[North Hall sample library]
 F --> J[Read-only summary of active tab]
 K[Separate simulated trials] --> J
 J --> L[Optional AI explanation]
```
