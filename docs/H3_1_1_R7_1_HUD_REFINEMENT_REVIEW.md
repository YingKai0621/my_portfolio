# H3.1.1-R7.1 — HUD Composition & Graphic Refinement Review

## Review status

- **Scope:** isolated S01 development preview only.
- **Baseline:** `cc249eb53281ef47a63f81176734d67498580732`.
- **Selected foundation:** R7 Rich Cinematic HUD (Variant B), refined in place for Standby and Initialization.
- **Status:** ready for owner visual review; not production-approved and not integrated into the cinematic timeline.
- **Unaffected:** production `/en`, camera, authored pose at 0.48s, skeleton, root rotation, materials, lighting, dense atmosphere, stripe geometry, approved wordmark, navigation and later sections.

## Reference observations

The local MACACO recording was re-inspected from `00:00–00:05`, with representative frames from `00:01–00:03` used as the closest diagnostic reference. The reusable principles were:

- dense groups of narrow electronic activity bars rather than a conventional chart;
- compact horizontal diagnostic tracks with short labels;
- a quiet, localized system waveform distinct from the larger signal trace;
- dark pixel fragments concentrated at outer edges as industrial framing;
- unit and status graphics positioned near the character silhouette;
- marker geometry kept local and proportional instead of stretched with the viewport.

All HUD graphics in this pass are original, deterministic, static and decorative. No proprietary source code or assets were copied.

## Refinement summary

### Activity and diagnostics

- Replaced six wide bars with 28 narrow deterministic bars.
- Kept most bars neutral white and used acid green only as restrained emphasis; removed the purple activity bar.
- Replaced four vertical diagnostic blocks with five compact horizontal tracks: `SYNC`, `CORE`, `RENDER`, `INPUT` and `LINK`.
- Kept status fills decorative and omitted fabricated public measurements.

### System status

- Consolidated the repeated rows into `SYS_STATUS`, `NOMINAL`, a compact quiet waveform and `SIGNAL / STABLE`.
- Kept this waveform visually and structurally distinct from the upper-right Signal Status trace.

### Peripheral framing and geometry

- Added 12 grouped graphite fragments around the outer viewport edges, including cropped blocks and two restrained halftone fragments.
- Kept fragments clear of the face, visor, wordmark and controls.
- Removed the full-viewport marker SVG that used `preserveAspectRatio="none"`.
- Rebuilt diamonds, crosshairs and reticles as independently positioned square inline SVGs. Their local geometry remains proportional at desktop and mobile aspect ratios.

### Spatial hierarchy

- Moved Unit Identifier closer to the helmet silhouette without entering the visor negative space.
- Moved Core Indicator closer to the shoulder region.
- Pulled selected registration marks toward the character while retaining asymmetric peripheral framing.
- Increased secondary text contrast moderately while reserving acid green for status and priority information; violet remains a minor secondary cue.

## Static review states

### Standby B

Preserves the approved robot, dense atmosphere, Precision Industrial stripe, Industrial Precision wordmark and scroll instruction. The refined compact HUD and dark peripheral fragments frame the composition without changing the approved S01 foundation.

### Initialization B

Preserves the same camera, pose and robot. The static preview hides opening identity/stripe content and displays the expanded refined HUD for visual evaluation. It does not animate or recreate the 3D scene.

## Preview URLs

- Standby B: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby>
- Initialization B: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization>
- HUD-only diagnostic: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01HudOnly=1>

These query parameters remain development-preview gated. Supplying them without `cinematicS01=1` does not activate the isolated preview.

## Render evidence

Generated evidence is intentionally ignored by Git and is not part of the commit:

- `artifacts/h3-1-1-r7-1/refined-standby-b-1920x1080.png`
- `artifacts/h3-1-1-r7-1/refined-initialization-b-1920x1080.png`
- `artifacts/h3-1-1-r7-1/refined-initialization-b-1440x900.png`
- `artifacts/h3-1-1-r7-1/standby-before-after.png`
- `artifacts/h3-1-1-r7-1/initialization-before-after.png`
- `artifacts/h3-1-1-r7-1/hud-only-diagnostic-1920x1080.png`
- `artifacts/h3-1-1-r7-1/mobile-standby-b-390x844.png`
- `artifacts/h3-1-1-r7-1/mobile-initialization-b-320x844.png`

Observed browser geometry:

- At 1920×1080 and 1440×900, local marker viewports remain square; circles and diamonds do not stretch.
- At 390×844 and 320×844, the composition removes nonessential fragments, registration details and peripheral groups while preserving the primary status hierarchy.
- Rendered pages showed no page-level horizontal overflow.
- The HUD remains `aria-hidden` and `pointer-events: none`, so it introduces no keyboard or pointer obstruction.

## Future cinematic integration constraint

The later cinematic implementation must keep one persistent WebGL scene across Standby and Initialization. The timeline should animate visibility/reveal properties of the existing stripe layer and HUD state while preserving the renderer, character, camera and loaded resources. It must not recreate or dispose/reload the scene between these states.

## Validation

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- Manual browser review — passed for the listed desktop, HUD-only and mobile captures.
- Playwright — **DEFERRED** to P11 per the approved workflow.
- Production build — not run; explicitly excluded for this focused visual pass.

## Remaining limitations

- Both states are intentionally static studies; no timeline behavior is approved here.
- Mobile evidence is browser-emulated and still requires owner review on physical devices before production integration.
- Pixel-fragment density and exact Unit/Core placement remain visual-review decisions, not final production acceptance.
- A missing `/favicon.ico` request may appear in a clean development console; it is unrelated to the R7.1 HUD and no React/runtime error was observed during the capture pass.

## Review gate

Stop at **H3.1.1-R7.1**. Await explicit owner approval before R8 or any cinematic integration work.
