# H3.1.1-R7 — HUD & Supporting Graphics Review

Status: **isolated S01 static visual review gate — no HUD variant selected**

Scope: development-only screen-space supporting graphics for the approved S01 opening composition. The production `/en` and `/vi` routes, cinematic timeline, robot, camera, authored pose, materials, Dense Digital Atmosphere, Precision Industrial stripe geometry, Industrial Precision wordmark and every later shot remain unchanged.

## 1. Starting point and locked R6 baseline

- Branch at start: `main`.
- Starting commit: `994c9d40937ae2f97b752de6368be1d87fb8789b`.
- Working tree at start: clean and synchronized with `origin/main`.
- Approved identity direction: **R6 Variant A — Industrial Precision**.
- Locked camera: position `1.9290, 2.6608, 2.0673`, target `-0.2410, 2.8808, -0.6627`, FOV `31°`.
- Locked character state: authored idle sample at `0.48 s`, zero root rotation and unchanged skeleton transforms.
- Locked visual layers: Spectral Metallic robot, Dense Digital Atmosphere, Precision Industrial stripes and lower-center identity composition.

Approved baseline:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision`

## 2. Direct reference inspection

The local recording `docs/reference/Screen Recording 2026-11-27 232138.mp4` was decoded directly from `00:00.000` through `00:05.000`. A deterministic two-frame-per-second contact sheet is stored locally at:

`artifacts/h3-1-1-r7/reference/macaco-0000-0500-contact.png`

Observable principles used for the independent implementation:

- The opening holds only a restrained initialization cluster, selected registration markers and edge fragments while the stripe and identity remain dominant.
- The fuller initialization composition distributes small technical groups around the helmet and shoulder silhouette rather than placing one central dashboard over the character.
- Upper corners carry the highest-information groups; middle and lower groups are smaller and preserve a large central negative-space field.
- Fine rules, compact monospace labels, waveforms and partial brackets establish hierarchy without opaque cards.
- Bright status values are sparse. Secondary labels are substantially quieter, and violet appears only as a secondary registration accent.
- The reference progressively changes which graphics coexist; it does not display every observed element at full strength in one frame.

No MACACO SVG, graphic asset, source code, shader, logo or recording is included in the implementation or Git history.

## 3. Composition strategy and hierarchy

`S01Hud` is one reusable, static React component made from lightweight HTML and inline SVG. It provides seven independently addressable groups through `data-hud-group` attributes:

1. System Initialization — upper left.
2. Signal Status and original static waveform — upper right.
3. Unit Identifier — beside the upper body, outside the visor.
4. System Status — middle left.
5. Core Indicator — middle right.
6. System Activity — lower left.
7. Diagnostics — lower right.

A single full-viewport SVG owns the crosshairs, diamonds, corner brackets, registration marks and peripheral pixel fragments. This keeps the DOM small and deterministic. It also avoids an additional renderer, texture, chart library or animation loop.

The intended hierarchy remains robot → stripe and identity in Standby → supporting HUD → atmosphere. In Initialization, stripe and opening identity are omitted by preview-only state controls, while the robot remains primary and the expanded HUD remains peripheral.

All labels are explicitly fictional cinematic vocabulary. They use qualitative states such as `ONLINE`, `READY`, `ACTIVE`, `STANDBY`, `LIVE` and `NOMINAL`; no fabricated hardware measurements, network metrics or arbitrary percentages are presented.

## 4. Static states

### State 1 — Standby

- Preserves the approved stripe, personal wordmark, subtitle and scroll instruction.
- Displays a compact two-row System Initialization group.
- Uses selected markers, small Signal Status labeling and peripheral fragments.
- Hides system status, unit detail, core indicator, activity and diagnostics.

### State 2 — Initialization

- Preserves the exact robot pose, camera, material, lighting and atmosphere.
- Adds the expanded initialization rows, signal waveform, unit identifier, system status, core indicator, activity and diagnostics.
- Omits the stripe at scene creation and hides the opening identity/scroll label only while the isolated preview state is active.
- Does not modify the stripe shader, wordmark component or production timeline.

There is no transition or animation between the states in R7. Later timeline work can control each group without reconstructing the component.

## 5. HUD variants

### Variant A — Precision HUD

- Lower field opacity and quieter group contrast.
- Fewer registration marks and no secondary edge fragments.
- In Standby, Signal Status collapses to its heading/status pair.
- Most generous negative space of the two proposals.

### Variant B — Rich Cinematic HUD

- Retains the same group positions and information hierarchy.
- Adds the static waveform in Standby, secondary registration geometry and additional edge fragments.
- Adds a single restrained violet activity accent and violet registration strokes.
- Denser framing without adding cards, glow, blur or extra data.

No variant is selected on behalf of the owner.

## 6. Preview URLs

HUD-disabled baseline:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision`

Standby Variant A:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=precision&s01HudState=standby`

Standby Variant B:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=standby`

Initialization Variant A:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=precision&s01HudState=initialization`

Initialization Variant B:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization`

HUD-only diagnostic:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Hud=rich&s01HudState=initialization&s01HudOnly=1`

The `s01Hud`, `s01HudState` and `s01HudOnly` parameters are inert unless `cinematicS01` activates the development-only preview.

## 7. Responsive behavior

- Desktop was rendered at `1920 × 1080` and `1440 × 900`.
- Standby mobile was rendered at `390 × 844`; Initialization mobile was rendered at `320 × 844`.
- Mobile retains the initialization group, selected markers and a compact signal/core treatment; unit detail, system status, activity and excess peripheral geometry are removed.
- At 320 CSS pixels, Signal Status and Diagnostics are omitted so the remaining groups do not collide with the character.
- Standby preserves the approved personal identity and scroll instruction.
- Initialization keeps the preview-specific identity omission required for the state study.
- Browser diagnostics reported `scrollWidth` equal to the viewport width at both mobile sizes.

## 8. Accessibility and interaction safety

- The complete HUD root is `aria-hidden="true"` because it is fictional, decorative supporting art.
- The layer contains no links, buttons, form controls, `tabindex` values or live regions.
- Every SVG is contained by that hidden root and has no accessible naming duplication.
- `pointer-events: none` on the HUD prevents it from intercepting navigation, locale controls or future cinematic controls.
- Actual name, professional role, navigation and portfolio content remain in the existing semantic DOM.
- The static layer creates no motion requirement; reduced-motion behavior remains unchanged.

## 9. Browser-rendered evidence

All evidence is local and ignored under `artifacts/h3-1-1-r7/`:

- `baseline-no-hud-1920x1080.png`
- `standby-a-precision-1920x1080.png`
- `standby-b-rich-1920x1080.png`
- `initialization-a-precision-1920x1080.png`
- `initialization-b-rich-1920x1080.png`
- `hud-only-diagnostic-1920x1080.png`
- `mobile-standby-rich-390x844.png`
- `mobile-initialization-rich-320x844.png`
- `initialization-b-rich-1440x900.png`
- `standby-comparison-sheet.png`
- `initialization-comparison-sheet.png`
- `production-invalid-query-sanity-1920x1080.png`

Rendered desktop diagnostics preserved the locked S01 camera, target, FOV and zero root rotation. Visual inspection confirmed that the primary groups avoid the visor, the lower groups avoid the approved Standby identity, and Initialization contains no stripe or opening identity.

## 10. Production isolation and browser issue check

- `/en?s01Hud=rich&s01HudState=initialization&s01HudOnly=1` retained the normal production stage and received no R7 preview classes.
- A clean extension-disabled Chrome profile on Initialization Variant B reported an empty Next.js issue portal, no injected shortcut attribute, no hydration exception and no runtime warning.
- The only logged browser error was the pre-existing unrelated `/favicon.ico` `404`; R7 does not hide or suppress it.

## 11. Files changed

- `src/components/sections/s01-hud.tsx`
- `src/components/sections/glacial-cinematic-stage.tsx`
- `src/app/globals.css`
- `docs/H3_1_1_R7_HUD_SUPPORTING_GRAPHICS_REVIEW.md`

Generated review images, the decoded reference contact sheet, local GLB files and reference recordings remain ignored and are not part of the commit.

## 12. Performance and deterministic output

- One HTML/SVG overlay is created only in development builds; production rendering does not mount the component.
- The implementation adds no dependency, WebGL context, image texture, network request, timer, transition, animation frame or continuous React update.
- Fixed arrays define the bar geometry. No `Math.random()`, clock read, locale-sensitive output or generated runtime measurement is used.
- The SVGs require no shared IDs, masks, filters or URL references, eliminating identifier collisions.
- Initialization disables the preview stripe before scene creation, so it does not allocate a hidden stripe mesh.

## 13. Validation

- TypeScript: passed with `npm.cmd run typecheck`.
- ESLint: passed with `npm.cmd run lint`.
- Desktop browser review: passed at `1920 × 1080` and `1440 × 900`.
- Mobile browser review: passed at `390 × 844` and `320 × 844`; no horizontal overflow.
- Production query isolation: passed.
- Clean-profile Next.js issue check: no application issue; only the unrelated favicon request remains.
- Playwright: **DEFERRED** to P11; not installed or executed.
- Production build: not run; prohibited and unnecessary for this isolated review.

## 14. Known limitations and deferred work

- Evidence covers the local NVIDIA/ANGLE desktop renderer and simulated mobile viewports, not physical mobile hardware.
- R7 is static. State transition, waveform reveal, group entry/exit and cinematic timeline ownership remain deliberately unimplemented.
- Technical labels are intentionally English decorative vocabulary. Actual portfolio content remains localized in English and Vietnamese.
- **Deferred R6 landing issue:** the current outline wordmark treatment is clipped through the same solid/cut mask architecture as the opening wordmark. At future landing scale, outline segments around diagonal cut geometry may require an outline-specific mask or geometry expansion. R7 does not modify the approved wordmark; this must be reviewed in the dedicated post-landing outline-identity task.

## Review gate

Review Standby and Initialization for **Variant A — Precision HUD** and **Variant B — Rich Cinematic HUD**. Select one direction, request one focused correction, or reject both. Do not proceed to head-pose refinement, animation, first-scroll choreography or later H3 shots until the owner approves the HUD direction.
