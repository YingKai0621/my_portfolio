# P10.2-R1 — Final Visual Corrections Review

Date: 2026-12-18

Status: **OWNER APPROVED (2026-12-18) / VISUAL DESIGN FROZEN**

Scope: the owner's final P10.2 corrections only. No P4, P5, P7 or P8 visual system was redesigned.

## Outcome

- The homepage mounts no top header, Floating Dock, Hero locale switcher or replacement navigation control.
- Native scrolling, the accessible skip link, direct section anchors and both Hero CTAs remain available. `/en` and `/vi` routing and translations remain intact.
- The incorrect CRT-style scan pass is removed. The owner-approved wide lime/black hazard band is restored behind the robot with real Three scene occlusion and a matching no-WebGL CSS fallback.
- Experience & Achievements now presents all six verified achievements and both verified certification specializations in compact bilingual editorial rows.
- The reported red development issue was investigated rather than hidden. The supplied screenshot identifies a browser-extension attribute mutation; no matching application regression is present in source, server HTML or a clean extension-disabled browser profile.

## Reference assets inspected

- `artifacts/h3-1-1-r5/reference/macaco-opening-0000-0150-contact.png`
- `artifacts/h3-1-1-r5/variant-a-precision-1920x1080.png`
- `artifacts/h3-1-1-r5/variant-b-bold-1920x1080.png`
- `artifacts/simplified-hero/desktop-en-1920x1080.png`
- `artifacts/p10-2-ui-refinement/final/hero-after-1440x900.png`
- Historical implementation: `src/lib/glacier/cinematic-s01-stripes.ts`

These assets were opened and visually inspected at native resolution before implementation. Filenames and numerical diagnostics alone were not used as substitutes for visual review.

## Exact reference frames and timestamps

- MACACO opening contact sheet: consecutive frames from **00:00.000 through 00:01.500**.
- Approved local Hero direction: H3.1.1-R5 Variant B (`variant-b-bold-1920x1080.png`), a static approved composition rather than a timestamped recording.
- Current-before baseline: P10.2 `hero-after-1440x900.png`.

## Direct visual observations

- The reference opening uses one strong full-width industrial band through the middle of the composition, with broad bright diagonals, deep black gaps and atmosphere continuing above and below.
- The subject occupies the center foreground and cleanly interrupts the band. The stripe never paints across the character surface.
- The H3.1.1-R5 Bold variant is the closest local approved match for band height, contrast and diagonal rhythm.
- The P10.2 baseline had no recognizable hazard band. Its faint horizontal light field and CRT scan overlay did not match the owner clarification.

## Observed differences vs current implementation

Before R1, the Hero presented a subtle scan texture, a visible EN/VI control and a post-Hero Floating Dock. The historical hazard composition was absent. The experience list also contained only three achievements.

After R1, the Bold H3.1.1-R5 stripe plane sits behind the robot at the original scene render order, the robot provides real depth occlusion, the first viewport has no visible navigation/locale control, and the editorial list contains six achievements plus two certifications. Camera, pose, character materials, lighting, typography and CTAs are unchanged.

## Before/after comparison against the reference

Ignored review evidence:

- Three-way baseline / approved R5 / R1 comparison: `artifacts/p10-2-r1/hero-before-reference-after.png`
- Hazard close-up before/after: `artifacts/p10-2-r1/hazard-band-before-after-closeup.png`
- Restored composition recording: `artifacts/p10-2-r1/hazard-stripe-composition.mp4` (4.5 seconds, 30 fps encoding)
- Desktop EN Hero: `artifacts/p10-2-r1/hero-en-1440x900.png`
- Desktop VI Hero: `artifacts/p10-2-r1/hero-vi-1440x900.png`
- Mobile EN/VI Hero: `artifacts/p10-2-r1/hero-en-390x844.png`, `artifacts/p10-2-r1/hero-vi-390x844.png`
- Full achievement evidence: `artifacts/p10-2-r1/achievements-en-full.png`, `artifacts/p10-2-r1/achievements-en-mobile-full.png`, `artifacts/p10-2-r1/achievements-vi-mobile-full.png`

## Remaining visual differences

- The production Hero intentionally keeps the owner's simplified close-up camera, current identity typography and current HUD rather than restoring the complete historical H3.1.1-R5 preview layout.
- The local reference's stripe softness varies with its older atmosphere/light setup. R1 preserves the current approved lighting, so only the band geometry, contrast, depth ordering and placement were restored.
- The provisional character remains development-only until public distribution rights are confirmed. The CSS fallback preserves the band and readable Hero if the scene cannot load.

## Intentional deviations and reasons

- The reference site's logo, navigation and proprietary branding are not reproduced.
- The production band is static. This retains the historical industrial composition without introducing flicker, moiré or unnecessary motion.
- The CSS fallback becomes transparent after the WebGL scene reports ready, preventing two stripe layers from overlapping. It remains available during loading or renderer failure.

## Implementation

### Homepage navigation

- Removed the `GlobalDock` mount from `src/app/[locale]/page.tsx`.
- Removed the Hero `LocaleSwitcher` mount and suspense fallback from `GlacialHero`.
- Kept `GlobalDock`, `FloatingDock` and locale-switcher source files unchanged for recovery.
- Kept both Hero CTA links, the layout-level skip link and every localized route.

### Hazard band

- `hero-scene.ts` now creates and disposes `createS01IndustrialStripes(scene, "bold")` beside the existing atmosphere lifecycle.
- The existing shader plane renders after the atmosphere and before the character. It resizes with the renderer and adds no animation loop or dependency.
- `.simplified-hero-stripe` is the matching CSS fallback. It is removed visually only when `data-scene-ready="true"` confirms that the depth-aware band is active.
- The P10.2 `.simplified-hero-scanlines` layer and animation were removed.

### Achievements and certifications

Verified achievement rows:

1. Top 3 Track Finalist — SEAL Hackathon, FPT University, 2025.
2. Finalist — Student Scientific Research Competition, FPT University, 2026.
3. Top 10 Finalist among 54 teams — NASA Space Apps Challenge HCMC, October 2026.
4. Top 100 Outstanding Students — two consecutive semesters, 2025–2026.
5. Academic Excellence Award — Excellent Student recognition for four consecutive semesters.
6. Research Co-author — accepted at ICIIT 2027.

Verified certification rows:

- User Experience Research and Design Specialization — University of Michigan, October 2026.
- Object Oriented Programming in Java Specialization — Duke University & UC San Diego, March 2026.

The SEAL qualification sentence was removed. Research remains concise and does not repeat the detailed P5 explanation.

## Development issue investigation

### Confirmed evidence

- The owner's supplied Next.js diff showed `cz-shortcut-listen="true"` injected on the document root/body.
- Repository search found no `cz-shortcut-listen` source.
- The server-rendered `/en` HTML contains no such attribute.
- A new extension-disabled Chrome profile reported no `1 Issue` overlay, hydration exception, failed request or injected attribute.
- Next development output returned HTTP 200 for EN and VI. The only clean-profile browser warning occurred deliberately after emulating reduced motion and came from Motion's development notice, not hydration.

### Root cause

The evidence identifies a browser extension mutating the HTML before React hydration. That makes the server DOM and client-observed DOM differ and triggers the development overlay. It is not a server/client branch in this application. Because the owner's existing Chrome session is not remotely accessible, the responsible extension cannot be named from repository evidence alone.

No `suppressHydrationWarning`, overlay hiding or application workaround was added; doing so would conceal the mutation instead of fixing an application defect. The owner can confirm by loading the same route in an extension-disabled profile, then disabling the extension that injects `cz-shortcut-listen` in the ordinary profile.

## Validation

| Check | Result |
|---|---|
| Desktop EN/VI, 1440×900 | PASS — Hero starts at `y=0`, two CTAs remain, band is depth-occluded, no Dock/switcher |
| Mobile EN/VI, 390×844 | PASS — band, robot and identity remain readable; no horizontal navigation UI |
| Reduced motion | PASS — motion control is absent, no scan animation exists, static band remains |
| Achievements | PASS — six localized rows; prohibited SEAL qualification absent |
| Certifications | PASS — two localized rows with verified issuer/date copy |
| P7 terminal regression | PASS — physical CDP text input + Enter produced one `help` exchange; input cleared; `scrollY` unchanged |
| P8 forward/reverse | PASS — deterministic bridge sampled `1.000` at Contact and `0.000` after reverse; Living Cosmos and Contact art both reached `data-ready=true`; no failed requests |
| Development overlay | PASS in clean profile — no issue text, hydration exception or injected attribute |
| TypeScript | PASS — `npm.cmd run typecheck` |
| Locale JSON parsing | PASS — EN and VI parsed successfully |
| ESLint | PASS — `npm.cmd run lint` |
| `git diff --check` | PASS |
| Playwright | DEFERRED until P11, per project policy |

Detailed browser diagnostics: `artifacts/p10-2-r1/diagnostics.json`.

## Changed files

- `src/app/[locale]/page.tsx`
- `src/components/sections/glacial-hero.tsx`
- `src/lib/glacier/hero-scene.ts`
- `src/components/sections/experience-achievements.tsx`
- `src/app/globals.css`
- `messages/en.json`
- `messages/vi.json`
- `docs/TASKS.md`
- `docs/ARCHITECTURE.md`
- `docs/DECISIONS.md`
- `docs/P10_2_R1_FINAL_VISUAL_REVIEW.md`

## Approval

The owner approved P10.2 and P10.2-R1 on 2026-12-18. This composition is the frozen visual baseline for P10.3. P10.3 may optimize confirmed runtime bottlenecks but must not redesign the approved experience.
