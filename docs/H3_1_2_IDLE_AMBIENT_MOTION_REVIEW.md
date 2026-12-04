# H3.1.2 — S01 Idle Animation & Ambient Motion Review

## Review status

- **Scope:** isolated S01 development preview only.
- **Baseline:** `105e084a7bfff45cf2324cb17da0894600616e18`.
- **Selected composition:** approved Dormant head pose, dense atmosphere, Precision Industrial stripe, Industrial Precision identity and Rich HUD.
- **Status:** ready for owner visual review; not production-approved and not connected to cinematic scroll progress.
- **Unaffected:** production `/en` and `/vi`, camera choreography, cinematic timeline, later shots and all sections after the opening.

## Locked static foundation

The ambient preview preserves the approved S01 constants:

- authored idle reference: `idle@0.4800s`;
- `Head_Jt`: `-0.1571rad` local Z offset;
- `Neck_Jt`: no manual offset;
- character root position and rotation: unchanged;
- desktop camera: `1.9290, 2.6608, 2.0673`;
- desktop target: `-0.2410, 2.8808, -0.6627`;
- desktop field of view: `31°`.

No manual torso, spine, root or camera animation was added. The production scene remains seek-only.

## Reference observations

The local MACACO reference recording was re-inspected from `00:00–00:05`, including denser sampling across the first `00:00–00:01.5`. The reusable time-based observations were a restrained signal waveform, low-amplitude status activity, slowly evolving atmospheric texture and subtle reflected-light variation.

Large framing, stripe and character-composition changes in that interval appear tied to the reference's cinematic/scroll progression and were intentionally excluded from this idle pass. The exact separation between time-driven and scroll-driven motion cannot be verified from the recording alone, so this implementation uses original, deliberately restrained motion rather than inferring proprietary behavior.

## Motion architecture

- One existing `WebGLRenderer`, one `AnimationMixer` and one request-animation-frame loop remain authoritative.
- Ambient elapsed time is separate from cinematic progress and is enabled only when the development URL explicitly includes `cinematicS01=1&s01Motion=ambient`.
- The character samples only the existing authored idle clip within `0.462–0.498s`, using two long deterministic sine periods (`8.4s` and `13.2s`).
- The approved Dormant head offset is reapplied from the current animation-only quaternion on every sample.
- A fixed preview hips offset keeps camera position and target invariant while the skeleton breathes subtly.
- HUD motion is sampled imperatively from the scene loop; React does not re-render each animation frame.
- Frame deltas are capped at `100ms` to avoid a large jump after an interrupted frame.

## Animated elements

| Element | Motion | Timing / intensity |
| --- | --- | --- |
| Character | Narrow authored-idle sampling around `0.48s` | `8.4s` + `13.2s`; desktop intensity `1`, mobile `.55`, lower-core devices `.68` |
| Visor / emissive channels | Subtle intensity breathing | `6.8s` + `11.6s`; maximum modulation approximately `5.5%` |
| Metallic reflection | Very small environment-intensity modulation | `9.7s`; approximately `1.2%` |
| Atmosphere | Slow large-field drift | `24s` horizontal and `30s` vertical periods |
| Micro-specks | Deterministic drift in the existing atmosphere draw call | `0.55px/s` horizontal and `-0.28px/s` vertical |
| Industrial stripe | Slow seamless shader phase | `9 CSS px/s` |
| Signal traces | Deterministic traveling signal | Vector path sampling capped at `30fps` |
| Activity bars / diagnostics | Low-amplitude scale variation | Multiple nonidentical slow phases |
| Core indicator | Continuous restrained revolution | `12s` per revolution |
| Registration markers / fragments | Sub-pixel drift and opacity breathing | Slow deterministic phases |

The animation adds no independent particle system, camera movement, root rotation, scene transition or awakening action.

## Development controls

The ambient preview exposes development-only **Play**, **Pause**, **Reset** and deterministic `0–30s` seek controls. The static baseline remains available through `s01Motion=static`; no motion query parameter also preserves the previous static behavior.

## Lifecycle and accessibility

- The loop stops while the stage is outside the viewport, the document is hidden, the preview is paused, the WebGL context is lost or the component is disposed.
- Returning to the viewport resumes from the same ambient clock without a time jump.
- `prefers-reduced-motion: reduce` disables the ambient clock and presents the complete Dormant composition as a static frame, including the robot.
- Mobile keeps the same composition with a reduced motion budget and no page-level horizontal overflow.
- Controls retain visible keyboard focus. Decorative HUD content remains excluded from the accessibility tree.

## Preview URLs

- Standby ambient: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=dormant&s01Motion=ambient>
- Standby at a known time: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=dormant&s01Motion=ambient&s01MotionState=paused&s01Time=5>
- Initialization ambient: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01Pose=dormant&s01Motion=ambient>
- HUD-only ambient: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01HudOnly=1&s01Pose=dormant&s01Motion=ambient>
- Explicit static baseline: <http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=dormant&s01Motion=static>
- Vietnamese ambient preview: <http://localhost:3000/vi?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby&s01Pose=dormant&s01Motion=ambient>

All parameters are development-preview gated. Supplying `s01Motion=ambient` without `cinematicS01=1` does not activate the isolated preview or alter production behavior.

## Render evidence

Generated evidence is intentionally ignored by Git:

- `artifacts/h3-1-2/standby-ambient-18s-1920x1080.mp4` — 18s, H.264, 1920×1080, 30fps.
- `artifacts/h3-1-2/initialization-ambient-18s-1920x1080.mp4` — 17.93s, H.264, 1920×1080, 30fps.
- `artifacts/h3-1-2/hud-only-ambient-15s-1920x1080.mp4` — 15s, H.264, 1920×1080, 30fps.
- `artifacts/h3-1-2/helmet-neck-ambient-15s-900x800.mp4` — 15s close crop, H.264, 900×800, 30fps.
- `artifacts/h3-1-2/standby-ambient-t{0,2,5,10,15}-1920x1080.png` — deterministic known-time frames.
- `artifacts/h3-1-2/mobile-ambient-t5-390x844.png` — mobile composition at a known time.
- `artifacts/h3-1-2/reduced-motion-static-1920x1080.png` — reduced-motion static fallback.
- `artifacts/h3-1-2/static-baseline-1920x1080.png` — explicit static regression frame.
- `artifacts/h3-1-2/*-contact.png` — visual contact sheets for full-frame, initialization, HUD-only and helmet/neck inspection.

Visual inspection found no obvious loop seam, neck collapse, flicker, camera drift, root drift or large pose change. The WebGL captures used Chrome headless with the NVIDIA RTX 3060 Laptop GPU D3D11 renderer. The scene reported approximately `6.3–7.4ms` average request-animation-frame intervals in this unthrottled headless environment; this is diagnostic timing only, not a real-device FPS guarantee.

## Validation

- Rig diagnostics sampled ambient times `0`, `2`, `5`, `10`, `15` and `120s`: repeated and long-run quaternion return error at or below `0.000002°`; root position/rotation delta `0`.
- Browser lifecycle checks passed: play, pause, resume, reset, offscreen pause, onscreen resume, resize, camera invariance, root invariance and no horizontal overflow.
- Clean production URL check: no Next.js portal issue, hydration error or runtime exception. `s01Motion` query values do not activate the preview without `cinematicS01=1`.
- Static, mobile and reduced-motion frames were rendered and visually inspected.
- `npm run typecheck` — passed.
- `npm run lint` — passed.
- Playwright — **DEFERRED** to P11 per the approved workflow.
- Production build — not run; explicitly excluded for this focused review pass.
- Dependencies — unchanged.

The clean development console still reports a missing `/favicon.ico` request. This predates and is unrelated to H3.1.2; no application or hydration error was observed.

## Remaining limitations

- Physical-device mobile and integrated production-timeline performance remain unverified.
- The exact time-driven behavior of the external reference cannot be confirmed from a rendered recording.
- The current ambient clock is intentionally review-only. Integration into later cinematic states requires a separate approved phase.
- Final intensity and timing remain owner visual-review decisions.

## Review gate

Stop at **H3.1.2**. Await explicit owner approval before H3.1.3 or production timeline integration.
