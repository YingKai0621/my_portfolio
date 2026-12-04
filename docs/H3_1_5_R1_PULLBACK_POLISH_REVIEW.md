# H3.1.5-R1 — Camera Continuity & Wide Composition Polish Review

## Review gate

Status: **implemented in the isolated S01 development preview; awaiting owner visual approval**.

This pass changes only the H3.1.5 pullback segment. The approved H3.1.3 and H3.1.4-R1 mappings, opening composition, atmosphere, stripes, wordmark, Rich HUD, dormant opening pose, ambient motion and production Hero are unchanged. No ascent, spectral transformation, aura ribbon, rear-view cut, gesture or landing work is included.

## Preview URLs

- Deliberate EN (default): <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=pullback&s01PullbackPacing=deliberate>
- Current pacing EN: append `&s01PullbackPacing=current`.
- Diagnostic: append `&s01PullbackDebug=1`.
- Vietnamese: replace `/en` with `/vi`.
- Numeric review override remains available through `s01PullbackTravel=<viewport-heights>`.

## Camera continuity correction

### Confirmed baseline issue

The H3.1.5 sampler previously used two independent quintic smootherstep intervals: `r=.15–.50` and `r=.50–.85`. Each interval had zero derivative at its endpoints, so position and target velocity collapsed to almost zero at the upper-body keyframe `r=.50`. This created an unintended intermediate stop even though the camera never jumped.

### R1 implementation

R1 uses one quadratic Three.js trajectory for camera position and one for target. Their control points are solved so both curves pass through the approved upper-body keyframe at trajectory time `.5`. A single global quintic envelope maps `r=.15–.85` onto each curve.

- Exact H3.1.4-R1 start camera is preserved.
- The upper-body keyframe remains on the trajectory rather than becoming a stop.
- Wide endpoint is preserved conceptually; its small numerical change comes only from the fixed calibration pose described below.
- FOV remains `31°` desktop and `39°` mobile.
- Camera and target have continuous velocity through `r=.50`.
- Sampling remains an absolute pure function of normalized `r`; there is no previous-frame damping.
- Character root, canvas scale, camera orbit and camera roll are unchanged.

Representative desktop samples:

| `r` | Position | Target | FOV |
| ---: | --- | --- | ---: |
| `.15` | `1.9290, 2.6608, 2.0673` | `-0.2410, 2.8808, -0.6627` | `31°` |
| `.50` | `3.4085, 2.0841, 4.0544` | `-0.2981, 2.4599, -0.6087` | `31°` |
| `.85` | `4.5923, 1.1948, 5.8597` | `-0.5326, 1.7144, -0.5878` | `31°` |

Finite-difference comparison at `r=.50`, measured in scene units per normalized progress:

| Profile | Position velocity | Target velocity |
| --- | ---: | ---: |
| Legacy two-segment path | `0.000141` | `0.000035` |
| R1 continuous path | `13.019344` | `3.226638` |
| R1 immediately left (`.499`) | `13.025147` | `3.216393` |
| R1 immediately right (`.501`) | `13.013126` | `3.236780` |

The ignored comparison artifacts are `artifacts/h3-1-5-r1/before-after-camera-path.png`, `camera-velocity-comparison.svg` and `camera-velocity.json`.

## Pacing options

The preceding scroll segments remain unchanged:

| Segment | Desktop | Mobile |
| --- | ---: | ---: |
| H3.1.3 | `230vh` | `140vh` |
| H3.1.4-R1 | `180vh` | `115vh` |

H3.1.5 now exposes two named review presets:

| Pullback preset | Desktop | Mobile | Intent |
| --- | ---: | ---: | --- |
| `current` | `200vh` | `130vh` | Exact previous allocation. |
| `deliberate` | `270vh` | `165vh` | Default R1 review tempo with more observation time. |

The same one-pin, one-ScrollTrigger architecture is retained. Scroll is native, `scrub: true` remains deterministic and there is no wheel interception, snapping, smooth-scroll controller or autoplay.

## Deterministic camera calibration

### Previous risk

The path bounds were created from whichever skinned pose happened to be rendered on the first pullback frame. Those bounds could vary slightly with ambient idle time, awakening progress or restored scroll state.

### R1 correction

Camera fitting now temporarily samples one documented calibration pose: the original GLB `idle` clip at `0.480s` plus the approved H3.1.4-R1 assertive `Head_Jt +3°` offset. Bounds and the aspect-specific path are derived from that pose once; the actual current pose is restored before rendering.

Browser diagnostics confirmed identical bounds (`2.6340 × 3.6363 × 2.7987`) and the same sampled camera after reverse seeking, resize-return and a fresh reload. The path is recalibrated only when aspect changes. Root position/rotation stayed zero, FOV stayed fixed and page overflow stayed zero at `1920×1080`, `1366×768`, `1024×768` and `390×844`.

## Authored full-body pose audit

The provisional GLB contains four verified clips:

| Clip | Duration |
| --- | ---: |
| `power_on` | `2.667s` |
| `build` | `7.333s` |
| `descent` | `4.400s` |
| `idle` | `1.833s` |

The combined H3.1.5 preview continues to use the approved authored `idle@0.48s` body pose. Its lifted knee and bent supporting leg are present in the source clip; they are not caused by the camera or a manual leg override. R1 does **not** replace it.

An ignored contact sheet compares `idle@0.12/0.48/0.90/1.40s`, `power_on@2.13s`, `build@4.40s` and `descent@3.52s`: `artifacts/h3-1-5-r1/pose-audit/authored-pose-contact-sheet.png`. The `power_on` sample provides the clearest upright silhouette for a possible future ascent, while the selected idle and late descent samples remain bent. `build@4.40s` carries authored root translation outside this fixed review camera, so it is not a safe drop-in pose.

The MACACO recording was decoded and reinspected around `00:05–00:09`. Its full-body character reads more elongated and airborne, with straighter leg lines and a stronger editorial support system. The pixels do not identify its source clip, rig controls or root-motion strategy, so this is a visual observation only—not a basis for changing our skeleton.

No neck, spine, shoulder, arm or leg transform was added. The contact sheet is a future owner decision aid, not an ascent implementation.

## Wide composition and lighting

`EXPLORER.` / `NGƯỜI KHÁM PHÁ.` remains the only narrative word in the segment. The former single axis label and cross were replaced with a restrained original graphic field:

- two asymmetric technical rails;
- two registration crosses;
- one optical alignment motif;
- opposing corner registrations;
- a compact tick rail and peripheral pixel fragments.

The graphics are ordinary decorative HTML/CSS, remain `aria-hidden`, introduce no dashboard panels and use opacity/transform only during the existing group reveal. Vietnamese typography has a narrower desktop scale and an independently checked mobile scale to avoid clipping and page overflow.

The approved graphite material palette is unchanged. Only the existing wide-frame illumination allowance was tuned from maximum `+2/+4/+3/+2%` to `+3/+6/+4/+3%` for key/fill/rim/environment so the lower-body mechanics remain legible at distance. Acid Green and Electric Violet accents are unchanged; spectral transformation is not present.

## Evidence inspected

All review evidence is Git-ignored under `artifacts/h3-1-5-r1/`:

- before/after camera path and velocity comparison;
- `slow-deliberate-pullback-14s.mp4` and its inspected contact sheet;
- `current-pacing-9s.mp4` and its inspected contact sheet;
- `deliberate-reverse-12s.mp4` and its inspected contact sheet;
- final clean desktop and laptop screenshots;
- mobile and tablet Vietnamese screenshots;
- authored pose contact sheet;
- MACACO `00:05–00:09` reference contact sheet;
- deterministic reload/resize/reverse JSON;
- browser diagnostics for both pacing presets.

The actual recordings were inspected. The R1 camera no longer breathes to a stop at the upper-body keyframe, reverse playback follows the same path, the wide hold remains stable, and the graphic field does not introduce horizontal overflow.

## Validation

- TypeScript: **PASS** — `npm run typecheck`.
- ESLint: **PASS** — `npm run lint`.
- Rig diagnostics: **PASS** — `node scripts/h28-rig-diagnostics.mjs`.
- Camera continuity diagnostic: **PASS** — `node scripts/h315-r1-camera-diagnostics.mjs`.
- H3.1.3 regression: **PASS** — `230vh`, frozen camera/root, one canvas and no overflow.
- H3.1.4-R1 regression: **PASS** — `180vh`, correct assertive endpoints, frozen camera/root/neck and one pin spacer.
- Reduced motion: **PASS** — final wide composition is static, unpinned and overflow-free.
- Clean browser console: no Next.js, hydration, WebGL or runtime exception; the pre-existing missing `/favicon.ico` remains the only network error.
- Diff whitespace: **PASS** — `git diff --check` (line-ending notices only).
- Production build: not run, as required.
- Playwright: **DEFERRED** to P11, not failed.
- Dependencies: unchanged.

## Remaining review questions

- Owner visual choice between `current` and default `deliberate` pacing.
- Owner decision on whether a future ascent should transition to an upright authored clip; no pose change is made here.
- Physical-device wheel/touch feel and GPU frame timing remain unverified.
- The provisional GLB still requires confirmed public redistribution/use rights before deployment.

Stop at the **H3.1.5-R1 visual review gate**. Do not proceed to H3.1.6 or H3.2.
