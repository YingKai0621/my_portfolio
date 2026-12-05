# H3.1.6-B-R1 — Segment Regression Fix & Runtime Audit

## Review gate

This targeted pass fixes the premature awake-head regression in the development-only combined S01 Ascent preview. It does not alter Candidate C, either ascent trajectory, camera choreography, materials, lighting, EXPLORER, any approved scroll distance, or production `/en` and `/vi` behavior.

Stop at H3.1.6-B-R1. H3.1.6-C, spectral transformation, aura and the rear-view hard cut remain out of scope.

## Reproduced regression

The issue was reproduced at the same paused ambient time (`3.7s`) and at the opening of both development previews before changing the sampler:

- approved Pullback preview: head offset `-0.1571 rad`, approximately `-9.001°`;
- combined Ascent preview: head offset `+0.0524 rad`, approximately `+3°`;
- the local Ascent progress reported `0.0000` in both cases.

The before evidence is in `artifacts/h3-1-6-b-r1/before/regression.json`, with matching screenshots in the same directory. `comparison-before-after-opening.png` shows the incorrect combined opening beside the corrected dormant opening.

## Root cause

`s01AscentActive` represented capability: the current query enabled the combined preview. It did not represent timeline position. `sampleCurrentS01Pose()` nevertheless used that flag to enter the Candidate C source branch on every frame and sampled `sampleS01Awakening(1, "assertive").headPitch` before the ascent segment had been reached.

That conflated three independent facts:

1. the preview supports Ascent;
2. the sequence has crossed the Ascent boundary;
3. the current local Ascent progress.

It also made the root-compensation and ascent-camera branches eligible during earlier segments, even though their sampled displacement happened to be zero.

## Exact fix

- The scene now retains `s01AscentActive` only as the capability flag.
- The stage passes an explicit `segmentReached` state alongside local Ascent progress.
- Segment reach is derived from signed sequence distance, with a `0.5px` tolerance so ScrollTrigger rounding at the exact boundary cannot leave Candidate C active while the displayed local progress is `0.0000`.
- Pose sampling, root decomposition and ascent camera offsets use Candidate C only when both Ascent is enabled and its segment has actually been reached.
- At the exact boundary, the prior H3.1.5-R1 sampler remains authoritative. The first positive Ascent sample is continuous because Candidate C still begins from the same approved awake source pose.
- Reverse seeking to the boundary explicitly restores the previous sampler and zero compensation.

No authored clip interval, easing curve or trajectory value changed. Candidate C remains `power_on@0.80–1.33s`.

## Earlier-segment equivalence

The automated browser regression compares Pullback and combined Ascent previews at identical paused ambient time and identical local segment progress. It reads actual world-space position and quaternion data for:

- `Head_Jt`;
- `Neck_Jt`;
- `Spine_1_Jt` and `Spine_2_Jt`;
- left and right shoulder joints.

Covered checkpoints are standby, initialization, dormant hold, power activation, three intermediate head-raise positions, assertive awake hold, camera pullback and full-body hold.

Results:

- opening head treatment: `-9.001°`;
- awake endpoint: `+3.000°`;
- maximum Pullback-versus-Ascent world-quaternion delta across all tested bones and checkpoints: `0.00000242°` (rounding-level);
- maximum world-position delta: `0` scene units;
- reverse Ascent-to-boundary maximum quaternion delta: `0.00000242°`;
- reverse Ascent-to-boundary maximum position delta: `0` scene units;
- boundary compensation: exactly `0,0,0` at the recorded precision;
- Candidate C becomes active only after the Ascent segment is reached.

The machine-readable result is `artifacts/h3-1-6-b-r1/segment-regression.json`. The permanent regression runner is `scripts/h316b-r1-segment-regression.mjs`.

## Runtime audit

### Rendering-required work

- Before the Ascent boundary, one deterministic ambient/awakening pose evaluation remains necessary.
- Inside the Ascent segment, the boundary source sample and Candidate C blend are both necessary: the first establishes the current authored hips reference, while the second supplies the visible pose. Their difference drives root-motion compensation in the normalized character coordinate space.
- Camera, material, lighting and root updates remain part of the render path.

### Diagnostic-only work

The following now require an explicit diagnostic query (`s01TransitionDebug`, `s01AwakeningDebug`, `s01PullbackDebug`, `s01AscentDebug`, `s01RuntimeAudit`, animation study, pose audit or cinematic debug):

- `Box3.setFromObject()` measurements;
- projected bounding-box corner calculations;
- detailed canvas dataset serialization;
- joint world-space diagnostics;
- Long Task observation;
- diagnostic DOM text updates.

Clean preview frames no longer run those measurements or dataset writes. Diagnostic DOM updates are capped at approximately `10Hz`; actual render seeking remains frame-accurate. Existing diagnostics remain available and deterministic when explicitly enabled.

### Hardware measurement

Measurement conditions: local Next.js development server, Chrome headless-new through CDP, `1440×900`, 179 controlled scroll-linked frames per condition, no forced software renderer.

Reported renderer:

`ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU, Direct3D11)`

The renderer check classified this run as hardware-backed; it did not report SwiftShader, software rendering or llvmpipe.

- clean preview: mean `6.06ms`, p50 `6.10ms`, p95 `6.20ms`, p99 `6.40ms`, max `6.40ms`, frames over `50ms`: `0`;
- explicit diagnostics: mean `6.06ms`, p50 `6.10ms`, p95 `6.20ms`, p99 `6.50ms`, max `6.80ms`, frames over `50ms`: `0`.

These are controlled local lab results, not field performance data and not a guarantee for other devices. Full values are in `artifacts/h3-1-6-b-r1/runtime-frame-pacing.json`.

## Evidence

All generated evidence is intentionally ignored by Git under `artifacts/h3-1-6-b-r1/`:

- `comparison-before-after-opening.png` — premature awake pose versus corrected dormant pose;
- `comparison-awakening-equivalence.png` — approved Pullback and combined Ascent at the same head-raise progress;
- `recordings/complete-forward.mp4` — complete opening, awakening, pullback and ascent sequence;
- `recordings/complete-reverse.mp4` — full reverse traversal;
- `recordings/pullback-to-ascent.mp4` — boundary continuity;
- `recordings/cinematic-ascent.mp4` — Candidate C cinematic trajectory;
- `segment-regression.json` — skeletal and boundary assertions;
- `runtime-frame-pacing.json` — renderer and pacing conditions.

## Preview URLs

- Corrected combined sequence: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01MotionState=paused&s01Time=3.7`
- Full diagnostics: append `&s01AscentDebug=1`.
- Approved Pullback comparison: replace `s01Motion=ascent` with `s01Motion=pullback` and append `&s01PullbackDebug=1`.
- Vietnamese: replace `/en` with `/vi`.

## Validation

- TypeScript `tsc --noEmit`: PASS.
- ESLint: PASS.
- H3.1.6-B-R1 earlier-segment browser regression: PASS (all six assertions).
- H3.1.5-R1 camera diagnostics: PASS (`startError=0`, `endHoldError=0`).
- Candidate C rig/animation diagnostics: PASS; repeated and reverse errors remain at rounding level.
- H3.1.6-B ascent trajectory diagnostics: PASS for monotonic travel, zero boundary, stable hold and deterministic samples.
- Browser runtime: PASS; no captured exception, console error, hydration error or WebGL failure.
- Playwright: DEFERRED until P11.
- Production build: NOT RUN, per task constraint.

## Remaining limitations

- The hardware pacing sample covers one local RTX 3060 Laptop GPU and one controlled Chrome development run; mobile and lower-tier hardware still require later device review.
- Diagnostic mode intentionally remains more expensive than clean preview because it measures skinned bounds and projected geometry for evidence.
- The provisional character and Candidate C remain the approved H3.1.6-B assets and choreography; no claim is made that they reproduce MACACO's proprietary character or source implementation.
- Final downstream choreography and effects remain deferred to their owner-approved review gates.
