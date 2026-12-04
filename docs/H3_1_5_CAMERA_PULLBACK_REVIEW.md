# H3.1.5 — Cinematic Camera Pullback & Full-Body Reveal Review

## Review gate

Status: **implemented in the isolated development preview and awaiting owner visual approval**.

The owner selected the H3.1.4-R1 `assertive` ending (`Head_Jt` local-Z offset `-9.001° → +3°`). H3.1.4 is therefore closed without an R2. H3.1.5 starts from that exact settled frame and adds only the next camera/HUD/narrative sequence:

`Awake close-up → camera pullback → upper-body reveal → full-body reveal → wide hold`.

No ascent, jump, root translation, root rotation, torso/spine/neck/limb override, orbit, rear view, camera roll, material redesign or later storyboard shot is included.

## Preview

- Clean EN: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=pullback>
- Diagnostic EN: append `&s01PullbackDebug=1`
- Clean VI: replace `/en` with `/vi`
- Existing H3.1.4-R1 assertive preview remains available with `s01Motion=awakening&s01AwakeningPolish=assertive`.

The pullback preview remains development-only. Production `/en` and `/vi` keep the existing production cinematic timeline.

## Reference analysis

The owner-supplied MACACO recording was decoded locally and reinspected from `00:02–00:06` at 10 fps. The ignored contact sheet is `artifacts/h3-1-5/reference/macaco-02-06-contact.jpg`.

Verified observations from pixels:

- the close helmet/upper-body composition is held before the framing changes materially;
- the camera/character relationship opens in stages rather than through a constant-speed zoom;
- startup interface graphics persist during the early movement, then clear before the stable full-body composition;
- the full-body silhouette receives a readable hold and a separate narrative region;
- the reference includes character/elevation changes that cannot be attributed precisely from the recording alone.

Implementation decisions:

- reproduce only the observable framing rhythm with original camera/HUD code;
- keep the approved authored idle pose and assertive head offset instead of inferring an ascent or new skeletal performance;
- preserve the Glacial Precision visual system rather than reproduce MACACO branding, color, source, assets or shaders.

The reference video and extracted frames remain Git-ignored and are not committed.

## Continuous architecture

H3.1.5 extends the existing analytical scroll coordinate with local progress `r`. It retains exactly one pinned stage, one `ScrollTrigger`, one canvas, renderer, scene, character, `AnimationMixer`, RAF scheduler and ambient clock.

| Segment | Desktop | Mobile | Local progress |
| --- | ---: | ---: | --- |
| H3.1.3 first-scroll continuity | `230vh` | `140vh` | `p` |
| H3.1.4-R1 awakening | `180vh` | `115vh` | `q` |
| H3.1.5 pullback | `200vh` | `130vh` | `r` |

The approved `p` and `q` mappings are unchanged. During H3.1.5, both remain exactly `1`. Scroll remains native and directly synchronized; there is no wheel interception, snapping, numeric scrub lag or smooth-scroll controller.

## Camera choreography

The path is a real `PerspectiveCamera` dolly. The canvas and character are never CSS-scaled, and the character root remains at position/rotation zero. FOV is held at the approved value throughout.

The start keyframe is the exact H3.1.4-R1 assertive ending:

| View | Start position | Start target | FOV |
| --- | --- | --- | ---: |
| Desktop | `1.9290, 2.6608, 2.0673` | `-0.2410, 2.8808, -0.6627` | `31°` |
| Mobile | `1.9590, 2.5108, 4.7873` | `-0.1210, 2.4308, -0.6627` | `39°` |

The current posed rig bounds measured in the clean desktop run are approximately `2.6340 × 3.6596 × 2.7987`. The upper-body and wide keyframes are derived once from those posed bounds, the current aspect ratio and the approved camera direction. This keeps the character asset replaceable while avoiding per-frame camera fitting. Representative settled keyframes:

| View | Wide position | Wide target | Visual result |
| --- | --- | --- | --- |
| Desktop | `4.6233, 1.2029, 5.8988` | `-0.5326, 1.7256, -0.5878` | complete figure, approximately 84% of the usable stage height, negative space on the left |
| Mobile | `2.4872, 1.9018, 6.4275` | `-0.1902, 1.7988, -0.5878` | portrait-specific full-body framing with head/feet retained and localized copy below |

The progress sampler is absolute and deterministic:

| `r` | Beat | Result |
| ---: | --- | --- |
| `0–.15` | Awake hold | Exact assertive ending; no camera movement. |
| `.15–.50` | Upper-body reveal | Quintic-eased dolly-out, upper-torso target shift, early HUD withdrawal. |
| `.50–.85` | Full-body reveal | Continued dolly to the bbox-calibrated wide frame, deceleration, remaining HUD withdrawal and narrative entry. |
| `.85–1` | Wide hold | Position, target, FOV and pose hold exactly. |

There is no previous-frame interpolation or damping. Reverse scrolling samples the same keyframes in reverse and restores the exact close-up boundary.

## HUD and narrative handoff

The existing R7.1 HUD is not replaced. Its mounted groups withdraw with compositor-only opacity/translation:

- diagnostics/activity: `r=.18–.40`;
- initialization/signal: `r=.28–.55`;
- system/unit/core: `r=.40–.70`;
- registration marks/fragments: `r=.60–.85`.

The existing single HUD ambient loop continues while these parent groups withdraw. No second timer or animation loop was introduced.

At `r=.68–.84`, one localized editorial statement enters the left-side negative space:

- EN: `EXPLORER.` / `Discovering new technologies.`
- VI: `NGƯỜI KHÁM PHÁ.` / `Khám phá những công nghệ mới.`

The copy is factual and follows the already approved About/Explorer content. It does not repeat personal identity or introduce Engineer/Builder early. Supporting graphics are limited to one technical axis label and one registration cross.

## Lighting and rig safety

- The pullback starts with the exact settled assertive lighting/material state.
- A restrained maximum `+2%` key/environment, `+4%` fill and `+3%` rim response is introduced only as the lower body enters frame.
- The approved graphite, Acid Green and Electric Violet material treatment, atmosphere, stripe system and visor response are unchanged.
- The authored idle clip remains authoritative. Only the already approved `+3°` `Head_Jt` offset is reapplied from the animation-only quaternion.
- Root position/rotation, neck, both spine joints, shoulders, arms and legs receive no H3.1.5 procedural transform.

## Diagnostics and accessibility

`s01PullbackDebug=1` exposes deterministic seek and reports global progress, `p/q/r`, beat, camera position/target/FOV, rig bounds, projected bounds, intended head pitch, HUD visibility, type visibility and all three travel allocations.

- Desktop uses the full `200vh` pullback travel.
- Mobile uses an independently calibrated `130vh` path and typography layout.
- Reduced motion is unpinned and immediately presents the readable final wide composition with `p=q=r=1`; continuous ambient motion remains disabled.
- Skip Introduction remains keyboard-accessible and exits the one combined pin.

## Review evidence

All evidence is ignored under `artifacts/h3-1-5/`:

- reference contact sheet at 10 fps;
- desktop `r=0/.15/.25/.40/.50/.65/.85/1` frames and diagnostics;
- mobile VI `r=0/.15/.25/.40/.50/.65/.85/1` frames and diagnostics;
- debug frames with camera/bounds/HUD/type readouts;
- reduced-motion static frames and diagnostics;
- `pullback-reveal-12s.mp4`;
- `awakening-to-pullback-15s.mp4`;
- `full-combined-15s.mp4`;
- `pullback-reverse-12s.mp4`;
- `pullback-boundary-jog-14s.mp4`;
- H3.1.3 and H3.1.4 regression JSON;
- clean production and pullback console reports.

The recordings and contact sheets were visually inspected. The dolly reads continuously in both directions, the strong close-up and full-body frames breathe, HUD groups clear in order, and the narrative does not cover the helmet. Browser sampling found one canvas, one pin spacer, no page-level horizontal overflow, unchanged root transforms and no Next.js/hydration/WebGL exception. The only network error remains the pre-existing missing `/favicon.ico` 404.

## Validation

- H3.1.3 transition regression: **PASS** — `230vh` unchanged, camera/root frozen, one canvas, no overflow.
- H3.1.4-R1 awakening regression: **PASS** — `230vh + 180vh` unchanged, assertive endpoints correct, camera/root/neck invariant.
- Rig/pullback diagnostics: **PASS** — repeated/reverse joint error remained at or below `0.000002°`; every camera-path repeat error was `0`; root/neck constraints remained unchanged.
- TypeScript: **PASS** — `npm run typecheck`.
- ESLint: **PASS** — `npm run lint`.
- Diff whitespace validation: **PASS** — `git diff --check` (line-ending conversion notices only).
- Production build: not run, per phase constraint.
- Playwright: **DEFERRED** to P11.

## Open review items

- Owner visual approval of pullback tempo, full-body scale and Explorer composition.
- Physical-device wheel/touch feel and GPU frame timing remain unverified.
- The provisional GLB still requires confirmed public redistribution/use rights before deployment.

Stop at the **H3.1.5 visual review gate**. Do not proceed to H3.1.6 or H3.2.
