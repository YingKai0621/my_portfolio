# P7 — The Playground review

Status: implemented and validated locally; awaiting owner visual review. This phase does not reopen the accepted Simplified Hero or begin the final P8 Contact treatment.

## Implemented composition

- Added `THE PLAYGROUND.` between Experience & Achievements and Contact, with EN/VI copy and a direct header destination.
- **Matrix Field:** original Canvas 2D grid with pointer-responsive displacement, geometric cursor and fading movement trail.
- **Generative Geometry:** original inline-SVG system of nested forms, counter-rotation and input-responsive calibration.
- **Kinetic Typography:** localized DOM typography responding through transform, spacing and directional rhythm.
- Public copy explicitly identifies all three pieces as exploratory studies created for this portfolio, not client work or previously published personal projects.

The desktop exhibition is asymmetric rather than card-based: Matrix Field occupies the wide visual column, Generative Geometry provides a contrasting Bone field, and Kinetic Typography spans the complete composition. Tablet/mobile use a deliberate vertical sequence. The Glacial Precision Black Basalt, Bone and Glacier Blue palette is unchanged.

## Runtime and accessibility

- One bounded client island owns one shared `requestAnimationFrame` loop; no Three.js scene, GLB, GSAP pin, scroll interception or dependency was added.
- The loop pauses through the visible pause/resume button, when the section leaves the viewport and when the document is hidden. `content-visibility: auto` also skips offscreen rendering work.
- Reduced motion renders stable Canvas/SVG/type compositions and removes the continuous loop/control.
- Every experiment stage is a native button with a visible label, focus indicator and click/tap/keyboard activation. Pointer handling keeps vertical touch scrolling native.
- Project Glacier and the previous Journey/zipper source remain intact and unmounted.

## Manual browser evidence

Local evidence is intentionally Git-ignored under `artifacts/p7-playground/`:

- Desktop: `desktop-en-1920x1080.png`; Vietnamese: `desktop-vi-1440x900.png`.
- Mobile: `mobile-en-390x844.png`; Vietnamese: `mobile-vi-390x844.png`.
- Reduced motion: `reduced-motion-en-1440x900.png`.
- Interaction: `matrix-interaction.mp4`; additional Kinetic Typography still: `desktop-en-kinetic-1440x900.png`.
- Runtime measurements and browser events: `browser-evidence.json`.

Observed results:

- EN/VI desktop and 390px mobile rendered all three experiments with no document-level horizontal overflow (`scrollWidth === clientWidth`).
- Each experiment exposed a focusable native `BUTTON`; click/keyboard activation completed without console errors.
- Pause/resume changed runtime state `running → paused → running`; leaving the section changed it to `offscreen-paused`.
- Reduced-motion state was `reduced`, with no pause button and a static layout. Chrome emitted Motion's expected reduced-motion informational warning from the existing site dependency; it emitted no runtime exception or error.
- The Next.js development badge reported no issue (`data-error="false"`) in every captured scenario.

These are clean-profile headless Chrome checks. Physical touch-device feel and device-specific frame pacing remain owner/P10 review items.

## Validation

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS.
- `git diff --check` — PASS; only existing Windows line-ending notices were printed.
- Playwright/E2E — **DEFERRED** to P11, not failed.
- Production build — not run; P7 did not change build configuration or dependencies, and the requested gate specifies TypeScript/ESLint plus manual review.

## Preview

- English: `http://localhost:3000/en#playground`
- Vietnamese: `http://localhost:3000/vi#playground`

Stop at the P7 owner review gate. Do not proceed to the final P8 Contact treatment.
