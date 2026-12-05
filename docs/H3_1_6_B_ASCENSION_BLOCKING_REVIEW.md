# H3.1.6-B — Authored Ascension Blocking & Root-Motion Control Review

## Review gate

H3.1.6-B extends the development-only S01 sequence from the approved H3.1.5-R1 wide endpoint through preparation, lift-off, controlled vertical ascent and a stable airborne hold. Production `/en` and `/vi` behavior is unchanged unless `cinematicS01` and `s01Motion=ascent` are explicitly requested in development.

This pass deliberately does not add the rear-view hard cut, holographic transformation, aura, trails, pillars, landing platform or H3.1.6-C typography choreography.

## Reference observations

The previously decoded owner-supplied MACACO recording was re-inspected through the local `00:03.300–00:09.533` evidence, especially `artifacts/h3-master-storyboard/contact-sheets/opening-000-056.jpg` and `holographic-055-096.jpg`.

- The reference moves from tight mechanical framing through lower-body detail into a readable elongated full-body silhouette.
- Its final airborne composition breathes for several frames while lighting and the environment retain motion; it is not a single fast translation.
- The robot remains a strong central subject with technical graphics and typography acting as stable visual references.
- The pixels support a combined authored-performance/camera interpretation, but they do not expose exact skeletal, root or camera transforms. This implementation therefore reproduces the observable pacing principle with original deterministic choreography rather than claiming source equivalence.

## Candidate C integration

- Source: the actual approved ambient `idle` sample at the H3.1.5-R1 boundary.
- Target: Candidate C, `power_on@0.80–1.33s`.
- Candidate A remains an available fallback in the H3.1.6-A study.
- Candidate B is not used.

The existing authored-transition sampler now accepts the current source idle time. H3.1.6-B first samples the true ambient boundary, then progressively converges that source time to fixed `idle@0.48s` during preparation. Candidate C takes ownership from `a=.15` through `a=.85`; its endpoint is held through `a=1`. The approved additive `+3°` head pitch is released with the authored blend instead of being removed in one frame.

## Boundary continuity

At local ascent progress `a=0`:

- camera position: `1.5953, 1.9698, 5.7959`;
- camera target: `-0.5326, 1.7144, -0.5878`;
- FOV: `31°`;
- raw authored displacement: `0, 0, 0`;
- applied compensation: `0, 0, 0`;
- desired and actual cinematic displacement: `0, 0, 0`;
- outer-root rotation: unchanged at `0, 0, 0`;
- character scale, material, lighting and EXPLORER composition: unchanged.

Fresh-load boundary captures at ambient times `0s`, `3.7s` and `9.1s` preserve their actual source idle samples (`.480000s`, `.487456s`, `.482251s`) at `a=0`. Preparation converges them deterministically to `.480000s`; no first-render snapshot is retained. Repeated short direction changes therefore sample from absolute ascent progress plus the current ambient phase, not seek history.

## Choreography

- `0–15%` — preparation: approved wide composition holds; ambient source offset settles toward `idle@.48s`.
- `15–40%` — lift-off: Candidate C starts, additive head treatment releases and world ascent eases in gently.
- `40–85%` — ascension: Candidate C reaches `power_on@1.33s`; world displacement, camera lift and camera retreat progress independently.
- `85–100%` — airborne hold: authored pose, root, camera and graphics remain stable under scroll.

All travel curves use quintic smootherstep. There is no parabola, oscillation, intermediate stop, autoplay or time-based advancement of ascent progress.

## Root-motion decomposition

The imported character is normalized to a `5.0` scene-unit height. All values below are in this normalized Three.js scene coordinate system.

For every absolute progress sample:

1. `rawAuthoredDelta = currentHipsWorld - boundaryHipsWorld`;
2. `compensation = -rawAuthoredDelta`;
3. `desiredWorldAscent = (0, sampledAscentY, 0)`;
4. `outerRootPosition = compensation + desiredWorldAscent`;
5. `actualDisplacement = rawAuthoredDelta + outerRootPosition`.

At Candidate C's endpoint, raw authored hips displacement is `(-0.058975, 1.469274, 0.662505)`. The inverse compensation preserves the authored internal pose while preventing accidental double application. The remaining actual displacement is exactly `(0, 1.1, 0)` for restrained or `(0, 1.7, 0)` for cinematic. Translation tracks are not deleted or zeroed, the GLB is untouched and root rotation remains unchanged.

## Trajectory variants

Both variants use identical Candidate C timing and differ only in world travel and deterministic framing.

### Restrained

- desktop ascent: `1.1` units, or `22%` of normalized character height;
- camera lift: `.792` units;
- camera retreat along the fixed H3.1.5 view vector: `2.9` units;
- final projected desktop bounds: `x -0.1523…0.3604`, `y -0.9763…0.7803`.

### Cinematic

- desktop ascent: `1.7` units, or `34%` of normalized character height;
- camera lift: `1.326` units;
- camera retreat along the fixed view vector: `3.2` units;
- final projected desktop bounds: `x -0.1476…0.3494`, `y -0.9225…0.7757`;
- mobile ascent uses the calibrated `.82` multiplier: `1.394` units, with final projected bounds `x -0.6590…0.9512`, `y -0.9135…0.6897`.

Recommendation: **cinematic**. It produces the clearer visible rise and stronger reference-oriented airborne presence while keeping helmet and feet inside the measured desktop and mobile frame. Restrained remains available for owner comparison.

## Camera framing

The ascent begins at the exact approved quadratic Bézier wide endpoint. Camera target and position receive the same delayed upward lift, so the robot still rises relative to the stable atmosphere, HUD and EXPLORER composition. A deterministic retreat along the existing view direction accommodates the Candidate C silhouette growing from `3.6360` to `5.1945` scene units tall.

There is no orbit, roll, FOV animation, character scaling, abrupt recentering or per-frame camera fit. Front and side cameras exist only when `s01AscentDebug=1`; they do not alter the clean preview.

## Scroll and accessibility

- ascent travel: `260vh` desktop and `165vh` mobile;
- H3.1.5-R1 remains `270vh` desktop and `165vh` mobile;
- one existing ScrollTrigger, pin, scene, canvas, renderer, character, mixer and RAF scheduler are retained;
- reverse scrolling reuses the same absolute samplers;
- reduced motion seeks the static endpoint without the extended pin;
- the existing Skip Introduction and non-WebGL content fallbacks remain available.

## Preview URLs

Start the existing development server, then use:

- Cinematic clean: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01MotionState=paused&s01Time=3.7`
- Restrained clean: replace `s01AscentVariant=cinematic` with `s01AscentVariant=restrained`.
- Diagnostics: append `&s01AscentDebug=1`.
- Front/side skeletal views: append `&s01AscentDebug=1&s01AscentView=front` or `side`.
- Vietnamese: replace `/en` with `/vi`.

The clean preview keeps the deterministic seek control in the DOM for diagnostics automation but does not display the debug panel.

## Evidence

Generated evidence is intentionally ignored by Git under `artifacts/h3-1-6-b/`:

- `recordings/restrained-forward.mp4` and `cinematic-forward.mp4` — slow trajectory recordings;
- `comparison-restrained-cinematic.png` — side-by-side trajectory comparison;
- `recordings/pullback-to-ascent.mp4` — complete H3.1.5-R1 boundary transition;
- `recordings/cinematic-reverse.mp4` — reverse traversal;
- `recordings/boundary-direction-changes.mp4` — repeated short reversals;
- `landmarks/` — 0%, 15%, 25%, 40%, 60%, 85% and 100% for both variants;
- `diagnostic-views/front-contact-sheet.png` and `side-contact-sheet.png`;
- `boundary/` — three ambient-phase boundary comparisons;
- `diagnostics/trajectory-diagnostics.json` and `browser-evidence.json` — displacement, camera and projected-bounds evidence;
- `responsive/` — mobile and reduced-motion captures.

## Validation

- TypeScript `tsc --noEmit`: PASS.
- ESLint: PASS.
- H3.1.5-R1 camera diagnostics: PASS (`startError=0`, `endHoldError=0`).
- Candidate C deterministic rig diagnostics: PASS; repeated/reverse sampling and outer-root checks remain within the existing thresholds.
- H3.1.6-B trajectory diagnostics: PASS for monotonic travel, zero boundary, stable hold and repeated/reverse deterministic sampling.
- Browser render inspection: PASS across both trajectories, all landmarks, forward/reverse/boundary changes, desktop, mobile and reduced motion.
- Runtime/hydration: PASS; no React exception, hydration mismatch or WebGL failure. Headless capture reports only expected `ReadPixels` performance warnings and the expected reduced-motion notice.
- Playwright: DEFERRED until P11.
- Production build: NOT RUN, per phase constraint.

## Remaining limitations

- The provisional character and Candidate C do not reproduce the reference asset or its exact performance; they provide the strongest mechanically coherent authored silhouette available in the approved GLB.
- Final airborne typography/graphics choreography and effects are intentionally deferred to H3.1.6-C or later owner-approved gates.
- The future rear-view composition must still be a hard camera cut; this pass introduces no manual character turn.
- Final hardware-GPU frame pacing remains an owner manual-review item; the automated evidence uses headless SwiftShader for deterministic capture.

Stop at the H3.1.6-B visual review gate.
