# H3.1.4 — S01 Robot Awakening Review

Status: **implemented in an isolated development preview; awaiting owner visual review**.

Production `/en` and `/vi` remain on the existing cinematic timeline. H3.1.4 is activated only by the development query `cinematicS01=1&s01Motion=awakening`.

## Preview

- Clean EN: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=awakening>
- Diagnostic EN: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=awakening&s01AwakeningDebug=1>
- Clean VI: <http://localhost:3000/vi?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=awakening>
- Preserved H3.1.3 preview: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=transition>

## Reference reinspection

The locally supplied MACACO recording was reinspected from `00:00` through `00:05` using a newly extracted 4 fps contact sheet. The recording and extracted frames remain ignored review evidence and are not tracked.

### Direct visual observations

- The character remains the dominant subject while its helmet/upper-body relationship changes deliberately rather than snapping.
- Emissive accents and interface activity support the awakening beat.
- The strongest apparent motion is a composition produced by character animation and framing together.
- The reference later changes scale and framing substantially as it moves toward its next shot.

### Deliberate H3.1.4 constraints

- The reference does not prove which bones own every visible movement.
- H3.1.4 therefore does **not** infer torso, neck, shoulder or root animation from the recording.
- Camera movement and the reference's later pullback remain out of scope.
- The implemented head movement uses only the already verified `Head_Jt` local-Z pitch axis.

## Continuous sequence architecture

The combined preview retains one:

- pinned S01 viewport;
- `ScrollTrigger`;
- Three.js renderer and scene;
- character instance, `AnimationMixer` and RAF loop;
- independent ambient clock.

The total scroll range is split analytically rather than by creating a second pinned section:

| Segment | Desktop | Mobile | Local progress |
| --- | ---: | ---: | --- |
| H3.1.3 first-scroll continuity | `230vh` | `140vh` | `p` |
| H3.1.4 awakening | `180vh` | `115vh` | `q` |

`p` preserves the approved H3.1.3 mapping. It reaches `1` before `q` begins and remains `1` throughout H3.1.4. The new range is meaningful animation travel rather than blank spacing.

## Awakening choreography

| `q` | Beat | Deterministic result |
| ---: | --- | --- |
| `0.00–0.20` | Dormant hold | H3.1.3 final composition and `-9.001°` head offset remain stable. |
| `0.20–0.40` | Power activation | Existing emissive materials, fixed S01 lighting and existing HUD activity intensify subtly. No panels are added. |
| `0.40–0.85` | Slow head raise | A quintic smootherstep moves `Head_Jt` local-Z pitch from `-0.1571` rad to `0` rad. |
| `0.85–1.00` | Awake hold | Neutral authored head pose is held without overshoot while the ambient idle continues underneath. |

The first review candidate stops at neutral `0°`. A positive upward offset was not added because the verified neutral pose already reads alert and avoids unverified neck compensation.

## Rig ownership and determinism

Each rendered sample follows this order:

1. Restore the last animation-only bone quaternions.
2. Sample the existing authored idle clip in its narrow verified window around `0.48s`.
3. Store the new animation-only quaternions.
4. Multiply one bounded local-Z quaternion into `Head_Jt`.
5. Leave `Neck_Jt`, both spine joints, shoulders, root position and root rotation untouched.

There is no repeated Euler conversion, accumulated offset, manual root rotation, second mixer or second scene.

Rig diagnostics at `q = 0, .20, .40, .55, .70, .85, 1` reported:

- repeated-seek maximum: `0.000002°`;
- reverse-seek maximum: `0.000002°`;
- neck delta maximum: `0.000002°` (numerical precision only);
- root rotation delta: `0°`.

## Diagnostics

Append `s01AwakeningDebug=1` to expose development-only controls for:

- transition progress `p` and H3.1.3 beat;
- awakening progress `q` and H3.1.4 beat;
- intended head pitch;
- actual rendered head quaternion;
- ambient elapsed time;
- both scroll travel allocations.

The canvas datasets additionally expose camera, target, FOV, root transform, head and neck quaternions, awakening power, intended pitch and neutral neck offset. Diagnostic controls are hidden from clean review URLs and are absent from production.

## Accessibility and responsive behavior

- Reduced motion skips scroll choreography and presents the stable final awake pose.
- Mobile uses the approved mobile S01 camera and independent `140vh + 115vh` allocation.
- Skip Introduction releases the combined pin and continues to About.
- Native touch/keyboard scrolling remains intact; no smooth-scroll dependency was added.
- The existing localized navigation and EN/VI development labels remain available.

## Review evidence

All evidence is ignored under `artifacts/h3-1-4/`:

- `combined-forward.mp4`
- `combined-reverse.mp4`
- `short-movements.mp4`
- `desktop-q000.png`, `desktop-q020.png`, `desktop-q040.png`, `desktop-q055.png`, `desktop-q070.png`, `desktop-q085.png`, `desktop-q100.png`
- `desktop-progress-contact.png`
- `helmet-neck-comparison.png`
- `mobile-q055.png`, `mobile-q100.png`
- `reduced-motion.png`
- `verification.json`
- `reference/macaco-00-05-contact.jpg`

The browser verification sequence exercised forward, reverse, boundary and rapid direction changes. It confirmed `q` input tracking, `p=1` throughout H3.1.4, frozen camera/root/neck offset, one S01 canvas, one S01 pin spacer and no horizontal overflow. The recorded ambient render loop averaged approximately `6.2–6.3ms` per sampled frame in headless Chrome; this is review-machine evidence, not a production performance guarantee.

## Validation

- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `node scripts/h28-rig-diagnostics.mjs`: passed, including new H3.1.4 repeat/reverse checks.
- Headless browser invariant verification: passed.
- Production `/en`: no hydration/runtime/Next.js overlay issue detected.
- Preserved `s01Motion=transition` URL: no hydration/runtime/Next.js overlay issue detected.
- Playwright: **DEFERRED** to P11 by project policy.
- Production build: not run, per phase constraint.

The browser still requests a missing `/favicon.ico`, producing the pre-existing network 404. It does not create a Next.js development issue overlay and is outside this scoped motion pass.

## Review gate

Review the awakening tempo, the `-9° → 0°` helmet arc, power activation restraint and final awake hold. Do not proceed to H3.1.5 until the owner approves this isolated sequence.
