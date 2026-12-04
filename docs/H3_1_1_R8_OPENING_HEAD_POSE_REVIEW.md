# H3.1.1-R8 — Opening Head Pose Review

## Review status

- **Baseline:** `562fdf0174a9ae97a0ae5e18c1ff29b61a9867f8`.
- **Scope:** isolated `cinematicS01` development preview only.
- **Status:** three static pose studies are ready for owner selection; no final pose is selected by this implementation.
- **Frozen:** approved R7.1 camera, framing, root transform, torso and shoulder pose, Spectral Metallic grade, dense atmosphere, Precision Industrial Stripes, Industrial Precision wordmark, Rich Cinematic HUD, navigation and production timeline.

## Reference observations

The local MACACO recording was re-inspected across `00:00–00:05`, including the native opening frames and the transition into its technical-interface shot. The opening reads as a composed dormant mechanical character: the helmet has a modest downward intention, the neck remains open rather than collapsed, the shoulders carry the mass, and the visor direction anticipates a later upward movement. Camera perspective contributes to the apparent inclination, so the reference was used to judge silhouette and mechanical intent rather than to infer a numerical bone angle.

Representative source frames remain local-only under `artifacts/h3-master-storyboard/`; the reference recording and extracted frames are not committed.

## Skeleton and animation findings

### Verified hierarchy and axes

- `Head_Jt` is parented through `Head_Jt:SSC`; `Neck_Jt` is parented through `Neck_Jt:SSC`.
- At the inspected bind hierarchy, the local Z axes of both `Head_Jt` and `Neck_Jt` resolve approximately along world `(-1, 0.015, 0)`, making local Z the rig's effective left/right pitch axis in the approved view.
- Actual browser renders verify that a negative local-Z offset lowers the visor. Positive local Z is the opposing upward direction.
- No root, spine, torso or shoulder offset is applied by this study.

Neutral animation-only local quaternions at the approved sample are exposed for diagnostics:

- `Head_Jt`: `(0.129699, 0.004041, 0.192384, 0.972703)`.
- `Neck_Jt`: `(-0.995141, 0.090939, -0.020656, 0.031577)`.

### Authored pose candidates

- Approved clip: `idle`, duration `1.8333 s`, 62 channels.
- Approved sample: `0.4800 s`, approximately 26.2% of the clip.
- The idle clip contains only two rotation keys for `Head_Jt` and two for `Neck_Jt`.
- Samples at approximately 20%, 40%, 60% and 80% retain the same head and neck local quaternions. The observed change in head-forward direction comes from animated parent/torso transforms.
- Changing the idle sample time would therefore alter the wider body, hips, shoulders and silhouette without providing an authored head-only bow. It was rejected because R8 freezes the approved composition.

## Implementation approach

The existing `sampleCinematicAnimation()` remains the sole animation sampler. The R8 calibration is applied only after its authored `idle@0.4800` sample and only in the isolated S01 preview.

`applyS01HeadPose()` reuses the sampler's stored animation-only quaternions. Before applying a variant, it restores each controlled bone to that authored value and multiplies one bounded local-space quaternion. This prevents accumulation across repeated draws, resizes and reverse seeks; it does not introduce an Euler loop or a second mixer.

The three query-driven variants are:

- **A — Neutral Baseline:** `Head_Jt 0 rad`, `Neck_Jt 0 rad`.
- **B — Subtle Bow:** `Head_Jt -0.0873 rad` (approximately `-5.00°` around local Z), `Neck_Jt 0 rad`.
- **C — Dormant Mechanical:** `Head_Jt -0.1571 rad` (approximately `-9.00°` around local Z), `Neck_Jt 0 rad`.

Rendered appearance was prioritized over distributing rotation numerically. Testing showed that even a small neck contribution translated the whole helmet more strongly around this rig's neck pivot, so the final studies use the minimum required neck contribution: zero. B remains restrained; C is clearly more dormant without helmet/chest intersection.

## Composition verification

All desktop variants report the same approved camera and root state:

- Camera position: `(1.9290, 2.6608, 2.0673)`.
- Target: `(-0.2410, 2.8808, -0.6627)`.
- FOV: `31°`.
- Root rotation: `(0, 0, 0)`.

All mobile variants retain the approved mobile camera:

- Camera position: `(1.9590, 2.5108, 4.7873)`.
- Target: `(-0.1210, 2.4308, -0.6627)`.
- FOV: `39°`.

Manual review of the full compositions, close-ups and uncropped diagnostics found no sideways head twist, torso movement, shoulder displacement, helmet/chest intersection or viewport overflow. The three-quarter side profile remains intact.

## Preview URLs

Use the same frozen R7.1 settings for every comparison.

### Standby

- Neutral: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=neutral>
- Subtle Bow: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=subtle-bow>
- Dormant: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=dormant>

### Initialization

- Neutral: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01Pose=neutral>
- Subtle Bow: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01Pose=subtle-bow>
- Dormant: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01Pose=dormant>

An invalid production query such as `/en?s01Pose=dormant` does not activate S01 preview mode or the pose calibration.

## Render evidence

Generated evidence is ignored by Git and is not included in the commit:

- `artifacts/h3-1-1-r8/standby-comparison-1920x360.png`.
- `artifacts/h3-1-1-r8/initialization-comparison-1920x360.png`.
- `artifacts/h3-1-1-r8/helmet-neck-comparison-1860x620.png`.
- `artifacts/h3-1-1-r8/body-diagnostic-comparison-1440x300.png`.
- `artifacts/h3-1-1-r8/mobile-comparison-1170x844.png`.
- Individual 1920×1080 Standby and Initialization captures for all three variants.
- Individual 1440×900 uncropped body diagnostics for all three variants.
- Individual 390×844 mobile captures for all three variants.
- `artifacts/h3-1-1-r8/production-query-isolation-1440x900.png`.

## Pose stability

The local rig diagnostic samples Head, Neck, Spine 1, Spine 2 and both shoulder joints. For each variant it performs the same pose eight times, then seeks to another cinematic progress and back before sampling again.

- Neutral: repeated max difference `0.000002°`; reverse-seek max difference `0.000002°`.
- Subtle Bow: repeated max difference `0.000002°`; reverse-seek max difference `0.000002°`.
- Dormant: repeated max difference `0.000002°`; reverse-seek max difference `0.000002°`.

Desktop and mobile browser captures report identical final head/neck quaternions for the same variant, confirming that viewport changes do not alter the skeletal pose.

## Next.js development issue

A clean isolated Chrome/CDP run reports an empty Next.js portal and no React exception or hydration warning. Neither `<html>` nor `<body>` contains `cz-shortcut-listen` in that run.

The previously supplied red indicator showed a hydration mismatch caused by `cz-shortcut-listen="true"` being injected into the DOM by a browser extension before React hydration. It is unrelated to R8 source code, so no application warning was suppressed or hidden. The clean run still reports the existing `/favicon.ico` 404 network request; this is not a Next.js overlay issue and remains outside the R8 scope.

## Validation

- `node scripts/h28-rig-diagnostics.mjs` — passed the existing deterministic seek checks and all three new pose-stability checks.
- `npm run typecheck` — passed.
- `npm run lint` — passed.
- Manual browser review — completed for all Standby, Initialization, diagnostic and mobile variants.
- Production-query isolation — passed.
- Playwright — **DEFERRED** to P11.
- Production build — not run, as required.
- Dependencies — unchanged.

The diagnostic script also prints pre-existing `THREE.PropertyBinding` warnings for omitted `:SSC` helper-node position tracks in its reconstructed lightweight skeleton. The browser scene loads the actual GLB hierarchy and does not reproduce these warnings.

## Remaining limitations

- R8 is a static study. No idle motion, head raise or first-scroll choreography is implemented.
- The owner must choose the final variant; this report makes no selection on their behalf.
- Mobile evidence is browser-emulated and still benefits from physical-device review before later production integration.
- The provisional GLB remains local-only and is not committed, redistributed or approved for public deployment.

## Review gate

Stop at **H3.1.1-R8**. Await explicit owner selection and approval. Do not proceed to H3.1.2.
