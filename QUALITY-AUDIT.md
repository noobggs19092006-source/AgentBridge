# Quality audit — 2026-12-22

Scope: public visitor test and private repository source review. No live payments,
third-party traffic tests, credentials, or real reservations.

## Reproduced on the public v1.0 candidate
- A hidden bookId value changed from bk1 to bk2. The inspector still offered a repair.
  The old field signature omitted default values.
- The hotel permission change blocked the repair.
- Two candidates remained ambiguous.
- The reservation lab reached 5/5 checks after approval. A duplicate reservation failed.
- The public interface loaded in both light and dark modes without a model key.

## Changes and checks
- Compare default values, checked flags, select option values, labels, selection and
  disabled states, effective disabled state, additional constraints and field order.
- Include form-associated elements and link target/download/ping metadata.
- Reject labels with conflicting action words.
- Regenerate the offline HTML and add 12 regression tests. Add three real-browser
  HTML cases to the existing browser test.
- Node: 80/80 automated tests, all seven demo cases, simulated controls and 120
  synthetic metadata cases pass.

The baseline files were recovered from the private GitHub repository and verified
against their Git blob hashes. The two large public assets also matched those hashes.
The public browser test used only the demo; no provider key was used. The local
Chromium executable is missing, so the expanded Playwright suite still needs a
browser run. The external Cognizant reference checkout is not available here.
The static inspection cannot prove the behavior of arbitrary JavaScript or backend
code. It cannot guarantee the safety of a repair. A human must review it.
