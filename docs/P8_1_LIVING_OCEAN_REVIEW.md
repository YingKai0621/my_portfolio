# P8.1 — Living Ocean review

Status: **implemented / owner-approved / complete**

Date: 2026-12-17

Baseline: `ef7fcc7fccd4a9596587258e2e0d38e601d50cb6`

Scope: environmental motion inside the approved P8 Contact composition only. P7, Contact typography, astronaut artwork, links and document layout are unchanged. P8.2 and P9 were not started.

## Initial diagnosis

- P8 used three hard-clipped water bands with only 2–5px of lateral travel, 0.13–0.20 opacity and 6.8–11 second cycles. At the desktop artwork scale this produced roughly 1.7–4.3 rendered pixels of travel, so the water read as a still image at ordinary viewing distance.
- The single astronaut reflection moved only about 1.5–2px as one object. It stayed synchronized with the pose but did not gain distortion with distance from the contact point.
- The original 16 stars used positive delays, leaving some stars visibly dormant after entry. The sky had no localized Milky Way luminosity or cloud movement between meteor events.
- Rectangular clip boundaries made stronger motion risky because a larger transform could reveal horizontal seams.

## Implementation

### Perspective-aware ocean

- Reused the approved `water-source.webp`; no artwork was regenerated or replaced.
- Replaced hard horizontal clips with overlapping feathered SVG masks. Distant, middle and foreground regions now blend continuously.
- The distant region uses compressed 9px travel, the middle region uses 15px travel and the foreground uses 27px travel at source resolution, with restrained vertical roll and independent timing.
- Added two localized, texture-based wake layers around the seated astronaut. They are masked from the same water texture rather than drawn as rings or neon geometry.
- The horizon and source artwork placement remain fixed. The entire ocean image never translates as one surface.

### Reflection and warm light

- Split each supplied reflection frame into contact, middle and deep masked regions. All three receive the same pose ID in the same imperative update as the astronaut.
- The contact region moves by approximately 1–1.5px and remains strongly anchored. Horizontal distortion and attenuation increase progressively in the middle and deep regions.
- The distant warm-light reflection is a localized masked copy of the approved water source. Its width, opacity and horizontal displacement change organically without adding a new light shape.
- The 60-second audit recorded zero astronaut/reflection frame-ID mismatches across 360 samples.

### Living sky and autonomous choreography

- Twenty-two sparse stars use independent negative phases, durations and peak intensities, so visible variation starts immediately without a synchronized loop.
- Two localized masks modulate existing Milky Way luminous regions. Two separate horizon-cloud masks drift slowly in opposite directions. The complete sky texture remains stationary.
- Four meteor trajectories vary start position, angle, length, travel, brightness, duration and interval. Trails taper and fade through opacity/transform only.
- Ocean, sky and astronaut timers remain independent. In the 60-second no-input recording, 256 sampled frames show the astronaut resting with no meteor while water, reflection and Milky Way values continue changing.

## Motion lifecycle and accessibility

- Existing `IntersectionObserver`, document visibility, user pause and reduced-motion gates remain the single motion lifecycle.
- Direct navigation to `#contact` now performs an immediate geometry check before observer callbacks, making near/visible loading deterministic while retaining the observer for offscreen suspension.
- The localized control pauses water, reflections, wakes, luminous sky regions, clouds, stars, meteors and the astronaut sequence together.
- `prefers-reduced-motion: reduce` keeps the approved static fallback, leaves ambient state paused and does not preload the dynamic sequence.
- All new layers are decorative SVG/CSS content inside the existing `aria-hidden` scene and remain pointer-inert.

## Evidence

Evidence is intentionally Git-ignored under `artifacts/p8-1-living-ocean/`.

- Desktop EN: `final/desktop-en.png`
- Desktop VI: `final/desktop-vi.png`
- Mobile EN: `final/mobile-en.png`
- Mobile VI: `final/mobile-vi.png`
- Reduced motion: `final/reduced-motion.png`
- Baseline/current comparison: `final/before-after-desktop.png`
- Autonomous recording: `final/living-ocean-60s.mp4` (60 seconds, 1440×900, 360 sampled frames, no input)
- Ocean/reflection close-up: `final/ocean-reflection-closeup-60s.mp4`
- Recording data: `final/recording-60s-frames.json`
- Pause/offscreen/visibility audit: `final/visibility-event-audit.png.json`
- Runtime measurements: `performance-before.json` and `performance-after.json`

The 60-second recording audit found 360 distinct foreground-water transforms, 359 distinct deep-reflection transforms, 357 distinct Milky Way opacity samples, 36 meteor-active frames, 256 resting/no-meteor frames, zero synchronization mismatches and zero console/runtime errors.

## Runtime observation

The same clean Chrome/CDP profile and 12-second visible-contact measurement was used before and after P8.1. Headless Chrome ran above a normal display refresh rate, so absolute FPS is not a device benchmark; frame percentiles and long-task results are the useful comparison.

- Average sampled rate: 160.40 → 163.86 FPS.
- P95 frame interval: 6.2 → 6.2ms.
- P99 frame interval: 6.6 → 6.6ms.
- Frames over 25ms: 2 → 2.
- Long tasks: 0 → 0.
- Running CSS animations: 21 → 35 after reducing the first draft from 43.
- Script time over 12 seconds: 45.85 → 53.76ms.
- Style recalculation over 12 seconds: 453.82 → 875.10ms.

The added CSS layers increase style work, but sampled frame timing remained stable with no long tasks. Real-device GPU, thermal and battery behavior remains an owner/manual review item.

## Validation

- TypeScript: **PASS** — `npm.cmd run typecheck` (`tsc --noEmit`).
- ESLint: **PASS** — `npm.cmd run lint`.
- `git diff --check`: **PASS** after final documentation (line-ending conversion notices only).
- Chrome/CDP: **PASS** — EN/VI at 1440×900 and 390×844, direct `#contact` entry, no horizontal overflow, no Next development issue and no console/runtime exception.
- Pause/resume and offscreen exit/return: **PASS** — computed water animation state changed between `running` and `paused` with the section state.
- Visibility handler: **PASS (emulated visibility event)** — `document.visibilityState="hidden"` plus `visibilitychange` changed ambient/water to `paused`; the headless browser did not expose a native background-tab visibility transition, so a real headed-tab switch remains a manual owner check.
- Reduced motion: **PASS** — static fallback, `data-ambient="paused"`, no dynamic asset preload.
- Playwright: **DEFERRED to P11**, not failed.
- Production build: not run; not necessary for this scoped refinement.

## Remaining visual limitations

- This is a layered SVG/CSS perspective simulation built from the supplied texture, not a fluid solver. It intentionally favors coherent, low-cost motion over physically exact water.
- The approved source image already contains dense static stars; added twinkles are deliberately sparse and localized rather than attempting to animate every visible point.
- A still before/after sheet can show the richer sampled surface but cannot prove motion; the 60-second full and close-up recordings are the authoritative motion evidence.
- The owner approved P8.1 as part of the completed P8 experience on 2026-12-18. Real-device hidden-tab, GPU, thermal and battery review remains deferred validation rather than an open visual-approval gate.
