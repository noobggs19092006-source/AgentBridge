# AgentBridge review

The starting point was commit `65e297877fa8` on `demo-visual-review`. The branch name is `studio-prism`.

## Demo for a judge

1. Select **Look-alike trap** in the scenario list.
2. Compare **Reserve book** with **Reverse book**. The second control cancels a reservation.
3. Show why the higher label score fails. The declared task changed.
4. Select **Preview controls** to see the labels and form field counts.
5. Select **Review repair**. Check the task, permission, form fields and destination.
6. Select **Approve repair** for the example. Export the mapping.
7. Open **Sample library**. Select **Restore original ID**. Select **Try integration**.
8. Import the exported file. Confirm the change in the library.
9. Select **Try integration** again. Confirm the reservation.
10. Return to the inspector. Select **Hotel · payment change**.
11. Select **Local check**. The updated control requests an irreversible payment. The inspector blocks the repair.

The comparison checks declared properties. A match does not prove that the live website performs the same action.
The sample library stores the mapping in its browser. It stores reservations only for the current page session.
The inspector keeps approvals in memory. A source edit clears the approvals.

## Responsibilities

| Area | Files | Responsibility |
| --- | --- | --- |
| Visual system | site/design.css, ui/atoms | Theme tokens, native controls, icons, focus and reduced motion |
| Comparison | ui/molecules, ui/organisms | Render the controls and the evidence from an audit row |
| Interaction | ui/containers | Manage the dialog, previews and assistant suggestions |
| Integration | ui/index.tsx, site/app.js, site/studio.js | Connect Preact to the existing DOM, route the views and manage the audit state |
| Data | ui/api.ts, site/site-actions.js | Share one WebAssembly load, bound the wait and retry once on failure |
| Assistant | site/help.js, site/runtime | Show the local result and keep the original provider client in charge of model requests |
| Release | scripts/build.mjs, offline.py, package.sh | Build local assets, enforce size limits and prepare archives |

Use the existing contract functions for every decision. Only the inspector controller calls `remap` after approval.
Keep the runtime slots and the original IDs. Change the TypeScript sources instead of the generated `site/ui.js`.
The dashboard uses the URL fragments `#studio` and `#lab`. It keeps both views in memory.
The assistant fills a draft when you select a question. You control when it sends the message.
The preview uses an empty iframe sandbox and a policy that denies network access. It reconstructs text from the snapshot.
It does not execute the imported document or reproduce the website theme.

## Review checks

- Run `npm run check` for TypeScript, the Node tests, the offline controls and the metadata checks.
- Run `CHROME_BIN=/snap/bin/brave npm run test:ui` for the local Chromium tests. Set `CAPTURE=1` to save screenshots in `releases/review`.
- The tests cover 13 widths. They check the dark and light themes at 390 and 1440 pixels.
- The browser tests intercept provider requests. They use a stand-in key and scripted replies. They do not validate a live provider.
- Run `CHROME_BIN=/snap/bin/brave bash verify.sh` on a host with the Cognizant reference checkout for the official local check.
- The offline page contains the inspector and the library trial. Open the hosted review to use the assistant.
- The static site uses local files. Cloudflare can revalidate the assets on each visit. The review process does not publish files.

## Design references

The assistant uses an original SVG line pattern. [OrbUI](https://orbui.dev/) informed the shape.
[OriginKit](https://www.originkit.dev/) informed the small control transitions.
[Aurora Fjord](https://ascii.rest/aurora-fjord/) inspired the dotted light pattern behind the heading.
The website loads no scripts, fonts or assets from these sites.
