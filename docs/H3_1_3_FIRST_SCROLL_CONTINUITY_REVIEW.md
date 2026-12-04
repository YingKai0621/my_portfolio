# H3.1.3 — S01 First Scroll Continuity Review

## Review gate

**Status:** implemented in the isolated development preview and awaiting owner visual approval.

H3.1.3 connects the approved H3.1.2 Standby composition to the approved R7.1 Initialization HUD state. It does not start the robot awakening, alter the production cinematic timeline, or change the approved camera, character pose, material, atmosphere, identity, stripe or HUD designs.

## Preview

- Clean EN: `http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=transition`
- Diagnostic EN: append `&s01TransitionDebug=1`
- Clean VI: replace `/en` with `/vi`
- Optional calibration: append `&s01Travel=2.3` where the value is viewport heights.

The preview exists only in development and is gated by both `cinematicS01=1` and `s01Motion=transition`. The production `/en` and `/vi` timeline remains unchanged.

## Reference analysis

The owner-supplied MACACO recording was reinspected from `00:00` to approximately `00:03.2` using representative local frame extraction. The observable sequence is:

1. A complete identity/stripe composition holds briefly.
2. The identity and industrial band withdraw progressively rather than disappearing in one frame.
3. The technical overlay becomes denser in successive groups.
4. Persistent status graphics maintain visual continuity through the change.

The reference also begins character and camera movement during this interval. Those changes are deliberately excluded because H3.1.3 freezes the approved S01 character and camera. Reference timestamps were used only to study ordering and overlap; they were not copied as time-based playback or mapped directly to scroll.

No MACACO source, shader, model, recording or other proprietary asset was added to the repository.

## Scroll architecture

- One native-scroll GSAP `ScrollTrigger` pins the isolated S01 viewport.
- Desktop travel defaults to `230vh`; mobile travel defaults to `140vh`.
- Scroll progress is absolute and deterministic. The same progress always produces the same DOM and shader state, including during reverse scrolling and rapid direction changes.
- There is no scroll snapping, wheel interception, global smoothing, second scroll listener or time-driven transition playback.
- Ambient breathing, material, background and HUD micro-motion continue from their independent elapsed-time clock. Scroll changes do not reset or seek that clock.
- The existing top navigation is fixed only inside this isolated review mode so the approved opening frame remains intact while the pinned stage sits immediately below it.

### Progress map

| Range | Beat | Visual behavior |
| --- | --- | --- |
| `0.00–0.20` | Opening hold | Approved Standby composition holds; ambient motion continues. |
| `0.20–0.45` | Withdrawal | Scroll cue and identity recede; the WebGL stripe band withdraws geometrically from right to left and resolves with a restrained screen-door dissolve. |
| `0.45–0.80` | Initialization | Signal intensity increases, initialization rows expand, then system, unit, core, activity, diagnostics and late markers enter in a staggered sequence. |
| `0.80–1.00` | Initialization hold | Full approved Initialization state holds without adding a robot awakening beat. |

DOM transition layers use only opacity and transform. The stripe transition reuses the existing shader controls instead of adding a second canvas or visual system.

## Frozen composition checks

Across forward, reverse and direction-change samples, the scene reported:

- Camera position: `1.9290,2.6608,2.0673`
- Camera target: `-0.2410,2.8808,-0.6627`
- FOV: `31.00`
- Root position: `0.0000,0.0000,0.0000`
- Root rotation: `0.0000,0.0000,0.0000`
- Pose: authored dormant idle around `0.48s`, with the already-approved low-amplitude H3.1.2 ambient sampling

No root, torso, shoulder, neck or camera scroll choreography was introduced.

## Diagnostic mode

`s01TransitionDebug=1` exposes:

- normalized transition progress;
- current beat;
- independent ambient elapsed time;
- current scroll travel;
- a deterministic seek control.

Automated Chromium diagnostics sampled the ordered sequence `0 → .20 → .35 → .45 → .60 → .80 → 1 → .80 → .60 → .45 → .35 → .20 → 0` plus short direction changes around the withdrawal boundary. Results:

- progress matched every requested position within `0.003`;
- camera, target, FOV, root position and root rotation remained invariant;
- the stage remained pinned directly below the `80px` navigation region;
- exactly one scene canvas was present;
- no page-level horizontal overflow was observed.

## Responsive and reduced motion

- Desktop uses the full staged sequence over `230vh`.
- Mobile uses the same deterministic ordering over a shorter `140vh` travel and retains the approved responsive S01 framing.
- `prefers-reduced-motion: reduce` removes pinning and continuous ambient playback, then presents the final static Initialization state immediately.
- The Skip Introduction control remains keyboard-accessible and moves directly to the end of this isolated transition.

## Review evidence

Generated evidence is intentionally ignored under `artifacts/h3-1-3/`:

- Desktop frames: `p000`, `p020`, `p035`, `p045`, `p060`, `p080`, `p100` at `1920×1080`
- Mobile frames: `mobile-p045-390x844.png`, `mobile-p100-390x844.png`
- Reduced-motion frame: `reduced-1920x1080.png`
- Forward recording: `forward-scroll.mp4`
- Reverse recording: `reverse-scroll.mp4`
- Short movements and direction changes: `short-movements-pauses.mp4`
- Machine-readable forward/reverse/jog checks: `verification.json`
- Opening-reference contact sheet used for sequence analysis: `reference/opening-00-03-contact.jpg`

The three recorded 1280×720 Chromium sessions reported average render-loop intervals of approximately `6.27–6.48ms`. This is headless diagnostic timing, not a real-device FPS guarantee. Initial development-mode GLB/shader compilation produced expected one-time long tasks in isolated cold-load runs; the measurements are kept separate from steady-state scroll continuity.

The only console error observed was the existing missing `/favicon.ico` response. There were no hydration, Next.js runtime, WebGL or transition exceptions.

## Validation

- Rig diagnostics: **PASS** — repeated and reverse-seek quaternion error remained at or below `0.000003°`; all ambient samples reported zero root position/rotation delta.
- TypeScript: **PASS** — `npm run typecheck`.
- ESLint: **PASS** — `npm run lint`.
- Production build: not run; excluded by the phase request.
- Playwright: **DEFERRED** to P11 per the approved project workflow.

## Review questions

1. Does the `230vh` desktop travel give the withdrawal and HUD reveal enough room without feeling slow?
2. Is the `0.20–0.45` stripe/identity withdrawal visually clear without creating an empty composition?
3. Does the HUD density progression from `0.45–0.80` feel deliberate enough before the first real awakening beat?
4. Is the shorter `140vh` mobile version appropriately direct?

Stop at this gate. H3.1.4 and all later robot/camera choreography remain out of scope until approval.
