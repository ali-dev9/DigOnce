# Dig Once handoff

Updated 2026-12-19 23:21 PKT. Final submission fixes are in the local main branch. The Vite production preview is running at http://127.0.0.1:4173/#workboard.

## Current state

Workboard, Work Orders, and Conflicts are implemented. The exact Market Service Lane demo runs locally with saved suggestions or manual entry. Confirmed work orders and explicitly saved paving revisions survive browser refresh. A nearby Main Road job stays separate. The ambiguous example requires a segment choice and preserves a receipt-based date condition. Save is enabled when a changed proposed date reaches **Ready for review**.

The React, TypeScript, Vite, CSS, and Motion app, Cloudflare Worker, npm lockfile, tests, and production output are in this workspace. Dependencies, cached archives, build logs, and screenshots are on D:. Git was initialized on main for the submission.

## Last completed step

Diagnosed the published AI timeout, updated the Worker and browser deadline, and corrected the empty Workboard status. Prepared the source and docs for a local submission commit.

## Final submission verification

- The deployed [Dig Once Worker](https://dig-once.roomroute-lahore.workers.dev) was serving version 08cbcff0-5663-4432-a3f2-73b124c29f69 when checked. Two same-origin synthetic POSTs to `/api/parse-work-order` returned HTTP 504 and `{"code":"timeout"}` in 9526 ms and 9571 ms. That code comes from the local 8-second deadline around `env.AI.run()`. The browser also had an independent 11-second deadline. The public probes expired before a model payload reached the decoder.
- Compared the non-streaming request with the Gemma model schema and the response decoder with both documented envelopes. Kept the model, request parameters, validation, and manual or saved-example fallback. Raised the Worker deadline to 30 seconds and the browser deadline to 35 seconds. An empty provider reply now yields `invalid_output` instead of sharing the deadline sentinel. [Gemma 4 model schema](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) · [Workers AI JSON Mode](https://developers.cloudflare.com/workers-ai/features/json-mode/)
- Workboard now shows **No utility orders recorded for this segment** in neutral text when Market Service Lane has no recorded utility orders. The paving job row also uses neutral text until a utility order is recorded. Scheduling and save rules are unchanged.
- The pinned local Wrangler runtime first rejected the Worker entry point because it exported a numeric constant. Moving the shared API constants out of the entry point let `wrangler dev --local` start. The homepage returned HTTP 200, a GET to the API returned 405, and a synthetic POST returned HTTP 503 with `provider_unavailable` in that local mode. Live inference on the revised deployment still needs the owner redeploy.
- `npm.cmd run deploy:check` passed typecheck, the production build, and the Wrangler deployment dry run. `npm.cmd test` passed 24 tests, including a Gemma chat response delivered at 15 seconds, the timeout response, and empty model output. `npm.cmd run test:browser` passed with the neutral Workboard state, the saved and manual paths, the scheduling demo, and a mocked AI reply delivered after 12 seconds.
- `git check-ignore -v` verified all 12 sampled paths for node_modules, dist, .runtime, .wrangler, dotenv files, Wrangler dev variables, .npmrc, .secrets, and private-key files. The local branch is `main`.

## Earlier release checks

Run in `D:/2 Projects/00 - Active/DigOnce`. During verification, the existing Node 24 installation was placed first on PATH.

- `npm.cmd run dev -- --strictPort` served the app on 5173. The homepage returned 200 and the Vite API returned 503 with `no_binding` for a valid excerpt.
- `npm.cmd run typecheck` passed.
- `npm.cmd test` passed all 22 scheduling and mocked Worker checks.
- `npm.cmd run deploy:check` ran `npm run build` and completed the Wrangler deployment dry run. Output is under `dist/` and `.runtime/worker/`.
- `npm.cmd run preview -- --strictPort` served the production bundle on 4173.
- `npm.cmd run test:browser` passed the exact pasted fixture, missing finish, same-street conflict, confirmation highlight, cross-year preview and card movement, save and reload, Main Road negative case, ambiguous segment validation, manual fallback, keyboard focus, and reduced motion. Captures are under `.runtime/browser-checks/`.
- `npm.cmd ci --dry-run --offline --cache .runtime/npm --no-audit --no-fund --ignore-scripts --loglevel error` validated the lockfile plan. A fresh registry install could not run because this session's registry access was blocked and automatic approval rejected escalation. Verification used staged packages on D: and Motion archives whose integrity matched npm.
- `npm.cmd run whoami` failed to reach Cloudflare authentication and reported no usable login. `node scripts/wrangler.mjs dev --local --ip 127.0.0.1 --port 8787 --show-interactive-dev-session=false` hit a local Windows runtime termination. Retrying with the AI binding removed produced the same startup failure. Local browser verification uses Vite.

## Visual QA on 19 Dec 2026

The before and after sets under .runtime/browser-checks/before and .runtime/browser-checks/after each contain the first-load Workboard, analyzed Roman Urdu example, scheduling warning, and 2 Jan 2027 preview at 1440 px, 390 px, and 320 px.

| Screen | What looked wrong | Fix verified in Chrome |
| --- | --- | --- |
| Ward map | The selected road label measured 7 px high at 320 px and Main Road’s pale dashes were easy to miss. | The label now measures 15 px high. The map retains the key street and landmark labels with a darker dashed Main Road. |
| Workboard | At 320 px the paving decision was 640 px down. Duplicate links competed with the next action. | The decision starts at 277 px. Upcoming jobs sit under the decision on desktop, moving from 776 px to 497 px. |
| Work Orders | Intake controls and the open examples list pushed the analyzed form to 887 px at 320 px. The blank finish looked like an ordinary field. | Examples collapse after analysis and the finish field carries a matching amber cue. The suggestion now starts at 650 px and Confirm is the only filled action after analysis. |
| Conflicts dates and actions | At 320 px the dates and buttons stacked, and the proposed date lacked an equally prominent day-first summary. | Both dates align at 320 px, the date picker remains available, and Reset and Save share one row. The timeline starts at 712 px, up from 899 px. |
| Conflicts timeline | The warning-to-preview change repositioned the timeline and rescaled the utility bar. | Date ticks align to the rail. In the exact demo the panel top, ticks, and utility bar stay fixed while the paving card moves. |

- The Vite production build and typecheck completed through `npm.cmd run build`. `npm.cmd test` passed all 22 tests. `npm.cmd run test:browser` passed the demo flow, focus, persistence, date alignment, motion, and reduced-motion checks. The inspected states fit all three widths.
- Checked contrast on the rendered palette. Ink on canvas 13.65:1, muted text on paper 6.32:1, primary button text 7.52:1, amber status text 6.63:1 or higher, Ready text 7.05:1, focus ring against canvas 9.37:1, and the revised neutral control outline 3.46:1.
- The extra 390 px mock capture verified the AI suggestion heading and missing-finish cue with an intercepted API response. The actual demo runs used the saved Roman Urdu fixture. Live AI still requires deployment.
- README now cites the SPPRA Korangi leak-repair work order, the Commissioner’s 8 November 2026 road-cutting notice, and the Auditor-General’s KMC restoration finding. The legacy SPPRA host raised a TLS certificate error in the research verifier. The public document was retrieved separately and matched the indexed description.

## Deployment and next action

The public Worker still runs the prior version. The revised bundle and Worker are ready to redeploy from the local commit. Run these commands in PowerShell from the project with the intended Cloudflare account signed in.

~~~powershell
Set-Location -LiteralPath 'D:/2 Projects/00 - Active/DigOnce'
$env:PATH = 'D:/System/nvm/v24.11.1;' + $env:PATH
npm.cmd run whoami
npm.cmd run deploy:check
npm.cmd run deploy
~~~

If Wrangler asks for authentication, run `node scripts/wrangler.mjs login` and repeat `npm.cmd run whoami`. Use the existing host. A fresh local checkout can restore dependencies with `npm.cmd ci --cache .runtime/npm --no-fund --no-audit` if needed.

After deployment, open [Work Orders](https://dig-once.roomroute-lahore.workers.dev/#work-orders) and analyze the synthetic text below. Expect an **AI suggestion** for Market Service Lane with the 30 Dec 2026 start and 31 Dec 2026 finish. The exact saved demo note still loads the saved suggestion deliberately.

> QA only. Water Utility will trench Market Service Lane from Water Tank to Market Gate. Start 30 December 2026. Expected finish 31 December 2026.

The same HTTP check can be rerun from PowerShell using Node 24.

~~~powershell
@'
const origin = 'https://dig-once.roomroute-lahore.workers.dev';
const excerpt = 'QA only. Water Utility will trench Market Service Lane from Water Tank to Market Gate. Start 30 December 2026. Expected finish 31 December 2026.';
const response = await fetch(origin + '/api/parse-work-order', {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json' },
  body: JSON.stringify({ excerpt }),
  signal: AbortSignal.timeout(40000),
});
const { code, suggestion } = await response.json();
console.log({ status: response.status, code, suggestion });
if (response.status !== 200 || suggestion?.segmentId !== 'market-service-lane') process.exitCode = 1;
'@ | node --input-type=module -
~~~

Remote submission of `main` and the Cloudflare redeploy are owner actions.

## Open issues

The revised live AI path is pending owner redeploy and an HTTP 200 probe. The local Wrangler runtime serves the revised Worker but its explicitly local mode has no supported live AI binding. The earlier motion reference clone was blocked at its requested destination, so the implementation used official Motion documentation. No external reference commit hash is available.

## Exact demo

1. Open **Work Orders**. Paste “Market wali gali, tank se gate tak pani ki line ki khudai, 30 Dec.” and select **Analyze excerpt**, or open **Market lane · demo** directly.
2. Review **Water trench**, **Market Service Lane**, and the **30 Dec 2026** start. The blank expected finish shows **Needs confirmation**.
3. Enter **31 Dec 2026** as the expected finish and select **Confirm work order**. The confirmed street highlights and **28 Dec 2026** paving shows **Scheduling conflict**.
4. Preview **2 Jan 2027**. Watch the paving card move and check **Ready for review**. Select **Save revision** and refresh to see **2 Jan 2027** as current paving.
5. **Nearby Main Road** overlaps the revised paving date on a separate segment. **Ambiguous location** leaves the segment and dates blank and retains the receipt condition. A different excerpt without live AI gives a path to **Enter manually**.
