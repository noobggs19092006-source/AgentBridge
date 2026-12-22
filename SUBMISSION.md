# AgentBridge

## Devpost draft

A site changes a button. An agent loses its connection. Which control can safely replace the old one?

AgentBridge compares two HTML snapshots in the browser. Rust and WebAssembly measure label similarity. A separate check compares the task, permission, form fields and destination. A similar name alone cannot authorize a repair. The reviewer can inspect a proposal, undo approval or export a JSON map. North Hall Library can import that map and use the new control.

The repair lab shows why this matters. “Reverse book” looks more like “Reserve book” than “Reserve title” does. But it cancels the reservation. The lab rejects that candidate and tests the compatible action on temporary records. A person must approve the change.

The agent can read a summary of the inspection and the lab results through a local website action. It cannot approve a repair. The tool excludes source HTML. The visitor selects the model provider. The inspector and lab also work without a model.

The inspector checks declared information. It cannot prove what an arbitrary website does at runtime. The lab tests only its own sample functions.

## Video script and shot list · AgentBridge

| Time | Screen | Entrant narration |
|---|---|---|
| 0–12 s | North Hall, Restore original ID, Try integration | The library changed one button. The page works for people, but the old integration cannot reserve a book. |
| 12–28 s | Inspector, Renamed control, Review repair | AgentBridge compares both pages. The ID changed from hold to reserve-title. The task, permission, fields and destination still match. I review the proposal. |
| 28–43 s | Export the map, import it in the library, confirm and retry | I approve the map and import it into the library. The same integration now finds the button. Here is the reservation. |
| 43–64 s | Repair tests, Renamed function | This separate simulation tests a harder case. Reverse book has a higher label score. It cancels a reservation, so the lab blocks it. Reserve title passes all five trial checks. |
| 64–78 s | Ask the connected assistant why the trial passed | The agent reads the test results through a local action. It can explain the decision. Only I can approve it. |
| 78–94 s | Review repair, Confirm, Reserve, Confirm | I approve the change. All five checks now pass. I can reserve the book. |
| 94–105 s | Inspector, Hotel, then Repair history | The hotel example adds payment permission. AgentBridge blocks the change. The history shows what I reviewed. |

## Before publication

1. Run bash verify.sh. Check the screenshots and scroll report in releases/review. Check the agent card and expanded view in both themes.
2. Use an existing free connection only. Ask why the trial passed. Confirm that the tool reads the results. Verify that the agent cannot approve a repair. Never record the provider settings or a key.
3. Record the browser with your own narration. Use only footage that shows actual results. Keep the video under two minutes. Remove third-party marks and private information.
4. After review, publish only AgentBridge-Pages.zip on Cloudflare Pages. Check the public manifest, runtime, interface and provider settings. Run the official check against the HTTPS URL.
5. Upload the public video to YouTube. Add the website URL, video URL, description and at least one screenshot to Devpost. Check all links without a login.
6. Submit before 11 January 2027 at 21:30 IST. Keep the site free and available through 19 January at 06:00 IST.

[Official rules](https://cognizant-agenticweb.devpost.com/rules)

## Review notes
Use the three screenshots from releases/review only after you check their contents. Keep credentials and provider settings out of the recording. For a short hotel demo, select Hotel · payment change. Ask “Which permission changed? Should I approve this repair?” Expect write → irreversible and a blocked repair. If the provider fails, show Local check and identify it as a local rule check. Keep the site private until approval.

For Cloudflare Pages direct upload, select the Pages archive only. After publication, verify the root URL and check the response headers for the manifest and network JSON. Confirm that the public site serves the runtime, WebAssembly and both .well-known files. Run the public conformance check against the HTTPS address. Do not use --local-site for that check.

## Optional evidence for the demo
The local replay covered 1,796 controls in 12 independent HTML documents. The largest document contained 1,361 controls. All original controls matched unchanged copies. After simulated route or availability changes, no control qualified for automatic export. The test did not run scripts on live websites. Show the change list before the unchanged controls. Use the local rule check if the model cannot answer.
