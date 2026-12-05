# H3.1.6-D — Spectral Material Transformation Review

Status: **implemented for isolated visual review; no material variant selected**

Checkpoint continued: `d4a6df70146e1bbf34971c91bef6558fae187e80`

Scope: development-only S01 ascent preview. Production `/en` and `/vi`, the approved camera, Candidate C, root-motion compensation, ascent trajectory, composition, scroll travel and earlier sections remain unchanged. Aura, surrounding energy, a rear-view cut and later H3 shots are not included.

## 1. Pullback and typography ownership regression

### Verified defect

`setAscentProgress()` previously forced the EXPLORER story and wide graphic layer to full visibility whenever the ascent segment was inactive. `resetAirborne()` also reset transforms on those layers. Both writes could override the pullback sampler during initialization, early pullback and reverse traversal.

### Correction

The DOM controller now keeps cached pullback progress, ascent progress and segment ownership, then derives a single composition state:

- Before ascent ownership, pullback progress alone controls opacity, visibility, transform, `aria-hidden` and `inert`.
- At the exact pullback endpoint the approved EXPLORER state remains visible.
- After the ascent segment is reached, the selected airborne composition owns the ascent treatment.
- Reversing across the boundary immediately restores pullback-authored state instead of forcing full visibility or a neutral transform.
- The airborne reset clears only airborne layers; it no longer overwrites pullback-authored story/graphic transforms.

Browser evidence covers Baseline, Editorial and Integrated at opening, initialization, awakening, early pullback, reveal start, reveal, exact endpoint, early ascent and reverse boundary. Earlier states remain hidden and inert; the endpoint remains visible. Numerical results are in `artifacts/h3-1-6-d/diagnostics/material-diagnostics.json` and `artifacts/h3-1-6-d/browser-evidence.json`.

## 2. MACACO reference analysis

Local recording reviewed: `docs/reference/Screen Recording 2026-11-27 232138.mp4`, approximately `00:03.300–00:09.533`.

Extracted review frames are stored locally under `artifacts/h3-1-6-d/reference-analysis/` and are intentionally ignored by Git.

### Direct visual observations

- At approximately `00:03.300`, the character reads as opaque yellow/gold metal with dark mechanical separation.
- Around `00:04.433–00:05.500`, broad armor regions acquire silver-white, violet, cyan, green and restrained warm reflections; the change is distributed across panels instead of appearing as one uniform diffuse recolor.
- Bright edge and facing-angle responses move across the helmet, shoulders, torso and limbs while black joint regions remain substantially darker.
- Local yellow channels remain readable against the changing armor response.
- From `00:05.500–00:09.533`, the airborne hold stays opaque and mechanically legible. Spectral color is strongest on reflective armor and edges rather than on every surface equally.

### Technical hypotheses, not facts established by the recording

- The appearance is consistent with view-dependent reflection or a thin-film-inspired response layered onto metallic PBR shading.
- Per-panel phase, response and roughness differences could explain the spatial variation.
- Lighting and an environment contribution likely help the silver highlights, but the recording cannot establish the proprietary shader, light positions, texture sources or environment technique.

No reference source code, textures or artwork were copied.

## 3. Actual GLB material audit

The provisional GLB contains eight material slots and twelve embedded WebP images. It uses `KHR_meshopt_compression`, `EXT_texture_webp` and `KHR_mesh_quantization`. The source contains base-color and metallic/roughness textures where listed below; it contains no normal or emissive texture assignments.

| Index | Material | S01 role | Base-color texture | Metallic/roughness texture | Treatment |
|---:|---|---|---:|---:|---|
| 0 | `MAT_Emissive_Limbs` | Emissive channel | — | — | Localized Acid Green identity; minimal spectral response |
| 1 | `AI_Black_A` | Graphite mechanics | 0 | 1 | Dark joint/mechanical hierarchy |
| 2 | `AI_Gold` | Accent/visor path | 2 | 3 | Existing Acid Green accent retained |
| 3 | `AI_Black_C` | Graphite mechanics | 4 | 5 | Darkest response group |
| 4 | `AI_White_C` | Primary armor | — | 6 | Strongest armor response |
| 5 | `AI_Black_B` | Graphite mechanics | 7 | 8 | Restrained reflected color |
| 6 | `AI_White_B` | Secondary armor | — | 9 | Lower spectral coverage than primary armor |
| 7 | `AI_White_A` | Primary armor | 10 | 11 | Strong spectral response with distinct phase |

The existing model/material naming does not prove that every polygon in `AI_Gold` is a visor. The implementation therefore preserves the established S01 role mapping instead of inventing a finer semantic remap. Original textures, UVs, skinning, metalness and material differentiation remain intact; the GLB is not modified.

## 4. Selected shading architecture

Installed Three.js: `0.187.0`.

Two approaches were evaluated:

- `MeshPhysicalMaterial` iridescence is available in the installed renderer, but converting every existing `MeshStandardMaterial` would require copying material state, maps, callbacks and ownership, while increasing the risk of recompilation and disposal regressions.
- A bounded `onBeforeCompile` extension retains the current Standard PBR pipeline and adds only a view/normal/specular-dependent spectral reflection lobe.

The implementation uses the second approach. It reads the post-normal-map shading normal and view direction, modulates a thin-film-inspired spectrum using Fresnel and existing specular energy, and adds bounded silver/spectral reflection energy after the normal PBR result. It does not use transparency, geometry discard, a screen-space rainbow wipe, a uniform `ShaderMaterial`, a new render target or a new post-processing pass.

Trade-off: this is an original artistic approximation, not physically complete wavelength simulation. It is cheaper and safer for the current multi-material skinned asset, while remaining dependent on the existing PBR lighting quality.

## 5. Material variants and hierarchy

All variants share identical camera, animation, composition, scroll timing and fixed ambient time for still comparisons.

### Baseline

The existing H3.1.6-C graphite appearance. No shader extension is installed and the spectral response remains numerically zero, including at ascent 100%.

### Controlled Spectral

- Conservative silver-metal response with Acid Green, Electric Violet and small cyan reflection regions.
- White armor slots receive the dominant response; `AI_White_C` is strongest.
- Graphite slots remain approximately one order of magnitude below primary armor response.
- Roughness reduction is bounded and always recomputed from captured base roughness.

### Full Iridescent

- Broader pearlescent silver, cyan and violet coverage with restrained rose and Acid Green regions.
- Stronger panel-to-panel phase separation than Controlled.
- Dark mechanical slots remain substantially below armor response.
- Visor/accent and emissive identity stay localized instead of cycling through unrelated hues.

The current visual recommendation is **Full Iridescent** for cinematic impact: it is clearly different from Baseline and Controlled, yet still reads as reflective mechanical armor in the rendered evidence. Controlled remains the safer premium-metal fallback. This is a recommendation only; no final variant has been selected.

## 6. Scroll choreography, ownership and restoration

Transformation is driven only by existing local ascent progress `a`:

- `0.00–0.15`: exact zero spectral contribution.
- `0.15–0.85`: deterministic smootherstep transformation with restrained per-slot delays.
- `0.85–1.00`: exact completed state.

The scroll sampler owns transformation amount. The existing ambient clock owns only a subtle bounded reflection phase at completed/partially transformed states; stopping ambient motion freezes that phase. Reduced motion renders a stable endpoint.

Property ownership is explicit:

1. S01 look establishes material color, metalness, roughness, environment and emissive bases.
2. Existing ambient/awakening logic owns environment and emissive variation.
3. The spectral controller owns only shader uniforms and a roughness value recomputed from its captured stable base.

No material value is multiplied from its prior frame. Reverse sampling is deterministic, the zero boundary restores graphite exactly, and disposal restores roughness plus the previous shader callbacks without disposing shared textures.

## 7. Runtime audit

Measured in Chrome headless at `1920 × 1080` on the available ANGLE/D3D11 hardware renderer (`NVIDIA GeForce RTX 3060 Laptop GPU`):

| Variant | Shader precompile | Mean RAF interval | p95 | Max | Frames over 50 ms |
|---|---:|---:|---:|---:|---:|
| Baseline | Not required | 21.36 ms | 30.20 ms | 30.40 ms | 0 |
| Controlled | `compileAsync`, 272.80 ms | 21.80 ms | 30.30 ms | 36.40 ms | 0 |
| Iridescent | `compileAsync`, 264.00 ms | 21.57 ms | 30.30 ms | 36.40 ms | 0 |

The compile numbers are development/headless first-preparation times, not visible scroll-frame stalls. RAF intervals are browser frame timing, not direct GPU timings. They do not guarantee equivalent performance on other devices. Baseline remains the lower-cost configuration because it installs no spectral shader; the current phase does not automatically change a user-selected preview variant.

The native-scroll recording traverses the measured ScrollTrigger range from `-1` to `10151` (10,152 px). It reaches ascent and spectral progress `1.0`, with the ambient phase continuing during the final hold and no browser exception/error.

## 8. Preview URLs

Clean English review URLs:

- Baseline: `http://localhost:3000/en?cinematicS01=diagnostic&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01Pose=dormant&s01Motion=ascent&s01PullbackPacing=deliberate&s01AscentVariant=cinematic&s01AirborneComposition=integrated&s01SpectralMaterial=baseline&s01MotionState=paused&s01Time=3.7`
- Controlled: replace `s01SpectralMaterial=baseline` with `s01SpectralMaterial=controlled`.
- Iridescent: replace it with `s01SpectralMaterial=iridescent`.
- Diagnostic: append `&s01SpectralDebug=1`.

Vietnamese uses the same query on `/vi`.

## 9. Evidence

All generated evidence is ignored by Git under `artifacts/h3-1-6-d/`:

- `comparison-baseline-controlled-iridescent.png`
- `comparison-helmet.png`
- `comparison-shoulder-chest.png`
- `comparison-full-body.png`
- `landmarks/` — 0%, 15%, 25%, 40%, 60%, 85% and 100% for every variant
- `diagnostic-views/` — front and side; the approved landmark view is three-quarter
- `responsive/` — mobile, Vietnamese and reduced-motion evidence
- `recordings/controlled-forward.mp4`
- `recordings/iridescent-forward.mp4`
- `recordings/iridescent-reverse.mp4`
- `recordings/iridescent-hold.mp4`
- `recordings/native-scroll-full-sequence.mp4` — continuous native wheel input with ambient motion
- `browser-evidence.json` — diagnostics, composition regression and runtime samples
- `diagnostics/material-diagnostics.json`

## 10. Validation and limitations

Passed:

- TypeScript type checking.
- ESLint.
- Existing rig diagnostics.
- Existing camera diagnostics.
- Existing ascent diagnostics.
- H3.1.6-B-R1 earlier-segment regression runner.
- New material inventory, zero-boundary, monotonicity, forward/reverse determinism, role hierarchy, composition ownership and browser-error assertions.

Playwright: **DEFERRED** until P11. Production build: not run by phase instruction.

Known limitations:

- The shader is a bounded visual approximation, not measured optical thin-film simulation.
- The source asset has no normal maps; fine normal response is therefore limited to geometry and the existing PBR inputs.
- Headless evidence cannot substitute for review across a representative set of integrated/discrete mobile GPUs.
- The selected working Integrated composition remains reversible, and the final material variant requires owner review.

**Review gate:** stop at H3.1.6-D. Do not proceed to aura, rear-view choreography or H3.1.6-E until approved.
