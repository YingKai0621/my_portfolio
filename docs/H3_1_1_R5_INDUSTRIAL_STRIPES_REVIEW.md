# H3.1.1-R5 — Industrial Stripe Art Direction Review

Status: **isolated S01 visual review gate**

Scope: static industrial stripe exploration for the development-only S01 opening preview. No final variant is selected in this document.

## 1. Starting repository state

- Branch: `main`.
- Local HEAD at start: `9ef94fbc5b23fd36807685be07c4b8888b9e714a`.
- `origin/main` at start: `9ef94fbc5b23fd36807685be07c4b8888b9e714a`.
- Working tree at start: clean; no pre-existing local stripe implementation or unrelated local work was present.

## 2. Locked visual decisions

R5 preserves the approved S01 composition and does not modify:

- camera position `1.9290, 2.6608, 2.0673`;
- camera target `-0.2410, 2.8808, -0.6627`;
- FOV `31°`;
- authored idle sample at `0.48 s`;
- zero character-root rotation and all skeletal transforms;
- Spectral Metallic robot material and lighting;
- Dense Digital Atmosphere (`s01Background=dense`);
- robot scale, placement, foreground identity, navigation and later cinematic shots.

Whenever an R5 stripe profile is active, the isolated preview explicitly uses the approved `dense` atmosphere. Stripe query parameters remain inert without `cinematicS01`.

## 3. Reference frames inspected

The actual local recording `docs/reference/Screen Recording 2026-11-27 232138.mp4` was decoded and inspected from `00:00.000` through `00:01.500`. Representative frames were sampled at approximately frames `0`, `6`, `12`, `24`, `36` and `45` into:

`artifacts/h3-1-1-r5/reference/macaco-opening-0000-0150-contact.png`

Verified observable principles:

- the opening stripe band crosses the full viewport behind the helmet and shoulder mass;
- its visible band occupies roughly 14–16% of the recorded viewport height and sits in the upper-middle composition;
- individual marks rise at approximately 50–55° relative to the horizontal axis;
- bright stripes are broad, solid and highly saturated, with clear black gaps;
- the robot fully occludes the graphic instead of receiving a stripe overlay;
- the dithered atmosphere remains visible above and below the band;
- foreground studio identity sits separately from the stripe and remains readable.

R5 independently applies those compositional principles using the portfolio's Acid Green and Deep Black. It intentionally increases the band height to the owner-requested 25–30% range for stronger portfolio visual weight. No MACACO shader, artwork, logo, source code or media is included in the implementation.

## 4. Rendering and layer-ordering strategy

R5 adds one dedicated full-screen Three.js shader plane in the existing renderer and scene:

1. Dense atmosphere plane: `renderOrder: -120`.
2. Industrial stripe plane: `renderOrder: -110`.
3. Robot geometry: default character ordering after the two background planes.
4. Existing DOM identity and navigation above the canvas.

The stripe material is an opaque material that discards every fragment outside the horizontal band. This is deliberate: it keeps the plane in Three's opaque render pass before the robot, while preserving the atmosphere above and below it. A transparent material would be sorted into the post-character transparent pass and could incorrectly paint stripes over the robot.

Within the band, acid and black fragments are fully opaque. The robot therefore provides real geometry occlusion, and the stripe cannot leak across helmet, neck or shoulder surfaces. The shader uses Three's `#include <colorspace_fragment>` after `gl_FragColor`, preserving the corrected linear-to-output conversion without changing exposure or tone mapping.

No second renderer, canvas, texture, DOM stripe collection or dependency was added.

## 5. Geometry and color

Shared settings:

- vertical center: `54%` from the WebGL bottom edge, visually near the viewport middle;
- direction: approximately `50°` rising left-to-right;
- Acid Green: `#B6FF00`;
- Deep Black gaps: `#080A08`;
- crisp derivative-antialiased edges;
- full viewport width with fragment clipping inside the canvas;
- mobile height reduced to 84% of the desktop profile to preserve composition.

### Variant A — Precision Industrial

- band height: `25%` of desktop cinematic viewport;
- stripe period: `10.8%` of viewport height;
- acid coverage within each period: `58%`;
- visual result: more frequent, consistent marks with a controlled graphic rhythm.

Preview:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision`

### Variant B — Bold Industrial

- band height: `29.5%` of desktop cinematic viewport;
- stripe period: `14.2%` of viewport height;
- acid coverage within each period: `62%`;
- visual result: fewer, wider marks with stronger visual weight.

Preview:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=bold`

### Stripe-disabled baseline

`http://localhost:3000/en?cinematicS01=1&s01Background=dense`

### Background and stripe diagnostic

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=bold&s01BackgroundOnly=1`

## 6. Future timeline controls

R5 is static and does not modify scroll progress. The stripe module already owns isolated uniforms for visibility, screen-door opacity, horizontal offset, horizontal reveal and vertical mask progress. A later approved timeline can drive these through the returned controller without rebuilding the shader or changing camera/character code.

All controls remain at their completed static state in R5. There is no loop, flicker, auto-motion or timeline binding.

## 7. Browser-rendered evidence

Evidence is local and ignored under `artifacts/h3-1-1-r5/`:

- dense baseline: `baseline-dense-no-stripes-1920x1080.png`;
- Variant A: `variant-a-precision-1920x1080.png`;
- Variant B: `variant-b-bold-1920x1080.png`;
- background/stripe diagnostic: `background-stripe-diagnostic-1920x1080.png`;
- mobile Variant A at `390 × 844`: `mobile-precision-390x844.png`;
- four-panel comparison: `stripe-comparison-sheet-1920x1080.png`;
- invalid production-query sanity: `production-invalid-query-sanity-1920x1080.png`;
- decoded reference contact sheet: `reference/macaco-opening-0000-0150-contact.png`.

Manual inspection confirmed:

- robot geometry cleanly occludes both variants;
- stripes remain in front of the dense atmosphere;
- acid-green color remains solid and recognizable at normal viewing distance;
- atmosphere remains visible above and below the band;
- identity typography remains separate and readable;
- the mobile capture has no horizontal overflow or stripe clipping outside the canvas;
- `/en?s01Stripe=bold&s01BackgroundOnly=1` retains the normal production Hero and does not activate preview classes or hide the robot.

## 8. Files changed

- `src/lib/glacier/cinematic-s01-stripes.ts`
- `src/lib/glacier/cinematic-scene.ts`
- `src/components/sections/glacial-cinematic-stage.tsx`
- `docs/H3_1_1_R5_INDUSTRIAL_STRIPES_REVIEW.md`

No production CSS, robot material, atmosphere shader, timeline, translations or content files were changed.

## 9. Performance and lifecycle

- One geometry, one shader material and one additional draw call are created only for an active development S01 stripe preview.
- The layer reuses the existing renderer and has no texture allocation or animation loop.
- Resize updates only the resolution uniform.
- Existing scene visibility scheduling and reduced-motion behavior are preserved; the stripe is static in all modes.
- Disposal removes the mesh and releases both geometry and material.
- The `off` profile creates no stripe resources.

## 10. Technical validation

- TypeScript: passed with `npm.cmd run typecheck`.
- ESLint: passed with `npm.cmd run lint`.
- Desktop browser captures: passed; canvas ready and locked S01 camera/target/FOV/root values preserved.
- Mobile browser capture: passed at `390 × 844`, with `scrollWidth = 390`.
- Production-route isolation: passed for invalid stripe/background-only query parameters.
- Runtime: no React exception, shader compilation error or WebGL warning captured. The existing unrelated `/favicon.ico` 404 remains in clean-browser logs.
- Playwright: **DEFERRED** to P11; not installed or executed.
- Production build: not run; prohibited and unnecessary for this isolated review pass.

## 11. Known limitations

- Evidence covers one desktop GPU through ANGLE D3D11 and a simulated mobile viewport, not a physical mobile device.
- Static captures validate art direction and layer order but do not approve future stripe animation.
- The provisional character remains subject to the provenance constraints in `docs/P7_ASSET_PROVENANCE.md`.
- Neither A nor B is selected as the final stripe treatment by this review.

## Review gate

Choose **Variant A — Precision Industrial**, **Variant B — Bold Industrial**, or request one focused stripe geometry adjustment. Do not proceed to typography, HUD, pose refinement, animation or later H3 shots until the owner approves the stripe direction.
