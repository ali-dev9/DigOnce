# Dig Once

Dig Once is a civic hackathon prototype for a municipal works coordinator reviewing when a street can be paved. It brings a schematic ward map, utility work orders, and a date preview into one workspace.

## Run on Windows

Use Node.js 24 and its bundled npm. Run these commands from the Dig Once directory on D:.

```powershell
New-Item -ItemType Directory -Force .runtime/npm,.runtime/temp | Out-Null
$env:TEMP = (Resolve-Path .runtime/temp).Path
$env:TMP = $env:TEMP
npm.cmd ci --cache .runtime/npm --no-fund --no-audit
npm.cmd run dev
```

Open the loopback URL printed by Vite. No Cloudflare account is needed to use the saved examples or manual entry. Use these commands to verify and preview the production bundle.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

With the preview running, use `npm.cmd run test:browser` to exercise the demo in installed Chrome or Edge. Set `DIGONCE_BROWSER` to select another installed Chromium executable. Screenshots go under `.runtime/browser-checks`. Use [HANDOFF.md](HANDOFF.md) for the verification record and Cloudflare publishing steps.

## Demo

1. Open **Work Orders**. Paste “Market wali gali, tank se gate tak pani ki line ki khudai, 30 Dec.” and select **Analyze excerpt**. **Market lane · demo** opens the same saved suggestion directly.
2. Review the suggested **Water trench**, **Market Service Lane**, and **30 Dec 2026** start. With the expected finish blank, the order shows **Needs confirmation**.
3. Enter the crew’s expected finish, **31 Dec 2026**, and select **Confirm work order**. The **Conflicts** screen highlights the street and flags the original **28 Dec 2026** paving.
4. Change the proposed paving date to **2 Jan 2027**. Check **Ready for review** and the paving card’s move. Select **Save revision** to update the current date.
5. Try **Nearby Main Road** to see that a separate street cannot block Market Service Lane. Try **Ambiguous location** to see a blank segment and a condition tied to receipt.

## Data and rules

All ward features, agencies, source messages, and schedules are fictional. Market Service Lane runs from Water Tank to Market Gate. Main Road is a separate segment. Browser localStorage keeps recorded orders and the saved paving date per origin and browser profile. Clearing that site’s browser data restores the initial demo. Browser edits are local to that profile.

Dates are calendar days in the Pakistan scheduling context and are stored as `YYYY-MM-DD`. Paving conflicts when it falls on or before a same-segment utility job’s confirmed expected finish. A missing expected finish requires confirmation. Durations from receipt or issuance stay in the date condition. **Ready for review** describes the recorded schedule. Actual paving requires the relevant municipal authorization.

## Live AI and free tier

The Cloudflare Worker serves the bundled app and accepts one same-origin `POST /api/parse-work-order`. It calls `@cf/google/gemma-4-26b-a4b-it` through the server-side Workers AI binding with a short excerpt and the fixed candidate segments. The server validates the returned shape, dates, job type, segment IDs, and quoted wording. A coordinator reviews and confirms suggested fields. Manual entry and saved examples cover missing bindings, failed responses, timeouts, and quota exhaustion. Use synthetic excerpts in this prototype.

Keeping the deployment on Workers Free caps live AI at the provider’s daily free allocation. The prototype uses Workers static assets and has no paid service dependency. The live model’s interpretation may be incomplete. The map is schematic, the workflow covers one paving schedule, and the browser store provides no team sharing or audit trail. [Workers AI pricing and limits](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Gemma 4 model documentation](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)

## Research and credits

The Pakistan records below informed the pitch. Market Ward, its work orders, and all demo dates are fictional.

- A Karachi Water and Sewerage Board work order for leak repairs along Korangi’s 16000 Road set an eight-day completion period tied to issuance or receipt. It informed how the demo preserves a date condition when a notice gives no calendar date. [Sindh Public Procurement Regulatory Authority work order, serial 18154](https://pprasindh.gov.pk/evaluation/1315EV1815413767KWSB311213.PDF)
- The Commissioner Karachi Division’s 8 November 2026 notice documented uncoordinated road and footpath excavation and specified an exception for permissions granted under provincial guidelines. It informed the distinction between scheduling review and municipal approval. [Road-cutting notice 2026-42](https://commissionerkarachi.gos.pk/storage/notifications/1P62ze8pFWM91vhtl2Ra8SbVgXT9H7eCM5lz3WfD.pdf)
- The Auditor-General’s KMC audit documented roads and footpaths that remained unrestored after excavation permits expired. It informed the restoration owner field. [KMC Audit Report 2025–26, section 1.2](https://agp.gov.pk/SiteImage/Policy/Audit%20Report%20on%20Karachi%20Metropolitan%20Corporation%20-%20AY%202025-26.pdf#page=22)
- New York City’s street works manual informed the choice to surface utility coordination, permits, and street restoration together. [NYC311 Street Works Manual](https://portal.311.nyc.gov/article/?kanumber=KA-01372)
- The UK Department for Transport code of practice describes coordination between highway authorities and undertakers. It informed the review workflow. [Co-ordinating street works](https://www.gov.uk/government/publications/street-works-co-ordination)
- Built with React, TypeScript, Vite, Motion for React and Cloudflare Workers. The short map and timeline animations follow Motion’s accessibility guidance. The requested reference clone was blocked at its destination. [Motion animation](https://motion.dev/docs/react-animation) · [Motion accessibility](https://motion.dev/docs/react-accessibility)

