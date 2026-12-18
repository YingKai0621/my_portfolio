# P10.3 — Performance & Runtime Optimization Review

Status: **owner approved / complete**
Date: 2026-12-18  
Approved visual baseline: `315a429188bc72adcd6e5bb2af6150732c81df38`  
Runtime source checkpoint: `920247e` (`perf: defer offscreen work and harden WebGL runtime`)  
Push: **authorized for the P10.3 closeout** · Deploy: **not performed**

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

## Runtime resilience and edge-case cross-check

### Method and status rules

This closeout cross-check used Chrome 159 through the Chrome DevTools Protocol against the Next.js development server. `Page.reload({ignoreCache:false})` and `Page.reload({ignoreCache:true})` are browser-engine equivalents of normal F5 and cache-bypassing Ctrl+F5. They exercise the same document navigation and cache modes, but they are not evidence that a physical keyboard chord was pressed. Literal physical shortcut automation, production chunk hashes/cache headers and production 500 rendering remain P11 checks.

`PASS` means the requested behavior was observed in this development environment. `FAIL` means a confirmed current gap exists. `DEFERRED` means the result would be misleading without a production server, a headed owner browser or controlled production fault injection.

Evidence is stored in Git-ignored files:

- `artifacts/p10-3/resilience/resilience-results.json`
- `artifacts/p10-3/resilience/targeted-results.json`
- `artifacts/p10-3/resilience/hydration-fault.json`
- `artifacts/p10-3/resilience/overflow-after.json`
- `artifacts/p10-3/longevity/longevity.json`
- `artifacts/p10-3-r1/recovery-validation.json`
- `artifacts/p10-3-r1/global-error-validation.json`
- `artifacts/p10-3-r1/history-validation.json`

### Full validation matrix

| ID | Scenario | Status | Explicit evidence and observed result | Production/P11 boundary |
|---|---|---|---|---|
| RR-01 | Normal reload during Hero entrance | **PASS** | Reload at the opening viewport returned `ready=complete`, preserved `/en`, H1 and zero horizontal overflow; no exception, hydration or network event was recorded. | Literal keyboard F5 remains manual P11 evidence. |
| RR-02 | Hard reload during Hero entrance | **PASS** | `ignoreCache:true` returned the same complete Hero document with no recorded runtime event. Existing P10.3 evidence separately confirms the GLB fallback. | Production asset caching remains P11. |
| RR-03 | F5/Ctrl+F5 during About-card interaction | **PASS** | Both reload modes recovered the About section at the same anchor. The ephemeral active card reset from index `0` to no selection, as expected for non-persisted UI state; controls remained usable and no runtime event occurred. | Physical keyboard shortcut remains manual P11 evidence. |
| RR-04 | F5/Ctrl+F5 during Burn project transition | **PASS** | The Burn canvas reported `data-ready=true` immediately before and after both reload modes at `#work`; the page returned to the default selected project without an overlapping shader transition or error. | Cache-hashed production chunks remain P11. |
| RR-05 | F5/Ctrl+F5 during technology marquee interaction | **PASS** | Reload while user-paused changed the accessible control from Resume back to Pause, confirming the default running state was re-established. No errors occurred. User pause is intentionally session-local. | Physical shortcut remains manual P11 evidence. |
| RR-06 | F5/Ctrl+F5 while Icon Cloud runs | **PASS** | At `#expertise`, the cloud reported `data-ready=true` after both reload modes with the anchor/scroll position restored and no runtime event. | Physical shortcut remains manual P11 evidence. |
| RR-07 | Reload during P7 terminal draft | **PASS** | Draft `projects` was cleared by reload, the visible input remained enabled, and a subsequent real keyboard Enter executed `help` and rendered output without navigation. Scroll position and `#playground` stayed intact. Draft/history are intentionally in-memory and are not promised across document reloads. | Persistence across reload is not a product requirement. |
| RR-08 | F5/Ctrl+F5 during P7 manual Morning scene | **PASS** | Both modes recovered P7 with ambient motion running and terminal input enabled. The command-selected Morning scene reset to the default Midnight scene, as expected for ephemeral command state. | Physical shortcut remains manual P11 evidence. |
| RR-09 | F5/Ctrl+F5 during P8 Starlight match cut | **PASS** | At a live Midnight cut, scroll position `7462` and normalized progress `0.442` matched exactly before/after both reload modes; branch remained deterministic and no blank document or console error appeared. | Production scroll restoration is repeated in P11. |
| RR-10 | F5/Ctrl+F5 in Living Cosmos | **PASS** | Direct `#contact` reloads restored `assetState=ready` and `cosmosState=ready`; contact links and fallback plate remained present throughout. | Physical shortcut and production texture caching remain P11. |
| RR-11 | Valid case-study route | **PASS** | `/en/projects/book-street-event-management-system` returned localized metadata, H1 and main content. | Production status/cache headers remain P11. |
| RR-12 | Unknown page and invalid project slug | **PASS** | `/en/not-a-route` and `/vi/projects/not-a-project` rendered the localized portfolio recovery surface, exposed `robots=noindex`, preserved zero horizontal overflow and returned Home actions to the correct locale. In this development streaming run, the response status was 200 after the loading boundary flushed; no production HTTP-status claim is made. | Production status/header verification remains P11. |
| RR-13 | Invalid locale | **PASS** | `/xx` was safely normalized by the locale middleware to `/en/xx`, then rendered the EN noindex recovery surface. It did not enter a redirect loop or render with an unsupported locale. | Whether invalid locales should bypass default-locale normalization is a product decision, not a runtime defect. |
| RR-14 | Server 500 recovery | **DEFERRED** | Controlled development faults validated both recovery components, but a development overlay and streamed development status are not representative of the production 500 document. No production-safe fault endpoint is exposed. | Must be fault-injected against the P11 production server. |
| RR-15 | Next.js route error boundaries | **PASS** | Active localized `error.tsx` and root `global-error.tsx` boundaries were validated with controlled development faults. The locale boundary rendered EN copy and recovered through `reset()` without navigation; the root VI boundary rendered a self-contained document and recovered through a full reload after the injected cause was removed. Neither fallback renders the error object, digest or stack. | Production 500 rendering and status remain RR-14/P11. |
| RR-16 | Next.js route loading and not-found fallbacks | **PASS** | Active localized `loading.tsx` and `not-found.tsx` surfaces rendered in EN/VI. A throttled route held the native indeterminate `<progress>` fallback, then completed after network restoration. Invalid route, invalid project slug and normalized invalid locale checks rendered localized noindex recovery content on desktop/mobile. | Production streaming status and cache/header behavior remain P11. |
| RR-17 | Failed JavaScript chunks | **PASS** | Blocking every `/_next/static/chunks/*` request left the server-rendered H1 and main document readable. Interactions were correctly unavailable without client JavaScript. After unblocking and hard reload, the page hydrated and interactive state returned. | Stale hashed-chunk deployment behavior and automated retry UX are production-only P11 checks. |
| RR-18 | Failed P7 ambient images | **PASS** | Blocking Midnight/Morning ambient plates kept the approved static Midnight image complete, left terminal input enabled and kept `data-assets-ready=false`; no broken artwork replaced the fallback. | Production CDN failure headers remain P11. |
| RR-19 | Failed Living Cosmos atlas texture | **PASS** | Blocking `celestial-atlas-*.webp` produced `assetState=error` while retaining `entry-static-fallback-4096.webp` and four contact/attribution links. Unblocking plus hard reload restored both section and renderer to `ready`. | Production CDN/CORS behavior remains P11. |
| RR-20 | Slow network | **PASS** | With 400ms latency and 64 KiB/s download throttling, the development homepage reached a complete H1/main/static composition in 3.95s without a runtime error. Heavy below-fold islands remained deferred. | This is a lab development observation, not a production load-time target or field metric. |
| RR-21 | Interrupted/offline navigation | **PASS** | A fully offline new navigation showed Chrome's `ERR_INTERNET_DISCONNECTED` page, as expected for a non-PWA. After restoring the network and hard reload, `/vi` returned complete localized content with no retained error state. | No offline-first capability is claimed. Production service/CDN recovery remains P11. |
| RR-22 | Browser Back/Forward | **PASS** | Home `#work` → Book Street case study → Back → Forward preserved the correct URLs/H1s and restored `#work` scroll position without an exception. | Repeat in production for bfcache classification in P11. |
| RR-23 | Direct-anchor navigation | **PASS** | Fresh navigation to `#about`, `#work`, `#expertise`, `#experience`, `#playground` and `#contact` resolved each target close to the viewport start with main content present. | Production browser matrix remains P11. |
| RR-24 | Multiple tabs and state isolation | **PASS** | Concurrent EN and VI tabs retained independent terminal state: the VI tab executed `help` while the EN tab remained at zero exchanges. Locale and output did not leak across tabs. | Real multi-window browser behavior remains a manual P11 repeat. |
| RR-25 | Hidden-tab pause | **PASS** | Existing 180-second evidence shows Living Cosmos time held exactly at `192.706s` across the frozen interval; the new P7 probe changed ambient from running to paused and left input enabled. | None for pause behavior. |
| RR-26 | Hidden-tab foreground recovery | **DEFERRED** | Headless Chrome remained `document.visibilityState=hidden` even after CDP lifecycle `active`, target activation and `bringToFront`; therefore this environment cannot honestly prove native foreground recovery. Source listeners are present, but source inspection is not runtime proof. | Verify by switching real headed tabs in P11/owner browser. |
| RR-27 | Repeated resizing | **PASS** | Desktop-width cycling `1440→390→1024→320→1920→768→1440` initially exposed narrow-window overflow. The confirmed root causes were the root `20rem` minimum against a classic scrollbar and a retained mobile attribution inset. After the scoped CSS fix, early and settled overflow deltas were `0` at every width. | Physical orientation/high-DPI resize remains P11. |
| RR-28 | Interrupted initialization and rapid route replacement | **PASS** | While P7/P8 assets were blocked, navigation changed rapidly through Playground, Contact and VI Work. The final VI page remained complete and interactive; after unblocking and hard reload there were no retained error events. | Production abort/cache behavior remains P11. |
| RR-29 | Hydration failures | **DEFERRED** | Clean-profile runs produced no hydration failure. A response-rewrite fault probe produced an inert SSR terminal but no attributable React hydration diagnostic, so it is intentionally not treated as valid proof. The historical `cz-shortcut-listen` mismatch was caused by owner-browser extension mutation, not confirmed application HTML. | Re-test the owner profile and use controlled production fault injection in P11. |
| RR-30 | Rapid project switching | **PASS** | Twenty-four alternating selections ended with active index and `aria-pressed` index both equal to `1`; Burn stayed ready and no exception was emitted. The existing transition guard prevented contradictory selected state. | Physical pointer/touch stress remains P11. |
| RR-31 | Rapid terminal execution | **PASS** | Twelve alternating `help`/`time` Enter submissions left an empty draft, unchanged URL and 12 logical history entries (24 rendered exchange nodes because desktop and mobile accessible surfaces share the same state). No native navigation occurred. | IME was already validated in P10.1/P7 evidence; repeat cross-browser in P11. |
| RR-32 | Rapid Starlight direction changes | **PASS** | Scroll progress was driven through `0→.8→.15→.95→.35→.7→.1→1→.45`. Intermediate samples were intentionally coalesced by the dirty-RAF scheduler; after 900ms it settled to the latest geometry-derived progress `0.406`, stayed on the Midnight branch and emitted no exception. | Fast wheel/touch input on physical hardware remains P11. |
| RR-33 | WebGL context loss/restoration | **PASS** | Existing P10.3 fault injection moved Cosmos `ready→context-lost→ready`, with the static fallback visible during loss and renderer resources recreated on restore. | Cross-browser/driver variants remain P11. |

### Confirmed additional fixes

1. **P7 direct-entry LCP warning:** direct Playground reloads reproducibly caused the development issue overlay to report `midnight-ambient.webp` as an LCP candidate without eager loading. The visible Midnight ambient layer now declares eager/high priority only when that already deferred ambient stage mounts; the hidden Morning layer is explicitly lazy/low priority. The section-level decode gate and initial-homepage deferral remain unchanged. A clean direct `#playground` recheck produced an empty Next.js portal and no application warning.
2. **Narrow desktop resize overflow:** the root minimum width is now capped by the available width, root overflow is clipped at the actual scroll container, and the mobile Cosmos attribution clears its former absolute inset. Repeated early/settled resize samples now report zero horizontal overflow at 320, 390, 768, 1024, 1440 and 1920 pixels.

One synthetic test that jumps from the top of a cold development page to P7 in 1.6 seconds can still trigger Next.js' heuristic warning for the lazy static `midnight-approved.webp`. Making that below-fold fallback globally eager would undo the measured initial-load savings, so it was not changed. Normal direct `#playground`, normal scrolling and both reload modes completed without the warning after the scoped ambient fix. This warning is development-only and is not reported as a production runtime error.

## Validation results

- `npm.cmd run typecheck`: PASS.
- `npm.cmd run lint`: PASS.
- `git diff --check`: PASS.
- Runtime console/network: PASS in final D3D11 runs.
- Runtime resilience matrix: 30 PASS, 0 FAIL and 3 DEFERRED items. RR-15 and RR-16 were closed by the scoped P10.3-R1 recovery implementation and controlled development validation.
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
- `src/app/globals.css`
- `src/lib/living-cosmos.ts`
- `docs/TASKS.md`
- `docs/DECISIONS.md`
- `docs/P10_3_PERFORMANCE_OPTIMIZATION_REVIEW.md`

## Stop gate

P10.3 was owner-approved on 2026-12-18. All four scoped checkpoints are preserved for remote synchronization. No deployment was performed; P10.4 remains a separate content/asset-readiness gate.
