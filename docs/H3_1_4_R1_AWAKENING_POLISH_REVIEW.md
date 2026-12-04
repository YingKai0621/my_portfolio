# H3.1.4-R1 — Cinematic Awakening Polish Review

## Review gate

Status: **implemented in the isolated development preview; awaiting owner visual selection**.

This pass coordinates the existing S01 head raise, visor, armor reflections and Rich Cinematic HUD. It does not change the production `/en` or `/vi` cinematic timeline, approved camera/composition, atmosphere, stripe, identity, GLB, H3.1.3 mapping or any later shot.

## Reference observations

The local owner-supplied MACACO recording was decoded successfully and reinspected from `00:00–00:05` with an 8 fps contact sheet.

Verified visual observations:

- the helmet/upper-body relationship changes deliberately while the character remains the dominant subject;
- yellow visor accents, HUD activity and brighter armor-edge reflections become more legible around the same activation interval;
- the HUD retains hierarchy rather than making every indicator peak together;
- the alert composition breathes briefly before the recording moves to a materially different camera/framing state;
- the recording alone cannot identify which visible movement belongs to camera, skeleton, material or authored clip.

Implementation choices, not claims about the reference source:

- retain the verified `Head_Jt` local-Z quaternion path and freeze camera, root, neck, spine, torso and shoulders;
- coordinate all scroll-linked responses with pure, reversible functions of normalized awakening progress `q`;
- leave the approved ambient clock independent so stopping scroll also stops cinematic progression, not subtle idle motion.

No reference video, extracted frame or proprietary source is tracked by Git.

## Baseline issue and retained architecture

The original H3.1.4 head motion was stable, but its visor, lighting and HUD responses read as parallel effects rather than one event. The core indicator also used accumulated elapsed time multiplied by changing power, which could produce a large phase jump after a long idle.

The combined preview still uses exactly one pinned S01 stage, one `ScrollTrigger`, one Three.js scene, renderer, character, mixer, RAF scheduler and continuous ambient clock. Travel remains:

| Segment | Desktop | Mobile |
| --- | ---: | ---: |
| H3.1.3 | `230vh` | `140vh` |
| H3.1.4 | `180vh` | `115vh` |

## Head-angle candidates

All candidates start from the approved `-9.001°` Dormant pose and retain the existing quintic smootherstep over `q=.40–.85`.

| Query value | Final local-Z offset | Purpose |
| --- | ---: | --- |
| `baseline` | `0°` | Existing H3.1.4 regression baseline. |
| `assertive` | `+3°` | More confident alert pose without dominating the mechanical silhouette. |
| `cinematic` | `+5°` | Strongest tested lift; still visually safe in the approved framing. |

The sampler restores the latest authored animation-only quaternion before applying one bounded `Head_Jt` local-Z offset per frame. `Neck_Jt` remains at zero manual offset; parent transforms are not rewritten.

## Coordinated energy envelopes

The four approved beats are unchanged: Dormant `0–.20`, Power `.20–.40`, Head Raise `.40–.85`, Awake `.85–1`.

- `power`: quintic buildup across `.20–.40`, then held.
- `emphasis`: rises across `.40–.62`, then resolves across `.72–.90`.
- `settled`: rises across `.72–.90` to describe the energized hold.

The polished candidates share identical visual envelopes and differ only in their final head angle. `baseline` preserves the prior visual response for regression comparison, except for the required core phase-continuity fix.

### Visor and reflection values

For `assertive` and `cinematic`:

- visor boost: `.13 × power + .15 × emphasis − .01 × settled`; peak approximately `+28%`, settled `+12%` before the existing low-amplitude ambient pulse;
- environment/reflection boost: `.025 × power + .035 × emphasis + .005 × settled`; peak approximately `+6%`, settled `+3%`;
- key light: up to approximately `+3.4%`;
- fill light: up to approximately `+2.2%`;
- violet rim light: up to approximately `+11.5%`, settling near `+6.5%`;
- environment light: up to approximately `+4.3%`, settling near `+2.5%`.

Renderer exposure, material colors and bloom are unchanged. The graphite armor, Acid Green visor and violet secondary reflection remain the approved foundation.

### HUD response

- The main waveform gains at most `16%` amplitude scaling plus one bounded deterministic activation contour.
- `SYS_STATUS` receives at most half of that contour and an `8%` amplitude scale, preserving its quieter hierarchy.
- The 28 activity bars retain nonuniform deterministic phases; response scales their existing motion by up to `22%`, with a small index-dependent emphasis capped at `8%`.
- The five diagnostic tracks retain their existing phases and receive at most `14%` response scaling.
- No HUD panel, measurement claim, random spike or new animation loop was added.

### Core phase correction

Previous form:

`-90 + elapsedSeconds × 30 × amount × (1 + power × .18)`

Corrected form:

`-90 + elapsedSeconds × 30 × amount + boundedScrollOffset`

The ambient phase now advances at a constant rate. The polished scroll offset is a pure bounded function of `q` (maximum `22°`, settled `6°`) and therefore remains deterministic and reversible. Waiting does not magnify the effect of a later power change, and power does not reset or reverse the accumulated ambient phase.

## Preview URLs

Shared base:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=awakening`

- Baseline: append `&s01AwakeningPolish=baseline`
- Assertive: append `&s01AwakeningPolish=assertive`
- Cinematic: append `&s01AwakeningPolish=cinematic`
- Diagnostic: append `&s01AwakeningDebug=1`
- Vietnamese: replace `/en` with `/vi`

Diagnostic mode exposes `q`, beat, intended pitch, applied head quaternion, power, emphasis, current visor emissive intensity, HUD response and core phase. Clean previews keep these controls hidden.

## Validation and evidence

Ignored review evidence lives under `artifacts/h3-1-4-r1/`:

- three controlled awakening recordings: `baseline-awakening-11s.mp4`, `assertive-awakening-11s.mp4`, `cinematic-awakening-11s.mp4`;
- `helmet-comparison-baseline-assertive-cinematic.png`;
- assertive frames at `q=0/.20/.40/.55/.70/.85/1` and `assertive-progress-contact.png`;
- `assertive-reverse-11s.mp4`;
- `assertive-long-idle-30s-then-awakening.mp4` (activation begins after 30 seconds; final ambient time approximately 45 seconds);
- mobile and reduced-motion frames;
- three machine-readable browser verification files and `rig-diagnostics.txt`;
- the local reference contact sheet.

The recordings and contact sheets were inspected. Movement remains controlled in both directions, the head does not fold or roll, the visor geometry remains readable, and the lighting/HUD response is visible without turning the entire scene brighter.

Rig diagnostics sampled all three candidates at `q=0/.20/.40/.55/.70/.85/1`, repeated each pose and reverse-seeked between samples. Maximum recorded return error was approximately `0.000002°`; root position/rotation and manual neck offset remained zero. Browser diagnostics confirmed one canvas, one pin spacer, frozen camera/FOV/target/root, correct endpoint angles and no horizontal overflow.

Clean extension-disabled Chrome did not reproduce the Next.js hydration issue previously shown by the owner. The only console error was the pre-existing `/favicon.ico` 404. The prior `cz-shortcut-listen` body attribute is injected by a browser extension and was absent in the clean run; no warning was hidden.

- TypeScript: PASS — `npm run typecheck`.
- ESLint: PASS — `npm run lint`.
- Rig diagnostics: PASS — `node scripts/h28-rig-diagnostics.mjs`.
- Playwright: **DEFERRED** to P11.
- Production build: not run, as required.
- Dependencies: unchanged.

## Recommendation and limitations

**Recommendation for owner review: `assertive` (`+3°`).** In the inspected same-time comparison it creates a clearly more alert silhouette than baseline while retaining more mechanical weight than `+5°`. `cinematic` remains safe and is useful if the next approved shot needs stronger upward intent; it is not automatically selected.

Known limitations:

- physical-device motion and GPU performance remain unverified;
- exact ownership of movement in the external recording cannot be inferred from pixels alone;
- final variant remains an owner visual decision;
- the known missing favicon is outside this focused cinematic pass.

Stop at the **H3.1.4-R1 visual review gate**. Do not proceed to H3.1.5.
