# Project competency evidence

Use this log for the final walkthrough. A code feature is evidence of an artifact; each student should also explain, test, and adapt their own work.

## Build Creator evidence

- [ ] Use keyboard only to select a survivor, choose items, save a build, expand its details, load it, remove it, and create a share link.
- [ ] Reload the page and confirm saved builds remain.
- [ ] Open a shared link; then try an unknown survivor and unknown item.
- [ ] Put malformed browser storage data in the buildFromData key and confirm the page still loads.
- [ ] Explain the API request, response status check, JSON parsing, and loading/empty/error states.
- [ ] Inspect the API requests and responses in browser developer tools; record two cases.
- [ ] At phone width and 200% zoom, confirm all controls reflow without horizontal scrolling.
- [ ] Use a contrast checker on text, rarity labels, buttons, and focus outlines.
- [ ] Add one item or survivor through the data/API flow and explain the change.

## Team collaboration record

Group members: Scott Slater and Von Hammon.

| Milestone or task | Person who did the work | Review feedback and response | Integration decision |
| --- | --- | --- | --- |
| Build Creator feature | Fill in actual owner(s) and task details | Fill in a real review and response | Fill in the final choice and reason |
| Gallery and About pages | Fill in actual owner(s) and task details | Fill in a real review and response | Fill in the final choice and reason |

## Recorded debugging finding

The saved-build reader previously parsed browser storage without catching malformed JSON. Expected: the page should still load and show an empty saved-build list. Risk found by code inspection: invalid JSON could stop page initialization. Fix: the storage module now catches parse errors and returns an empty list. The production build and ESLint pass; complete the malformed-storage browser walkthrough above before marking this fully verified.

## Decision and debugging record

For each real issue, record:

- Symptom and expected behavior:
- Actual behavior:
- Evidence inspected (console, DOM, network, or measurement):
- Root-cause hypothesis and evidence:
- Fix:
- How the fix was verified:
- What to inspect next if the issue returns:

For each team decision, record the alternatives considered, the chosen option, and why. Do not mark a verification complete until a team member performs it.

## AI use record

AI assisted with code organization, accessibility ideas, and implementation suggestions.

- Prompt or task where AI helped:
- Suggestions accepted:
- Suggestions changed or rejected, and why:
- Documentation, browser inspection, build, or experiment used to verify:
- Explain one changed feature without relying on the AI conversation:

## Build, performance, and deployment record

- Production build command and result: `npm run build` succeeded on 2026-12-09; all five HTML pages were generated.
- Largest generated JavaScript/CSS asset and compressed size: Build Creator JavaScript, 8.21 kB (2.89 kB gzip); Build Creator CSS, 4.62 kB (1.10 kB gzip).
- Performance or image behavior checked: Gallery placeholders use CSS gradients and load no image files.
- One improvement and its tradeoff: replaced a favicon-as-gallery-image placeholder with CSS panels; the page avoids broken or unlicensed image requests, but still needs approved artwork for a finished gallery.
- Deployed URL and local/production difference checked: GitHub branch is pushed; deployment verification remains to be completed.

Additional implementation notes:
- The Build Creator requests `everyItem` and `survivor/everySurvivor`, checks `response.ok`, parses JSON, and provides loading, empty, and error states.
- Search, rarity filtering, sorting, four-item validation, browser storage, shared URLs, and saved-build details are in the active tracker modules.

Be ready to add one item or survivor, explain where its data comes from, and show how the page responds to an invalid URL or saved value.