# P10.2 — Owner-Approved UI Refinement Review

Status: **OWNER APPROVED (2026-12-18); superseded in detail by P10.2-R1**
Date: 2026-12-18
Scope: the owner-approved UI findings from `P10_1_FULL_PORTFOLIO_AUDIT.md` only. P4/P5/P7/P8 visual systems and animation choreography were preserved.

## Outcome

- The homepage no longer mounts the conventional top header. The Hero begins at `y=0`, uses `100svh` on desktop, and retains a content-led minimum height on small screens.
- EN/VI now sits inside the Hero HUD. Both existing Hero CTAs remain unchanged.
- The existing Floating Dock now represents all active homepage destinations, appears after the Hero, reports the current location with `aria-current="location"`, and withdraws over Playground and Contact so it cannot cover terminal input or Contact links.
- The retained S01 Hero has a subtle horizontal scan layer beneath the character typography and HUD. The moving beam pauses with the Hero, offscreen, and for hidden/reduced-motion states.
- The duplicated Engineering/Innovation/Research columns were replaced with a compact list of three verified achievements.
- Owner-identified decorative copy was removed from active public surfaces. The case-study disclosure remains in the case-study figure only.
- Hero, Living Workspace, and Living Cosmos motion controls are now compact icon-only controls with localized accessible names and titles.

## Reference directories inspected

- `artifacts/h3-1-2/reference/`
- `artifacts/h3-1-2/`
- `artifacts/simplified-hero/`
- `artifacts/p10-1-audit/owner-followup/`
- `artifacts/p10-2-ui-refinement/`

The reference and evidence directories are Git-ignored and are not part of the source checkpoint.

## Exact reference frames and timestamps

- `artifacts/h3-1-2/reference/macaco-0000-0150-dense-contact.png`: consecutive opening samples covering approximately `00:00–00:05`.
- `artifacts/h3-1-2/standby-known-times-contact.png`: retained S01 states at `00:00`, `00:02`, `00:05`, `00:10`, and `00:15`.
- `artifacts/simplified-hero/desktop-en-1920x1080.png`: the accepted simplified-Hero production baseline before P10.2.
- `artifacts/p10-1-audit/owner-followup/desktop-page-top-1920x1080.png`: current pre-change homepage baseline with the conventional header.
- `artifacts/p10-1-audit/owner-followup/scanline-history-current.png`: historical/current scan-treatment audit comparison.

## Direct visual observations

- The approved S01 language is built from a centered character, broad industrial field, restrained technical HUD, fine raster/dither texture, and readable foreground identity.
- The conventional header added a separate horizontal band and shifted the Hero below the top edge.
- The retained production baseline still had fine texture, but no distinct full-viewport horizontal scan pass.
- The reference does not justify a heavy glitch, high-frequency flicker, or a bright CRT bloom.

## Observed differences vs current implementation

Before P10.2, the homepage used a conventional header, the language switcher sat outside the Hero, the dock did not provide active section navigation, and the scan treatment was visually imperceptible. Experience & Achievements repeated broad capability content already present elsewhere. Several active surfaces also exposed verbose motion labels or development-oriented copy.

After P10.2, the first viewport is a single uninterrupted Hero, the character framing/material/lighting remain unchanged, and the new scan layer is visible without competing with the identity. Navigation moves from the Hero CTAs to the dock after the Hero rather than occupying permanent header height.

## Before/after comparison against the reference

- Hero before/after: `artifacts/p10-2-ui-refinement/final/hero-before-after.png`
- Scanline off/on close-up: `artifacts/p10-2-ui-refinement/final/scanline-before-after-closeup.png`
- Final desktop Hero: `artifacts/p10-2-ui-refinement/final/hero-after-1440x900.png`
- Floating Dock interaction: `artifacts/p10-2-ui-refinement/final/floating-dock-interaction.mp4`
- Desktop achievements: `artifacts/p10-2-ui-refinement/final/experience-en-1440x900.png`
- Mobile Vietnamese achievements: `artifacts/p10-2-ui-refinement/final/experience-vi-390x844.png`
- Mobile Vietnamese dock: `artifacts/p10-2-ui-refinement/final/dock-vi-390x844.png`

## Remaining visual differences

- The retained Hero is intentionally a simplified, native-scroll composition. It does not restore the archived pinned cinematic sequence or reproduce MACACO's proprietary motion language.
- The public/production fallback still omits the provisional robot model until distribution and modification rights are confirmed. The complete HTML identity remains available.
- The scan beam is intentionally restrained; its horizontal structure is clearer in motion and in the off/on close-up than in a downscaled full-page still.

## Intentional deviations and reasons

- The scan treatment is original CSS and uses the portfolio palette. It is not a copied shader or an attempt to reconstruct discontinued cinematic effects.
- The dock hides over Playground and Contact to protect the terminal and Contact actions. Keyboard focus keeps an already-focused dock visible so navigation is not removed underneath the user.
- Historical `pillars` translation data and archived Hero strings remain because archived/recoverable components still reference them; they are no longer mounted on the active homepage.

## Implementation notes

- `GlobalDock` uses one semantic `nav`, a passive scroll/resize/hash sampler, one scheduled animation frame per event burst, `aria-current="location"`, `aria-hidden`, and `inert` while unavailable.
- The Hero scan layer is below HUD and copy (`z-index: 4`) and uses only `transform`/`opacity` for its moving pass. Reduced motion keeps the static raster and removes the moving beam.
- The achievement index uses semantic `ol`, `li`, `time`, headings, and localized verified copy.
- No dependency, global scroll controller, new renderer, or archived feature was added.

## Browser and responsive validation

Actual Chrome was driven through the DevTools protocol; Playwright was not installed or executed.

| Coverage | Result |
|---|---|
| EN/VI at 320, 390, 768, 1024, 1440, 1920 px | PASS — Hero starts at `y=0`, header absent, two CTAs retained, locale switch visible, no observed clipping |
| Horizontal overflow | PASS at all tested values; the first EN 320 emulation reported a 334 px browser layout viewport against a requested 320 px device width, while the matching VI 320 run and captured 320 px composition were clean |
| Desktop Dock | PASS — hidden at Hero; visible after Hero; active Achievements state confirmed; seven focusable destinations |
| Mobile Dock | PASS — localized menu opens, active `Thành tựu` is exposed, and Escape/focus behavior remains in the existing component |
| Language switch | PASS — `/en#work` became `/vi#work`; hash and document language were preserved |
| Reduced motion | PASS — scan beam animation `none`, Hero motion control hidden, Living Workspace reduced-motion state active |
| Terminal regression | PASS — actual text `help` entered through the visible input and physical Enter produced output without navigation; history/output remained present |
| P8 transition | PASS — deterministic progress reached `1.000` at Contact and returned to `0.000`; Living Cosmos reported `running` at handoff |
| Direct Contact | PASS — `#contact` resolved to the viewport and the dock stayed withdrawn |
| Runtime console | PASS — no JavaScript exceptions, errors, or warnings in the final evidence run |

## Lightweight checks

- `npm run typecheck`: PASS
- `npm run lint`: PASS
- `git diff --check`: PASS (Git emitted line-ending normalization warnings only)
- EN/VI JSON parse: PASS
- Production build: not run; not required for this scoped UI refinement.
- Playwright/E2E: **DEFERRED to P11**, per project policy.

## Files changed

- Homepage composition and navigation: `src/app/[locale]/page.tsx`, `src/components/navigation/global-dock.tsx`, `src/components/ui/floating-dock.tsx`
- Hero: `src/components/sections/glacial-hero.tsx`, `src/components/sections/glacial-hero-stage.tsx`, `src/app/globals.css`
- Achievements: `src/components/sections/experience-achievements.tsx`, `messages/en.json`, `messages/vi.json`
- Copy/control cleanup: `src/components/sections/playground.tsx`, `src/components/sections/project-exhibition.tsx`, `src/components/sections/selected-works.tsx`, `src/components/sections/project-case-study.tsx`, `src/components/sections/midnight-workspace.tsx`, `src/components/sections/beyond-horizon-contact.tsx`
- Documentation: this review, `TASKS.md`, `DECISIONS.md`, `ARCHITECTURE.md`, and the approved P10.1 audit report.

## Review gate

P10.2 stops here for owner visual review. No push, deployment, performance optimization, P10.3, or P11 work is included.
