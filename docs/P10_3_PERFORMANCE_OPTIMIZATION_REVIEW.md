# P10.3 — Performance & Runtime Optimization Review

Status: **implementation complete; owner review pending**  
Date: 2026-12-18  
Approved visual baseline: `315a429188bc72adcd6e5bb2af6150732c81df38`  
Runtime source checkpoint: `920247e` (`perf: defer offscreen work and harden WebGL runtime`)  
Push/deploy: **not performed**

## Scope and method

This pass preserves the owner-approved P10.2/P10.2-R1 composition, typography, artwork, camera paths and animation design. It changes only measured scheduling, loading, DOM-update and recovery behavior.

Measurements used a clean extension-disabled headless Chrome profile connected through the Chrome DevTools Protocol. The baseline and final comparison used the same URL, viewport, renderer flags, sampling durations and three cold plus three warm navigations. Browser automation used original CDP scripts; Playwright was not installed or executed.

The runtime was measured from the Next.js development server. A production build was intentionally not run because the project workflow schedules it for P11 and no P10.3 diagnosis required it. Development chunk sizes, LCP and long tasks therefore must not be presented as production or field Core Web Vitals.

## Measurement environment

- OS: Windows 11 Home Single Language, version 10.0.26300.
- CPU: Intel Core i7-11800H, 8 cores / 16 logical processors.
- Memory: 16GB installed.
- GPU: NVIDIA GeForce RTX 3060 Laptop GPU; driver 32.0.15.7247.
- Browser: Headless Chrome 159.0.0.0, ANGLE D3D11 hardware renderer.
- Primary viewport: 1440×900, DPR 1.
- Responsive evidence: 320×720, 390×844, 768×900, 1024×900, 1440×900 and 1920×1080 in EN and VI.
- GPU memory: not exposed precisely by the browser; no unsupported byte estimate is claimed.
- INP: no field data and no statistically valid lab INP sample; interaction behavior was functionally exercised instead.

## Baseline findings

### Confirmed bottlenecks

1. **Below-fold work competed with Hero loading.** On every initial navigation, the Burn canvas initialized a WebGL renderer and uploaded both project textures; Icon Cloud decoded 21 technology SVGs into Canvas 2D; Living Workspace decoded 18 ambient images. All occurred while those sections were several viewports away.
2. **Hero emitted redundant DOM mutations after the entrance settled.** The frame callback rewrote three unchanged CSS custom properties and one unchanged data attribute every animation frame: 807 observed mutations in a five-second settled sample.
3. **Living Cosmos mixed layout reads and diagnostics into its render loop.** It read `clientWidth`/`clientHeight`, checked resize state, uploaded the resolution uniform and rewrote six data attributes every frame. The ten-second sample recorded 9,904 attribute mutations.
4. **WebGL loss fallback did not recover.** `webglcontextlost` correctly displayed the static fallback, but a forced restore left the section in `error/context-lost` until reload.

### Audited systems that did not require redesign

- Hero, Icon Cloud, marquee, P7 and P8 already paused their continuous loops when offscreen or hidden.
- Burn rendered only during resize/transition rather than running an idle RAF loop.
- Through the Starlight batches scroll work through one dirty RAF and caches geometry outside the scroll handler.
- Living Cosmos already chose a texture tier, capped DPR, paired astronaut/reflection IDs, disposed textures/program/VAO, and used one RAF only while eligible.
- No active initial network request loaded GSAP. GSAP remains installed for archived recoverable source and was not removed without a production-bundle review.

## Changes implemented

### Selective near-viewport initialization

- Burn WebGL, Icon Cloud image/canvas setup and Living Workspace ambient asset decoding now start once their own section enters an 800px `IntersectionObserver` preparation margin.
- Static/server-rendered compositions remain available before initialization.
- Reduced-motion Burn never requests WebGL.
- The existing exact visibility observers continue to control motion; the preparation observer only controls one-time resource creation.

### Stable Hero frame communication

- The Hero callback caches the last formatted awakening/power/HUD/awake values and writes only changed values.
- The Three.js animation, camera, lighting, hazard band, model update and renderer frame cadence are unchanged.

### Living Cosmos render-loop cleanup

- Canvas dimensions and `uResolution` now update only after ResizeObserver or adaptive render-scale changes.
- The per-frame shader time and draw remain unchanged.
- Time diagnostics update every 15 frames; pose/reflection attributes update only when the shared pose changes; static tier/resolution/scale diagnostics update at lifecycle boundaries.
- Context restoration increments a renderer generation, disposes the invalid controller and recreates all WebGL resources.

## Before/after measurements

All values below are averages of three equivalent runs unless the interval is stated.

| Measurement | Baseline | Final | Observation |
|---|---:|---:|---|
| Cold initial transfer | 9.05MB | 5.28MB | −41.7% |
| Cold initial requests | 88.3 | 49.3 | −44.2% |
| Initial P7 ambient requests | 18 | 0 | deferred until near P7 |
| Initial Icon Cloud image requests | 21 | 0 | deferred until near Expertise |
| Cold used JS heap at sample | 50.2MB | 47.5MB | −5.4%; heap is GC-sensitive |
| Warm transfer | 20.4KB | 8.7KB | −57.4% in dev cache samples |
| Lab LCP (H1) | 540ms | 529ms | effectively unchanged; dev-only |
| CLS | 0 | 0 | unchanged |
| Hero settled mutations / 5s | 807 | 0 | redundant writes removed |
| Hero frame P50 / P95 / P99 | 6.1 / 6.2 / 6.7ms | 6.1 / 6.2 / 6.7ms | visual cadence preserved |
| Hero CDP task duration / 5s | 0.772s | 0.559s | −27.7% sampled main-thread task time |
| Cosmos mutations / 10s | 9,904 | 192 | −98.1% |
| Cosmos frame P50 / P95 / P99 | 6.1 / 6.2 / 6.6ms | 6.1 / 6.2 / 6.6ms | render cadence preserved |
| Cosmos CDP script duration / 10s | 0.170s | 0.065s | −61.5% sampled script time |
| Cosmos CDP task duration / 10s | 0.849s | 0.581s | −31.5% sampled task time |

One earlier optimized run observed one decode-related spike while arriving at the deferred Expertise/P7 assets. The final run, after development compilation was warm, observed Expertise max 12.5ms and P7 max 24.2ms with zero intervals above 50ms. The static artwork remains visible during cold decode, so resource deferral does not create an empty section. Physical low-power hardware remains untested.

## Longevity and lifecycle validation

- Living Cosmos ran uninterrupted for 180 seconds and advanced from 10.334s to 190.830s.
- Renderer state remained `ready`, render scale remained 1.0 and reported frame P95 remained 6.2ms.
- Browser used heap moved from 37.7MB to 32.2MB; CDP JS heap moved from 21.2MB to 15.7MB. Node count moved 2,619 → 2,618 and document count remained 10. This run does not indicate monotonic growth.
- After scrolling offscreen, active time advanced only ~0.09s for the already queued boundary frame, then remained paused.
- A frozen/hidden lifecycle interval left Cosmos time unchanged at 192.706s.
- A 336-sample paired-pose check covered all 12 pose IDs with zero astronaut/reflection mismatches.
- Forced WebGL loss produced the expected `error/context-lost` fallback; forced restore returned the section and canvas to `ready`.
- No JavaScript exception, application warning, hydration error or network failure appeared in the D3D11 baseline/final/longevity/recovery runs. The baseline context warning was caused by the diagnostic script requesting `webgl` before `webgl2` on the already initialized Hero canvas; changing the probe order removed it and confirmed it was not an application regression.

Known resource allocation for Living Cosmos is 27 WebGL textures (atmosphere, mask, atlas, 12 poses and 12 reflections), one program and one VAO. Exact GPU bytes and Hero renderer object counts are not exposed by the active public controller interfaces, so no unsupported memory total is reported.

## Functional and visual regression evidence

The clean-profile browser validation covered:

- Project selection, Burn canvas readiness and synchronized technology stack.
- Icon Cloud keyboard focus, Arrow navigation and pause/resume.
- Actual terminal typing and physical Enter dispatch, history, Tab completion and command suggestion; no navigation/reload.
- Through the Starlight deterministic forward and reverse progress.
- Contact pause/resume, real external links and direct `#contact` entry.
- Hero GLB failure fallback.
- Reduced-motion static tech layout and absent decorative canvas controls.
- EN/VI at all six required widths with `scrollWidth === clientWidth`.
- No Next.js development issue indicator in any responsive scenario.

Visual inspection found no in-scope composition change:

- Hero before: `artifacts/p10-3/evidence/hero-before-en-1440x900.png`
- Hero after: `artifacts/p10-3/evidence/hero-after-en-1440x900.png`
- Work: `artifacts/p10-3/evidence/work-en-1440x900.png`
- Expertise: `artifacts/p10-3/evidence/expertise-en-1440x900.png`
- P7 mobile VI: `artifacts/p10-3/evidence/playground-vi-390x844.png`
- P8 mobile VI: `artifacts/p10-3/evidence/contact-vi-390x844.png`
- Cosmos 0/90/180s: `artifacts/p10-3/longevity/`

Generated evidence, screenshots, recordings and diagnostic scripts remain Git-ignored.

## Validation results

- `npm.cmd run typecheck`: PASS.
- `npm.cmd run lint`: PASS.
- `git diff --check`: PASS.
- Runtime console/network: PASS in final D3D11 runs.
- Playwright/E2E: **DEFERRED to P11**, not failed.
- Production build/bundle measurement: **DEFERRED to P11** under the approved workflow.

## Remaining risks and deferred validation

1. Physical mobile, low-power integrated-GPU and high-DPI hardware were unavailable. The responsive layouts were emulated; no battery/thermal claim is made.
2. Initial Hero GLB decoding remains the dominant dev long task and the provisional model remains a deployment/licensing blocker. Reducing geometry or texture fidelity would change the approved visual and was not authorized.
3. The P8 static handoff plate is still a large critical continuity asset. Deferring it further could reveal a gap during fast Starlight travel, so it was deliberately preserved.
4. Development mode includes HMR/devtools and unoptimized chunks. Production bundle composition, tree-shaking, cache headers and field Core Web Vitals require the P11 production build/deployment audit.
5. Archived cinematic code and GSAP remain for historical recovery. They were not loaded by the measured active homepage, but package removal requires an explicit archive/production-bundle decision.
6. Browser APIs do not expose reliable total GPU memory. Longer physical-device route/locale churn should be repeated during P11 E2E and production profiling.

## Changed tracked files

- `src/components/sections/beyond-horizon-contact.tsx`
- `src/components/sections/burn-artwork.tsx`
- `src/components/sections/capability-icon-cloud.tsx`
- `src/components/sections/glacial-hero-stage.tsx`
- `src/components/sections/midnight-workspace.tsx`
- `src/lib/living-cosmos.ts`
- `docs/TASKS.md`
- `docs/DECISIONS.md`
- `docs/P10_3_PERFORMANCE_OPTIMIZATION_REVIEW.md`

## Stop gate

P10.3 is complete as a local review checkpoint. No P10.3 commit is pushed, no deployment is performed and P10.4 is not started. Owner approval is required before any next phase or remote synchronization.
