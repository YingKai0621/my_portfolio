# H3.1.6-E — Cinematic Aura & Spectral Environment Review

Status: implementation complete; awaiting owner visual approval.

Checkpoint input: `cfd490ca0169f4e5237aba43b27b61b9a6c6aab9` on `main`.

## Scope and preserved foundation

This pass adds only the spatial energy field around the existing H3.1.6-D airborne composition. The selected awakening, pullback, Candidate C interval, root-motion compensation, cinematic ascent, camera, Full Iridescent material response, EXPLORER composition, background, stripes and HUD are unchanged. Production `/en` and `/vi` remain isolated from the development-only S01 review path.

No rear-view cut, camera orbit, manual character rotation, hand gesture, palm gathering, architecture, landing, afterimage, screen shake or About reveal was introduced.

## Reference reinspection

Source inspected: `docs/reference/Screen Recording 2026-11-27 232138.mp4`, approximately 00:03.300–00:09.567. Timestamped frames and a contact sheet are stored locally under `artifacts/h3-1-6-e/reference-analysis/` and are intentionally ignored by Git.

### Observable facts

- The early close framing uses a dense yellow-green atmospheric field with substantial black space; it does not read as a uniform full-screen glow.
- The transition into the full-body state combines iridescent armor, dark negative space, large white typography, sparse star-like marks and broad translucent spectral regions behind the character.
- The strongest spectral regions vary in width, hue and apparent depth. They do not read as evenly spaced circular rings.
- The full-body state holds long enough for the armor and environment to remain readable. Subtle environmental/material movement continues during the hold.
- Immediately before the first close-up cut the full-body silhouette is still stable. Immediately after it, the camera composition changes abruptly to a large helmet/shoulder detail.

### Technical hypotheses, not verified implementation facts

- The broad spectral regions may be shader-driven planes or composited layers rather than simulated tubes.
- The reference recording cannot establish its proprietary shader source, geometry construction, renderer passes or source timeline.
- The local implementation therefore reproduces only observable qualities—layering, restrained motion, color relationships and visual rhythm—using original geometry and shaders.

## Legacy aura audit

`cinematic-aura.ts` remains untouched for the legacy production timeline. Its three CPU-rebuilt ribbons, global progress windows and palm-gathering phase are not compatible with S01. Enabling it would also add per-frame geometry updates and incorrect choreography.

H3.1.6-E uses a dedicated `cinematic-s01-aura.ts` controller. It shares the existing scene, renderer, RAF scheduler, ambient clock and ScrollTrigger but none of the legacy global progress or palm behavior.

## Geometry and shader architecture

- One cached indexed `BufferGeometry` contains all primary ribbons and filaments, producing one transparent ribbon draw call.
- One cached `Points` geometry contains the deterministic particle field, producing one particle draw call.
- Curves are authored as asymmetric, non-coplanar cubic paths with bounded local irregularity. They are not identical helices or circular rings.
- Width, taper, endpoint fades, irregular breaks and flow bands are shader-driven. Geometry is never recreated or rewritten per frame.
- Acid Green remains the identity accent; Spectral Silver, Electric Violet, Spectral Cyan and restrained rose are distributed along paths rather than applied as a random rainbow cycle.
- The existing atmosphere receives one bounded, localized spectral response. At aura strength zero the added term is mathematically zero.
- The S01 preview still has no EffectComposer or bloom pass.

## Character anchoring

The controller is positioned only after the final pose, authored hips displacement, hips compensation and cinematic root displacement have been sampled and `character.root.updateMatrixWorld(true)` has run.

The stable anchor is:

`final outer root position + cached normalized character half-height`

The character height is already calibrated once by the loader. This avoids per-frame skinned bounds, avoids using clip-varying local hips translation, and does not apply raw hips movement twice. Rendered diagnostics report identical character and aura anchors (maximum observed error: `0.000000`).

## Depth and occlusion

- Ribbon and particle materials use `depthTest: true` and `depthWrite: false`.
- The opaque/skinned character writes depth first, so rear segments are hidden by solid armor while foreground segments can cross selected areas.
- Aura meshes use additive transparency with bounded intensity. No depth test is disabled, no x-ray material is added, and no character material transparency is changed.
- Ribbons and particles have separate fixed render orders after opaque content. Additive blending avoids unstable alpha ordering between the energy strands themselves.

Diagnostic front, side and approved three-quarter views are in `artifacts/h3-1-6-e/diagnostic-views/`.

## Variants and budgets

| Variant | Primary ribbons | Filaments | Desktop particles | Mobile particles | Intent |
| --- | ---: | ---: | ---: | ---: | --- |
| Off | 0 | 0 | 0 | 0 | Exact H3.1.6-D baseline |
| Controlled | 2 | 4 desktop / 3 mobile | 72 | 34 | Premium, quiet, highest silhouette clarity |
| Cinematic | 3 | 7 desktop / 5 mobile | 128 | 62 | Richer depth and spectral articulation |

Both active variants use two added draw calls. Desktop Cinematic uses 1,540 ribbon/filament vertices and 128 point vertices. Mobile retains the same bounded curve resolution but lowers filament and particle density.

## Choreography

All values are deterministic functions of the existing normalized ascent progress `a`:

| Response | Exact zero through | Resolves by |
| --- | ---: | ---: |
| Primary ribbons | `a = 0.15` | `a = 0.72` |
| Secondary filaments | `a = 0.27` | `a = 0.77` |
| Particles | `a = 0.34` | `a = 0.82` |
| Atmospheric response | `a = 0.42` | `a = 0.85` |
| Overall reveal | `a = 0.15` | `a = 0.85` |

The new effect is exactly inactive when the ascent segment is not owned or when `a <= 0.15`. It remains settled from 0.85–1.00 and never gathers toward the hand.

## Ambient behavior

Scroll progress owns reveal and narrative strength. The existing ambient clock owns only bounded vertex drift, light-band phase and small particle drift. There is no new RAF, timer or accumulated geometry displacement.

Paused mode freezes the phase at the requested ambient time. Reduced motion renders a stable phase with no continuous aura, particle or reflection motion. Reverse seeking uses the same pure sampler and produced zero repeat/reverse error.

## Spectral diagnostics optimization

`createS01SpectralMaterialController().setState()` now performs only required numeric sampling, shader uniform updates and bounded roughness updates. It no longer allocates response/property arrays or calls `toFixed()`/`join()` on every rendered frame.

Detailed per-material strings moved to `serializeDiagnostics()` and are requested only when `s01SpectralDebug=1`. Existing diagnostic field names and the H3.1.6-D regression runner are preserved. Material appearance and timing are unchanged.

## Preview URLs

Common selected configuration includes cinematic ascent, Integrated composition and Full Iridescent material.

- Off EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01SpectralMaterial=iridescent&s01Aura=off`
- Controlled EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01SpectralMaterial=iridescent&s01Aura=controlled`
- Cinematic EN: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01SpectralMaterial=iridescent&s01Aura=cinematic`
- Cinematic VI: replace `/en` with `/vi` in the preceding URL.
- Diagnostics: append `&s01AuraDebug=1&s01SpectralDebug=1&s01AscentDebug=1`.

## Visual evidence

Local, ignored evidence root: `artifacts/h3-1-6-e/`.

- Variant comparison: `comparison-off-controlled-cinematic.png`
- Full-body and helmet/shoulder comparisons: `comparison-full-body.png`, `comparison-helmet-shoulder.png`
- Progress landmarks: `landmarks/`
- Depth views: `diagnostic-views/`
- Mobile, Vietnamese and reduced motion: `responsive/`
- Slow forward, reverse, airborne hold and native scroll recordings: `recordings/`
- Reference contact sheet: `reference-analysis/contact-sheet.png`
- Numeric diagnostics: `diagnostics/aura-diagnostics.json`
- Browser/performance data: `browser-evidence.json`

The recordings are genuine continuous captures from a hardware-backed Chrome/WebGL session; the comparison sheets are derived from stills at identical progress and ambient time.

## Performance sample

Environment: Chrome headless-new with hardware ANGLE renderer, NVIDIA GeForce RTX 3060 Laptop GPU, 1920×1080 CSS viewport, DPR 1, 180 RAF intervals per variant, ambient running at final ascent state.

| Variant | Mean RAF interval | p50 | p95 | Max | Frames >50 ms | Draw calls | Triangles | Points | Shader preparation |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Off | 24.24 ms | 24.20 ms | 36.30 ms | 42.50 ms | 0 | 13 | 192,371 | 0 | existing spectral compile only |
| Controlled | 17.76 ms | 18.20 ms | 24.20 ms | 30.40 ms | 0 | 15 | 193,283 | 72 | 155.60 ms shared scene preparation |
| Cinematic | 22.19 ms | 18.30 ms | 30.40 ms | 42.40 ms | 0 | 15 | 193,891 | 128 | 165.30 ms shared scene preparation |

RAF interval is not GPU render time. Run-to-run browser scheduling noise is visible—the Off variant sampled slower than both active variants—so these figures do not prove an aura speedup. They do show the expected fixed increase of two draw calls, bounded geometry, no >50 ms interval in this sample, and no measurable severe regression. The earlier H3.1.6-D Iridescent sample was mean 21.57 ms, p95 30.30 ms, max 36.40 ms, with zero intervals over 50 ms; the current Cinematic sample is close but not directly a GPU benchmark.

## Validation

- `npm run typecheck`: PASS.
- `npm run lint`: PASS.
- Rig diagnostics: PASS; existing source-track binding warnings retained and unchanged.
- H3.1.5-R1 camera diagnostics: PASS.
- H3.1.6-B ascent diagnostics: PASS.
- H3.1.6-B-R1 segment regression: PASS.
- H3.1.6-D material diagnostics: PASS.
- H3.1.6-E aura diagnostics: PASS.
- Browser/runtime/shader/hydration errors: none observed. Expected HMR logs and the Motion reduced-motion informational warning were present.
- Playwright: DEFERRED to P11.
- Production build: not run, per phase constraint.

## Known limitations and recommendation

- The source video contains broad spectral fields rather than a clearly countable set of literal ribbons; geometry count and curve construction are therefore an original art-direction choice, not a claim about MACACO internals.
- Additive transparent effects remain sensitive to display calibration. Intensity is deliberately bounded to preserve armor and typography.
- Headless hardware-backed RAF sampling is useful for regression but is not a universal framerate claim. Owner visual review in the normal visible browser remains the approval gate.

Recommendation for review: **Cinematic Field**. It adds the clearest depth and spectral identity while the measured silhouette, visor and EXPLORER readability remain intact. Controlled Field should remain available as the quieter fallback. This is a recommendation only; no variant is promoted to production without owner approval.

## Review gate

H3.1.6-E stops here. Do not proceed to H3.1.7 until the owner approves an aura direction.
