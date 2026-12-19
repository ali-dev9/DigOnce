# Dig Once decisions

## 2026-12-19 18:17 PKT · Initial scope
- Choice: Build the complete fixture and manual scheduling flow first, then verify the scheduling rules before adding Workers AI and motion.
- Reason: The hackathon demo must run locally without provider access.
- Effect: Bundled synthetic data and localStorage will support the demo. The release will target Cloudflare Workers static assets with a same-origin API.
- Validation: Workspace is empty. Implementation and deployment checks are pending.

## 2026-12-19 18:28 PKT · Fixture flow and scheduling
- Choice: Use two explicit street IDs and keep original excerpts separate from editable work order fields. Store confirmed orders and saved paving dates under one browser storage key.
- Reason: A work note can name a nearby street, omit its finish, or refer to a condition rather than a start.
- Effect: The form leaves ambiguous segments and missing dates blank. Paving is flagged on or before a same-segment confirmed finish. A proposed date stays local to the Conflicts screen until saved.
- Validation: Three screens, three fixture scenarios, and targeted tests are in place. Execution is pending dependency availability.

## 2026-12-19 18:28 PKT · Motion reference fallback
- Choice: Use official Motion for React documentation. The requested shallow clone could not create D:/Projects/_references/emil-animation-skills because this session has write access only to the workspace.
- Reason: The fallback keeps the build inside the authorized workspace and uses one npm animation runtime.
- Effect: Use a brief street highlight and a translated paving card with reduced-motion handling.
- Source: https://motion.dev/docs/react-animation and https://motion.dev/docs/react-accessibility. Git commit unavailable because the clone failed.
- Validation: Documentation reviewed. Interaction verification is pending.
## 2026-12-19 18:42 PKT · Workers AI and fallback
- Choice: Use one same-origin JSON endpoint with the requested Gemma model through the Worker binding. Use the fixed candidate list and short excerpt and return editable fields.
- Reason: The model is useful for extracting messy work notices and the paving rule has to stay predictable. Provider failures must leave a usable path through the demo.
- Effect: The server rejects malformed results, unknown enums or segments, invalid dates, and ungrounded evidence. Local Vite routes to the missing-binding fallback, and exact saved excerpts use clearly labeled saved suggestions.
- Source: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/ and https://developers.cloudflare.com/workers/static-assets/routing/worker-script/.
- Validation: 22 scheduling and mocked endpoint checks passed with dependencies staged from D:. Live inference remains unverified.

## 2026-12-19 18:42 PKT · Responsive workboard and motion
- Choice: Use a bespoke schematic street diagram and warm civic workboard, with a drawn segment highlight and a sliding paving marker. Motion respects the system reduced-motion preference.
- Reason: The decision should stay understandable on a narrow screen and during date changes. There were no workspace mockups.
- Effect: The current schedule and reason stay visible while previewing a revised day. Mobile content stacks while preserving visible labels and keyboard navigation.
- Validation: Source implemented. Browser verification and production build are pending Motion package availability.
## 2026-12-19 18:54 PKT · Release dependencies and first browser run
- Choice: Stage dependencies on D: from existing cached installations and use the official npm archives for Motion and its animation dependencies. Commit exact direct versions and an npm lockfile with official registry URLs and integrity values.
- Reason: The restricted shell could not reach npm. The staged packages allow real build and browser checks in this workspace.
- Effect: The application builds with the actual Motion runtime and no dependency is loaded from a CDN by the application. The npm dry run validated the lockfile dependency plan.
- Source: https://registry.npmjs.org/motion/-/motion-12.23.24.tgz and the D: npm cache. All four animation archives matched their npm SHA-512 integrity values.
- Validation: Typecheck, 22 unit tests, the first production build and Wrangler deploy dry run passed. Headless installed Chrome passed the desktop demo and 390 px reduced-motion flow. Wrangler whoami failed with blocked network access and did not verify publish authorization.

## 2026-12-19 18:54 PKT · Narrow-screen date preview
- Choice: Place the timeline directly below the date controls on mobile. Show the proposed day and month in text alongside the browser's date field and give the segment select full width.
- Reason: Initial Chrome captures showed that the mobile map pushed the timeline down and the date input used the browser's month-first formatting.
- Effect: The preview remains near the warning and reads as 2 Jan 2027 independently of browser input formatting.
- Validation: Initial screenshots inspected. Rebuilding and rerunning the final browser suite, including a 320 px layout check.
## 2026-12-19 18:59 PKT · Final release verification
- **Choice.** Use Vite for the account-free demo and the validated Wrangler configuration for publishing. Save a paving date only when the proposed schedule is Ready for review.
- **Reason.** Vite ran the full prototype locally. Wrangler's local Windows runtime exited during startup with and without the AI binding in this session. The publishing dry run could still build and bundle the Worker.
- **Effect.** The preview and manual workflow are ready. Publishing and real inference are owner-side actions after Cloudflare authentication is verified. The workspace started without Git metadata, so the files and lockfile are saved in place.
- **Source.** https://developers.cloudflare.com/workers/static-assets/routing/worker-script/ and https://developers.cloudflare.com/workers-ai/platform/pricing/.
- **Validation.** Final typecheck, 22 tests, Vite production build, Wrangler deployment dry run, and installed Chrome checks at desktop, 390 px and 320 px passed. Chrome confirmed the warning, reschedule animation, reduced motion, explicit save, refresh persistence, nearby segment separation, ambiguity, missing finish, and manual fallback. Live provider and deployed routing remain unverified.

## 2026-12-19 19:16 PKT · Visual QA baseline
Reviewed the existing captures and opened the running production preview in installed Chrome at 1440 px, 390 px and 320 px. Captured Workboard on first load, the analyzed Roman Urdu example, the conflict, and the 2 Jan preview under .runtime/browser-checks/before.

| Screen | Observed issue | Planned fix |
| --- | --- | --- |
| Ward map on Workboard and Conflicts | Road label height shrank to 7 px at 320 px, and the pale Main Road dashes were hard to follow. | Enlarge the small-map road and landmark labels, omit secondary labels at compact widths, and darken the separate dashed route. |
| Workboard | Three paths to intake or paving repeated the navigation. At 320 px the paving decision began 640 px down and the first job began below 1100 px. | Put the decision first on phones, pair it with upcoming work on desktop, and consolidate the duplicate links. |
| Work Orders | At 320 px, stacked intake buttons and the expanded examples kept the editable suggestion below 887 px. The blank finish looked like any other input. | Collapse examples on analysis, reduce intake emphasis, and link an amber missing-date cue to the finish field. |
| Conflicts comparison | The current date was prominent while the proposed date was small and month-first. At 320 px the dates and actions each stacked, with the timeline beginning 899 px down. | Give both dates matching day-first summaries, keep the narrow date and action pairs together, and show the current status separately only when there is a distinct preview. |
| Conflicts timeline | Switching from warning to preview moved the timeline up 16 px on desktop and 20 px at 390 px. The date axis also changed, so the utility bar moved with the paving marker. | Reserve room for the result copy, start with a stable review window, and align date ticks with the plotted rail. |
## 2026-12-19 19:27 PKT · Visual polish verified
- **Choice.** Consolidated Workboard actions, enlarged compact map labels, gave the editable order and its missing finish priority, and kept the conflict preview aligned and steady.
- **Reason.** The actual 320 px captures showed unreadable map labels and buried decisions. The exact scenario also moved the chart vertically at desktop and 390 px when the result changed.
- **Effect.** The decision moved from 640 px to 277 px on the 320 px page, the analyzed form moved from 887 px to 650 px, and the timeline moved from 899 px to 712 px. The final warning and preview share the same timeline position at all three widths. Scheduling and save behavior were retained.
- **Sources.** SPPRA serial 18154, Commissioner Karachi road-cutting notice 2026-42, and the Auditor-General’s KMC audit for 2025–26, section 1.2. The README links each record and labels the demonstration fictional.
- **Validation.** Vite production build and typecheck, 22 unit tests, and installed Chrome browser checks passed. Before and after captures at 1440 px, 390 px, and 320 px are under .runtime/browser-checks. The added checks cover aligned dates and actions, fixed timeline geometry, collapsed examples, and the finish warning association. A mock confirmed the separate AI heading.


## 2026-12-19 23:21 PKT · Submission fixes
- **Choice.** Present an empty Workboard segment neutrally and keep the existing scheduling result logic. Give Workers AI 30 seconds and the browser 35 seconds to obtain a suggestion.
- **Reason.** The two live probes returned HTTP 504 and the timeout code from the Worker’s 8-second deadline. No model payload reached validation. The browser’s 11-second cutoff also needed to move.
- **Effect.** Slow valid replies can reach review. The manual and saved-example paths remain available. Shared API constants live outside the Worker entry point to satisfy the pinned local Wrangler runtime.
- **Validation.** Production build, Wrangler dry run, 24 unit tests, installed Chrome flow and delayed-AI checks, local Wrangler API routing, and Git ignore checks passed. The owner will deploy and verify the revised live endpoint.
