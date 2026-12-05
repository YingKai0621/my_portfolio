# H3.1.6-C — Airborne Cinematic Composition Review

Status: **implemented for isolated visual review; no composition selected**

Checkpoint continued: `c9524fadaaac39182e4a9dd59ec052707d5bdf4c`

Scope: development-only S01 ascent preview. Production `/en` and `/vi` remain unchanged.

## 1. Preserved cinematic baseline

The implementation keeps the reviewed H3.1.6-B configuration intact:

- Candidate C, `power_on@0.80–1.33s`.
- Cinematic ascent trajectory and 1.7-unit desktop displacement.
- Existing root-motion compensation, root rotation, character scale, head/neck treatment, camera path, target curve and FOV.
- Existing desktop travel `230vh + 180vh + 270vh + 260vh` and mobile travel `140vh + 115vh + 165vh + 165vh`.
- One pinned stage, renderer, scene, character, mixer, ambient clock and ScrollTrigger.

No spectral material, aura, hard cut, rear view, new gesture, landing or later-shot work is included.

## 2. Boundary tolerance correction

### Verified defect

The previous test compared `ascentDistance > .5`, although `ascentDistance` is expressed in viewport-travel multipliers. On the reviewed desktop sequence this treated half a viewport multiplier as if it were half a pixel and deferred Candidate C ownership by about 19.23% of the ascent.

### Correction

The sequence now derives the tolerance from the actual rounded ScrollTrigger range:

```text
pixelsPerTravelUnit = (ScrollTrigger.end - ScrollTrigger.start) / totalTravel
toleranceTravel = 0.5px / pixelsPerTravelUnit
```

At the measured `1440 × 900` run:

- Actual ScrollTrigger range: `8460px`.
- Total travel: `9.4` viewport multipliers.
- Ascent boundary: scroll position `6119px`.
- Corrected tolerance: `0.00055556` travel units, exactly `0.5px`.
- Native scroll at `6118px`: inactive.
- Native scroll at `6119px`: inactive.
- Native scroll at `6120px`: Candidate C active.

The extended H3.1.6-B-R1 runner also verifies 1%, 5%, 10%, 15% and 20% ascent progress plus reverse return to the boundary. Candidate C owns every positive checkpoint, while the earlier awakening and pullback poses remain equivalent.

Evidence: `artifacts/h3-1-6-c/boundary-regression/segment-regression.json`.

## 3. Reference observations

Local reference reviewed: `docs/reference/Screen Recording 2026-11-27 232138.mp4`, approximately `00:05.000–00:09.533`.

Representative frames were extracted to `artifacts/h3-1-6-c/reference-analysis/macaco-05000-09533-contact.jpg`.

Verified from the recording:

- The airborne character remains a readable full-body subject near the central field rather than drifting with every graphic element.
- Large horizontal typography is distributed across the composition, with the character silhouette retaining clear ownership.
- Long horizontal rules, small registration marks, compact geometric motifs and peripheral technical details establish scale without becoming a boxed dashboard.
- Several graphic anchors remain stable while the character moves, making vertical displacement perceptible.
- Black negative space and restrained peripheral density prevent the spectral material from flattening into the background.
- Graphic entrances are staggered; not all markers appear or move together.
- The final full-body composition is held before the frame-286-to-287 camera cut.

The recording does not reveal DOM/WebGL ownership, shader code, source animation logic or implementation details. This phase uses original CSS/DOM geometry and does not reuse reference assets.

## 4. Composition variants

All variants share the same character, animation, camera, scroll travel, material, lighting and controlled ambient time.

### Baseline

Query: `s01AirborneComposition=baseline`

The reviewed H3.1.6-B presentation is preserved without the new airborne graphic layer. This remains the regression reference and default when the query is omitted.

### Industrial Editorial

Query: `s01AirborneComposition=editorial`

- Keeps the solid EXPLORER treatment to the left of the character.
- Adds stable horizontal alignment rails, asymmetric registration motifs, a vertical rise rail and sparse fragment groups.
- Reduces the previous wide graphic layer slightly during the strongest ascent framing.
- Prioritizes immediate readability and clear separation from the robot.

### Cinematic Integrated

Query: `s01AirborneComposition=integrated`

- Moves EXPLORER toward the character as ascent strengthens.
- Transitions the primary word to an outlined treatment on desktop so it can cross the silhouette without creating a large opaque obstruction.
- Keeps the supporting sentence solid and readable.
- Uses the same graphic vocabulary with more pronounced type/character interaction.
- Retains a solid, lower composition on mobile rather than forcing the desktop overlap into a narrow viewport.

The variants are review options. Neither is selected as production art direction by this implementation.

## 5. Motion choreography

One extended pullback DOM controller owns both the previous pullback graphics and the new ascent graphics, preventing competing style writes.

- `0.00–0.15` — Preparation: exact pullback endpoint; no new airborne cluster is visible.
- `0.15–0.40` — Lift-off: main horizon extends, vertical rise rail and first registration anchor enter in staggered envelopes.
- `0.40–0.85` — Ascension: peripheral constellation and fragment groups resolve; typography reaches its variant-specific composition.
- `0.85–1.00` — Airborne hold: graphic movement settles and the composition retains negative space.

Narrative reveals use absolute ascent progress. Only subtle fragment/constellation drift uses the existing ambient clock. All changed visual properties are compositor-friendly `transform`, individual `translate` and `opacity`; no layout measurement is performed per frame.

At `a=0` or before the corrected segment boundary, the controller restores the exact approved pullback endpoint. Reverse scrolling withdraws the new elements through the same deterministic envelopes.

## 6. Preview URLs

Run `npm run dev`, then use:

- Baseline EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=baseline&s01MotionState=paused&s01Time=3.7`
- Editorial EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=editorial&s01MotionState=paused&s01Time=3.7`
- Integrated EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01MotionState=paused&s01Time=3.7`
- Editorial VI: replace `/en` with `/vi` in the editorial URL.
- Integrated VI: replace `/en` with `/vi` in the integrated URL.

The Restrained trajectory remains available through `s01AscentVariant=restrained` for diagnostics; it is not changed by this phase.

## 7. Evidence

Ignored review material is stored under `artifacts/h3-1-6-c/` and is not committed:

- `comparison-baseline-editorial-integrated.png` — identical-progress 1920×1080 comparison.
- `landmarks/` — 0%, 15%, 40%, 60%, 85% and 100% for all three variants.
- `recordings/editorial-forward.mp4` and `recordings/integrated-forward.mp4` — slow variant recordings.
- `recordings/integrated-reverse.mp4` — deterministic reverse sequence.
- `recordings/native-wheel-live.mp4` — genuine Chrome run using native wheel input with continuously running ambient time, spanning late pullback through ascent.
- `responsive/` — mobile EN, mobile VI, desktop VI and reduced-motion evidence.
- `boundary-regression/` — boundary ownership, earlier-segment equivalence, forward/reverse regression and runtime pacing.
- `reference-analysis/` — extracted reference-only contact sheet.

## 8. Validation and runtime results

- TypeScript: passed (`npm run typecheck`).
- ESLint: passed (`npm run lint`).
- H3.1.6-B-R1 segment regression extended with early-ascent checks: passed.
- Existing rig determinism diagnostic: passed; repeated and reverse-seek quaternion deltas remain effectively zero at the sampled checkpoints.
- Existing H3.1.5-R1 camera-path diagnostic: passed; exact start and end-hold errors remain zero.
- Existing ascent sampler diagnostic: passed for both Restrained and Cinematic trajectories; Cinematic still resolves to `1.7` displacement, `1.326` camera lift and `3.2` retreat.
- Dormant opening pitch remains approximately `-9°`: passed.
- Assertive awakening and earlier pose equivalence: passed.
- Candidate C boundary ownership and reverse restoration: passed.
- Camera/root/ascent trajectory regression: passed through exact dataset comparison in the segment runner.
- Browser console/runtime exceptions in evidence runs: none. The reduced-motion run emitted the expected Motion development warning only.
- Production isolation: the new layer is development-only and requires the S01 ascent preview query.
- Playwright: **DEFERRED to P11**.
- Production build: not run, per phase constraint.

### Frame-pacing method

Chrome headless ran with the default ANGLE hardware path and reported `NVIDIA GeForce RTX 3060 Laptop GPU / D3D11`. A 180-frame requestAnimationFrame sample advanced the existing sequence deterministically:

- Clean preview: mean `6.06ms`, p95 `6.20ms`, max `7.00ms`, no interval above `50ms`.
- Diagnostic preview: mean `6.06ms`, p95 `6.20ms`, max `6.40ms`, no interval above `50ms`.

These are RAF interval measurements in one controlled local run, not GPU render-query timings and not device-wide performance guarantees.

## 9. Recommendation for owner review

Review **Cinematic Integrated** first because the outlined EXPLORER treatment creates the strongest relationship between identity and airborne silhouette while keeping the robot readable. Keep **Industrial Editorial** as the conservative alternative when maximum copy clarity is preferred.

This is a recommendation only. Final artistic selection remains at the H3.1.6-C review gate.

## 10. Known limitations

- The approved graphite/acid/violet material remains intentionally non-spectral; the visual gap from the reference's holographic material is expected and belongs to a later phase.
- Evidence uses the current conceptual development asset and local viewport/GPU conditions.
- The new graphic system is intentionally sparse; final density should not be increased until the owner selects a composition.
- No later camera cut or post-ascent choreography is included.

**STOP: H3.1.6-C visual review gate. Do not proceed to spectral transformation or aura.**
