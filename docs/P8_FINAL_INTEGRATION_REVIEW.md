# P8 — Final production integration review

Status: **owner-approved / complete**

Date: 2026-12-18

Baseline: `10fa3258ba5dde5a271eb9ea8acb9990d601eead`

Normal preview URLs:

- `http://localhost:3000/en`
- `http://localhost:3000/vi`
- Direct Contact fallback: `http://localhost:3000/en#contact`

No query parameter is required. `starlightPreview=0` and `livingCosmosPreview=0` remain explicit local diagnostic bypasses.

## Diagnosis before modification

The server-rendered HTML and actual Chrome runtime were inspected on both routes before application changes.

- `/en` contained neither `data-starlight-transition` nor `.living-cosmos-canvas`.
- `/en?starlightPreview=1&livingCosmosPreview=1` contained both, selected the Living Cosmos tier and had zero horizontal overflow.
- `page.tsx` required each query parameter to equal `1` before mounting the corresponding approved system.

The missing production transition was therefore caused by preview-only gating. It was not a regression in the approved P8.2 sampler, camera choreography, match geometry or P8.3 renderer.

Evidence: `artifacts/p8-final-integration/diagnosis/`.

## Production integration

- Through the Starlight and Living Cosmos now default to enabled on the normal localized homepage.
- The approved Midnight star target, Morning sunlight target, 1.4-viewport native-scroll corridor, equal-power match and reversible progress mapping are unchanged.
- The tier-matched Living Cosmos entry plate still hands off to the live Contact at identical cover geometry. Contact ambience remains paused until the bridge settles.
- Mobile, reduced motion and direct `#contact` navigation still bypass the desktop bridge and expose the complete semantic Contact immediately.
- Existing P7 terminal state, commands, Morning/Midnight scene choice and autonomous workspace ambience are unchanged.

## Resize regression found and fixed

The first final-integration audit found a real lifecycle regression outside the approved visual choreography. After crossing the desktop breakpoint and returning, `StarlightTransition` remeasured geometry but did not schedule a render. That could leave `starlight:settled` false and the Living Cosmos controller disposed until the visitor scrolled again.

Measurement now queues its matching render in the same animation-frame cycle. A desktop 1440×900 → desktop 1200×800 → tablet 1024×768 → desktop 1440×900 audit confirmed:

- the bridge disables cleanly at the tablet fallback;
- it re-enables at the recalculated desktop progress;
- there is no horizontal overflow;
- continuing to Contact reaches progress `1.000`, canvas state `ready` and ambient state `running`.

No camera values, branch landmarks, easing curves, materials, ocean simulation or celestial motion were changed.

## Visual and interaction validation

Actual clean-profile Chrome frames were captured from the normal `/en` route and encoded at 30 FPS.

| Branch | Travel | Frames | Forward regressions | Reverse regressions | Runtime errors |
|---|---|---:|---:|---:|---:|
| Midnight | 3 seconds each direction | 210 | 0 | 0 | 0 |
| Morning | 3 seconds each direction | 210 | 0 | 0 | 0 |
| Midnight | 1.5 seconds each direction | 105 | 0 | 0 | 0 |
| Morning | 1.5 seconds each direction | 105 | 0 | 0 | 0 |

Direct frame inspection found no blank frame, duplicated full composition, exposed artwork boundary or final Contact scale jump. Window geometry leaves before the Midnight/Morning match interval; the destination pulls back into the approved Living Cosmos scene; reverse travel follows the same path.

The integration audit additionally confirmed:

- normal `/en` mounts the bridge and Living Cosmos with zero overflow;
- direct `/en#contact` bypasses the bridge and reaches `ready/running`;
- EN and VI Contact content and ESO/CC links remain present;
- mobile EN/VI and reduced motion use the static fallback without a canvas;
- GitHub and LinkedIn destinations remain the verified public URLs;
- actual typing plus physical-key Enter created one terminal exchange without navigation, then a clickable suggestion and execute button created the next two exchanges; the input remained enabled;
- no JavaScript exception, application error or failed runtime asset request was observed.

The recorder reports one expected `net::ERR_ABORTED` per isolated Chrome target while replacing its initial blank navigation. Midnight synthetic jump captures also emit development-only Next Image LCP advice because the recorder jumps directly to below-the-fold imagery; this is not an application exception or a normal first-load LCP measurement.

## Evidence

Evidence is local and Git-ignored under `artifacts/p8-final-integration/`:

- `final/midnight-forward-reverse.mp4`
- `final/morning-forward-reverse.mp4`
- `final/midnight-fast-forward-reverse.mp4`
- `final/morning-fast-forward-reverse.mp4`
- `final/midnight-contact-sheet.png`
- `final/morning-contact-sheet.png`
- `final/*-report.json`
- `fallback/direct-contact-{en,vi}.png`
- `fallback/mobile-contact-{en-final,vi}.png`
- `fallback/reduced-en.png`
- `integration-audit.json`
- `diagnosis/default-before.png` and `diagnosis/combined-before.png`

## Validation

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS.
- `git diff --check` — PASS.
- Production build — not run; not required for this scoped integration.
- Playwright — **DEFERRED until P11**, per project policy.

## Changed tracked files

- `src/app/[locale]/page.tsx`
- `src/components/motion/starlight-transition.tsx`
- `docs/ARCHITECTURE.md`
- `docs/COMPONENT_MAP.md`
- `docs/DECISIONS.md`
- `docs/MOTION_SPEC.md`
- `docs/TASKS.md`
- `docs/P8_FINAL_INTEGRATION_REVIEW.md`

## Deferred validation and deployment limits

- The recordings are actual browser-rendered frame sequences, but not a physical trackpad capture. Cross-device input and performance coverage remains a P10/P11 validation item.
- Mobile intentionally uses the approved static Contact fallback instead of the desktop WebGL2 renderer and cinematic bridge.
- Public deployment and final asset-rights confirmation remain outside this local integration checkpoint.

The owner approved P8 and all completed subphases on 2026-12-18. P8 stops here; deployment and P9 implementation are not included.
