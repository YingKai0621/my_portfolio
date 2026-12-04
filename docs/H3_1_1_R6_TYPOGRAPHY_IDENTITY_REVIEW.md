# H3.1.1-R6 — Typography & Personal Identity Review

Status: **isolated S01 visual review gate — no identity variant selected**

Scope: development-only typography and personal-identity exploration for the approved S01 opening composition. The production `/en` and `/vi` routes, cinematic timeline, robot, camera, pose, materials, Dense Digital Atmosphere, Precision Industrial stripe geometry and every later shot remain unchanged.

## 1. Starting point and locked composition

- Branch at start: `main`.
- Starting commit: `0e246663ac28f22e5cac8149de086de9c17d1306`.
- Working tree at start: clean.
- Approved R5 baseline: **Variant A — Precision Industrial**.
- Locked camera: position `1.9290, 2.6608, 2.0673`, target `-0.2410, 2.8808, -0.6627`, FOV `31°`.
- Locked character state: authored idle sample `0.48 s`, zero root rotation, unchanged skeleton transforms, scale and placement.
- Locked visual layers: Spectral Metallic robot, Dense Digital Atmosphere and Precision Industrial stripe band.

Baseline preview:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision`

## 2. Direct reference inspection

The actual local recording `docs/reference/Screen Recording 2026-11-27 232138.mp4` was decoded directly. R6 inspected frames at `00:00.000`, `00:00.400`, `00:01.500`, `00:18.000`, `00:19.000`, `00:20.000` and `00:21.000`.

Opening observations, `00:00.000–00:01.500`:

- The robot remains the dominant subject; identity occupies a compact lower-center foreground region rather than a conventional left text column.
- The reference wordmark is broad, heavy, forward-inclined and densely spaced, with deliberate angular joins and cuts.
- The subtitle is materially quieter and more practical than the brand lettering.
- The scroll instruction is a small high-contrast rectangular system label.
- Stripe, robot and foreground typography are separate depth layers; the lettering does not imitate the stripe geometry.

Post-landing observations, `00:18.000–00:21.000`:

- The same identity geometry returns at much larger scale as a fine outline behind and around the character.
- Solid and outline forms preserve recognizable proportions, slant and rhythm.
- Large lettering is composed with the robot silhouette and negative space, rather than placed as an unrelated heading.
- Supporting copy retains a separate utilitarian type hierarchy.

Saved local reference evidence:

- `artifacts/h3-1-1-r6/reference/opening-0000.png`
- `artifacts/h3-1-1-r6/reference/opening-0040.png`
- `artifacts/h3-1-1-r6/reference/opening-0150.png`
- `artifacts/h3-1-1-r6/reference/outline-1800.png`
- `artifacts/h3-1-1-r6/reference/outline-1900.png`
- `artifacts/h3-1-1-r6/reference/outline-2000.png`
- `artifacts/h3-1-1-r6/reference/outline-2100.png`
- `artifacts/h3-1-1-r6/reference/macaco-identity-contact-sheet.png`

No MACACO font, logo, vector, shader, source code or media was copied into the implementation or Git history.

## 3. Typeface and license review

The existing project already loads Be Vietnam Pro, Space Grotesk and JetBrains Mono through `next/font/google`, with the Vietnamese subset enabled. No new typeface, font file, dependency or runtime network request was added.

- Be Vietnam Pro: SIL Open Font License 1.1; official license record: `https://github.com/google/fonts/blob/main/ofl/bevietnampro/OFL.txt`.
- Space Grotesk: SIL Open Font License 1.1; official license record: `https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt`.
- JetBrains Mono: SIL Open Font License 1.1; official license record: `https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt`.

JetBrains Mono remains the supporting technical face for the label, career line and scroll instruction. The primary identity does not depend on a typeface: it is an original code-native SVG wordmark.

## 4. Original wordmark implementation

`S01Wordmark` constructs the required `L`, `U`, `O`, `N`, `G`, `K`, `H`, `D` and `Y` glyphs from original SVG path geometry. The design uses angular counters, mechanical joins, controlled inclination and deterministic diagonal cuts. It does not skew an ordinary text node.

The same path set renders both treatments:

- solid Specular White `#F2F5EF` for the opening;
- Acid Green `#B6FF00` outline for the future post-landing identity architecture.

Vietnamese `Ư` and `Ơ` use the same base geometry with deliberately drawn horn forms. The visible SVG is decorative to assistive technology; the localized full name remains once in ordinary semantic DOM text. The existing production `<h1>` is not duplicated in the accessibility tree during the isolated preview.

The SVG owns an intrinsic `viewBox`, so its aspect ratio and occupied space are known before paint. No font download or JavaScript text measurement can shift the identity after load.

## 5. Identity variants

### Variant A — Industrial Precision

- Wide, heavy custom glyphs with a restrained `-3.5°` forward inclination.
- Sparse diagonal incisions applied on a controlled three-glyph rhythm.
- Maximum desktop lockup width `50rem`, approximately one-fifth less visual coverage than the old heading in the 1920 capture.
- Highest legibility and the most mature/professional balance of the two proposals.

Preview:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision`

### Variant B — Mechanical Signature

- Stronger `-8°` inclination and a wider `54rem` presentation boundary.
- More frequent and deeper cuts create a more personal mechanical cadence.
- Greater cinematic energy than A while preserving the same original base alphabet and readable name.
- Robot, background, stripe, subtitle and supporting controls are identical to A.

Preview:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=signature`

No variant is selected on behalf of the owner.

## 6. Supporting identity system

- `PORTFOLIO` now uses small Acid Green technical lettering with deliberate tracking; the previous cyan accent is removed only inside the R6 review mode.
- The professional subtitle uses JetBrains Mono at a readable responsive size, with natural wrapping on narrow screens.
- `SCROLL TO EXPLORE` / `CUỘN ĐỂ KHÁM PHÁ` becomes a static Acid Green rectangular instruction label with deep-black text. The old cyan arrow is absent in R6 mode.
- No pulsing, flicker, loop, hover animation, scroll hijack, HUD or additional graphic layer is introduced.

## 7. Solid and outline architecture

The diagnostic renders the selected wordmark twice from the same path component and mask. Only `fill`/`stroke` treatment and color change; the geometry does not.

Variant A diagnostic:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=precision&s01Wordmark=diagnostic`

Variant B diagnostic:

`http://localhost:3000/en?cinematicS01=1&s01Background=dense&s01Stripe=precision&s01Identity=signature&s01Wordmark=diagnostic`

The diagnostic is isolated to the development-only S01 preview. It does not alter the landing scene or production timeline.

## 8. Responsive, localization and accessibility

- Verified browser renders at `1920 × 1080`, `1440 × 900`, `390 × 844` and `320 × 844`.
- English and Vietnamese names remain fully readable; Vietnamese `Ư/Ơ` are visible in the custom geometry and preserved exactly in semantic text.
- At 390 and 320 CSS pixels the subtitle wraps naturally, the wordmark remains one contained line, the scroll label remains readable and `scrollWidth` equals the viewport width.
- The wordmark SVGs are `aria-hidden` and unfocusable. One visually hidden localized text node supplies the semantic identity; no duplicate accessible heading is added.
- Responsive sizing uses intrinsic SVG proportions plus font-relative/viewport-relative clamps. Text blocks have unitless line heights and no fixed height that could clip enlarged text.

## 9. Browser-rendered evidence

All visual evidence is local and ignored under `artifacts/h3-1-1-r6/`:

- approved R5 baseline: `approved-r5-baseline-1920x1080.png`;
- Variant A desktop: `variant-a-industrial-precision-1920x1080.png`;
- Variant A at 1440: `variant-a-industrial-precision-1440x900.png`;
- Variant B desktop: `variant-b-mechanical-signature-1920x1080.png`;
- solid/outline diagnostic: `solid-outline-diagnostic-1920x1080.png`;
- mobile Variant A: `mobile-variant-a-390x844.png`;
- mobile Variant B: `mobile-variant-b-390x844.png`;
- Vietnamese desktop: `vietnamese-variant-a-1920x1080.png`;
- Vietnamese 320 CSS px reflow: `vietnamese-variant-a-320x844.png`;
- four-panel comparison: `identity-comparison-sheet-1920x1080.png`;
- invalid production-query sanity capture: `production-invalid-query-sanity-1920x1080.png`.

Desktop captures preserved the locked camera, target, FOV and zero root rotation. Mobile captures retained the existing approved mobile camera fallback and reported no horizontal overflow.

## 10. Production isolation and development issue check

- R6 query values are parsed only when `cinematicS01` activates the development preview.
- `/en?s01Identity=precision&s01Wordmark=diagnostic` retained the normal production stage and did not receive any R6 preview class.
- A clean extension-disabled Chrome profile reported an empty Next.js issue portal, no hydration exception, no runtime warning and no injected `cz-shortcut-listen` attribute.
- The only logged browser error was the pre-existing unrelated `/favicon.ico` `404`; R6 does not conceal or suppress it.

## 11. Files changed

- `src/components/sections/s01-wordmark.tsx`
- `src/components/sections/glacial-cinematic-stage.tsx`
- `src/app/globals.css`
- `docs/H3_1_1_R6_TYPOGRAPHY_IDENTITY_REVIEW.md`

Generated review evidence remains ignored and is not part of the application bundle or commit.

## 12. Validation

- TypeScript: passed with `npm.cmd run typecheck`.
- ESLint: passed with `npm.cmd run lint`.
- Desktop browser review: passed for baseline, A, B, outline diagnostic, 1440 layout and Vietnamese rendering.
- Mobile browser review: passed at 390 and 320 CSS pixels; no horizontal overflow.
- Production isolation sanity: passed.
- Clean-profile Next.js issue check: no application issue found; only the unrelated favicon request remains.
- Playwright: **DEFERRED** to P11; not installed or executed.
- Production build: not run; prohibited and unnecessary for this isolated review.

## 13. Known limitations

- Evidence covers the local NVIDIA/ANGLE desktop renderer and simulated mobile viewports, not physical mobile hardware.
- The original SVG alphabet intentionally contains only glyphs needed by the verified personal name. It is a reusable personal identity component, not a general display font.
- Fine outline antialiasing can vary slightly across browsers and display scale factors; the geometry and viewBox remain deterministic.
- Final selection between A and B remains an owner decision. No later cinematic scene uses the outline form yet.

## Review gate

Review **Variant A — Industrial Precision** and **Variant B — Mechanical Signature**. Select one, request one focused correction, or reject both. Do not proceed to R7, HUD, animation or later H3 shots until the owner approves the identity direction.
