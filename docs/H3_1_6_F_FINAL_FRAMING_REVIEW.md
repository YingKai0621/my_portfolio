# H3.1.6-F — Hero-Dominant Framing Review

Status: **visual review gate**

Checkpoint inspected: `c5434f8f0acd7c213e58580f3352a7f2f7e568aa`

Scope: S01 ascent-camera framing only. H3.1.7 is not implemented.

## Reference directories inspected

The following local assets were opened and visually inspected before implementation:

- `docs/reference/Screen Recording 2026-11-27 232138.mp4`
- `artifacts/h3-1-6-e/reference-analysis/`
- `artifacts/h3-1-6-e/landmarks/`
- `artifacts/h3-1-6-e/responsive/`
- `artifacts/h3-1-6-e/comparison-full-body.png`
- `artifacts/h3-master-storyboard/hard-cut/`

No separately named pair of owner-comparison screenshots was found in the workspace. The existing H3.1.6-E comparison sheet, rendered landmarks, responsive captures and the extracted MACACO sequence were therefore used as the direct current/reference comparison. No observation is attributed to a file that was not opened.

## Exact reference frames and timestamps

The primary visual calibration used these consecutive extracted frames:

- `frame_5_400.png` — 00:05.400
- `frame_6_800.png` — 00:06.800
- `frame_8_200.png` — 00:08.200
- `frame_9_533.png` — 00:09.533

The existing contact sheet `artifacts/h3-1-6-e/reference-analysis/contact-sheet.png` was used to verify the progression across that interval. `artifacts/h3-master-storyboard/hard-cut/frame-286.jpg` and `frame-287.jpg` were also inspected to retain awareness of the later cut boundary; no H3.1.7 cut behavior was implemented.

## Direct visual observations

Observed directly in the MACACO frames:

- The figure is the dominant object, filling roughly the viewport height rather than sitting inside it as a small full-body model.
- The helmet remains readable with deliberate space above it while the lower legs or feet are allowed to leave the frame.
- The shoulder/chest silhouette occupies a broad central region and reads from a restrained three-quarter view.
- The sequence uses substantial black negative space around a brightly reflected figure.
- Spectral treatment appears as broad fields and slabs around the silhouette, with strong pale/iridescent armor highlights.
- The camera/subject relationship changes across consecutive frames; the final composition is not a static front-view product display.

Observed directly in the H3.1.6-E implementation:

- The approved airborne hold rendered the whole character at about 84.91% projected stage height.
- Both feet remained visible, shoulders occupied less of the viewport, and the robot read more frontally.
- `EXPLORER` competed with the smaller character instead of supporting a dominant silhouette.
- The green atmospheric field occupied more of the frame, the aura ribbons were thinner, and the armor highlights were weaker than the reference.

## Observed differences vs current implementation

Before H3.1.6-F, the final camera retreated 3.2 normalized scene units after the approved pullback endpoint. That produced a final camera distance of 9.933815 and a projected character height of 0.849101. The visible result was materially smaller than the selected reference frames.

The framing correction leaves the pullback endpoint, character scale, root transform, FOV, pose, material, aura and scroll travel unchanged. It only changes the deterministic post-boundary ascent camera trajectory:

- `baseline`: preserves the reviewed H3.1.6-E camera exactly.
- `immersive`: reduces final ascent retreat to 1.2 units and introduces a 0.75-unit lateral camera calibration.
- `monumental`: reduces final ascent retreat to 0.9 units and introduces a 1.1-unit lateral camera calibration.

The vertical camera/target offsets are 0, 0.1 and 0.225 units respectively. Because position and target move together, these offsets reframe the character without changing its root or simulating closeness with FOV.

## Before/after comparison against the reference

Desktop airborne-hold diagnostics at identical progress:

| Variant | Camera position | Target | FOV | Camera distance | Projected height | Relative to baseline |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Baseline | `2.6065,3.4171,8.8295` | `-0.5326,3.0404,-0.5878` | 38 | 9.933815 | 84.91% | 100% |
| Immersive | `2.6860,3.4413,6.6963` | `-0.5326,3.1404,-0.5878` | 38 | 7.969186 | 111.43% | 131.2% |
| Monumental | `2.9232,3.5549,6.3013` | `-0.5326,3.2654,-0.5878` | 38 | 7.712661 | 117.03% | 137.8% |

The baseline-to-Monumental comparison resolves the in-scope framing gap most closely: the helmet remains legible, the chest and shoulders dominate, and lower-leg cropping is intentional. Immersive provides a less aggressive alternative. The reference still has broader spectral fields and a more reflective silhouette, but those are not camera defects.

Evidence generated locally and intentionally excluded from Git:

- `artifacts/h3-1-6-f/comparison-baseline-immersive-monumental.png`
- `artifacts/h3-1-6-f/comparison-reference-baseline-immersive-monumental.png`
- `artifacts/h3-1-6-f/landmarks/`
- `artifacts/h3-1-6-f/recordings/immersive-pullback-to-ascent.mp4`
- `artifacts/h3-1-6-f/recordings/monumental-pullback-to-ascent.mp4`
- `artifacts/h3-1-6-f/recordings/monumental-reverse.mp4`
- `artifacts/h3-1-6-f/responsive/`

## Implementation inference

The numeric camera offsets are implementation inferences, not measurements taken from MACACO. They were tuned by comparing the actual 1920×1080 render against the opened reference frames. The model, pose and viewport are different, so copying a nominal distance or target percentage would not guarantee the observed composition.

The restrained lateral camera calibration is used to strengthen the three-quarter view. No model/root rotation, full orbit, CSS/canvas scale, artificial blur or FOV zoom was introduced.

## Composition response

The integrated `EXPLORER` typography is kept outside the character transform. On desktop, its ascent offset and scale growth are reduced as framing becomes more dominant, preventing the title from simply enlarging with the robot. Supporting graphics retain their established positions, and the energy ribbon continues to cross below the visor rather than covering it. Mobile keeps its own portrait calibration and readable EN/VI typography.

## Next.js development issue audit

The red issue shown in the owner's earlier screenshot is a React hydration attribute mismatch caused by `cz-shortcut-listen="true"` being inserted before hydration. Existing repository evidence identifies ColorZilla's content script as the injector. The application does not render this attribute.

The H3.1.6-F clean-profile audit used Chrome with extensions disabled and found:

- no `cz-shortcut-listen` attribute on `<html>` or `<body>`;
- no such attribute in server HTML;
- no hydration exception or console error;
- the Next.js development portal may exist for its normal indicator, but it did not report a hydration error.

No warning was hidden and no `suppressHydrationWarning` workaround was added. Disable ColorZilla for localhost, or use a clean browser profile, to prevent the extension-side mismatch.

## Earlier-segment and continuity checks

- Opening, Awakening Assertive and Pullback Deliberate remain equivalent between pullback and ascent modes.
- The exact pullback/ascent boundary starts with zero retreat, lateral offset and vertical offset for every framing variant.
- Candidate C still owns active ascent; root-motion compensation and outer-root orientation remain unchanged.
- Forward, reverse and repeated samples are deterministic.
- Reverse scroll returns ownership to the boundary and restores the same rig transform.
- The existing FOV remains 38 degrees throughout these evidence captures.
- Reduced-motion behavior remains on the existing static path; no new time-based loop or scroll controller was added.

## Mobile evidence

At 390×844, the separately calibrated final projected heights are approximately 91.48% for Immersive and 95.35% for Monumental. Both English and Vietnamese captures keep the helmet readable and preserve the mobile title hierarchy. Mobile uses smaller lateral and vertical offsets than desktop to avoid sacrificing shoulder readability to the narrow aspect ratio.

Preview URLs:

- Baseline: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01AirborneFraming=baseline&s01SpectralMaterial=iridescent&s01Aura=cinematic&s01AscentDebug=1&s01MotionState=paused&s01Time=3.7`
- Immersive: replace `s01AirborneFraming=baseline` with `s01AirborneFraming=immersive`.
- Monumental: replace `s01AirborneFraming=baseline` with `s01AirborneFraming=monumental`.
- Vietnamese: replace `/en` with `/vi`.

## Remaining visual differences

These differences remain visible and are explicitly outside the camera-only H3.1.6-F scope:

- MACACO has stronger white/spectral highlights and a brighter iridescent edge response.
- Its aura reads as broad spectral fields; the current implementation still uses thinner energy ribbons.
- The reference retains more pure black negative space, while the current green atmosphere fills more of the frame.
- The two character assets have different shoulder proportions and authored poses, so camera calibration cannot make their silhouettes identical.

These items must be reconsidered in a later approved material/aura/environment task. They were not silently mixed into this framing pass.

## Intentional deviations and reasons

- `EXPLORER` and the Glacial Precision graphic language are retained instead of copying MACACO typography or branding.
- The green/violet material and atmosphere remain unchanged because they belong to approved H3.1.6-D/E work.
- Monumental uses a restrained three-quarter camera adjustment rather than rotating the character; this preserves root orientation and rig continuity.
- Lower-leg cropping is accepted because the reference prioritizes character dominance over full-body visibility.

## Validation

- TypeScript (`npm run typecheck`): PASS.
- ESLint (`npm run lint`): PASS.
- H3.1.6-F framing sampler: PASS.
- H3.1.5-R1 pullback camera diagnostic: PASS.
- H3.1.6-A rig/animation diagnostic: PASS.
- H3.1.6-B ascent diagnostic: PASS.
- H3.1.6-D material regression diagnostic: PASS.
- H3.1.6-E aura regression diagnostic: PASS.
- H3.1.6-B-R1 browser segment regression: PASS, including earlier-segment equivalence, boundary ownership, reverse restoration and zero browser errors.
- Hardware browser pacing during regression: mean 6.05 ms, p95 6.20 ms, max 7.0 ms in the clean view; no frame exceeded 50 ms.
- Playwright: **DEFERRED** until P11 per project policy.
- Production build: not run, as required by this phase.

## Review recommendation

`monumental` is the closest of the three camera-only variants to the reference's subject dominance and intentional lower-leg crop. It remains a review variant; the baseline is not silently replaced without owner approval.

**STOP — H3.1.6-F visual review gate. H3.1.7 has not been implemented.**
