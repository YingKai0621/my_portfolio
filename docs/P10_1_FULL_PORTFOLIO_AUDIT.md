# P10.1 — Full Portfolio Audit

Status: **audit complete / owner review required**
Date: 2026-12-18
Audited checkpoint: `a7712be2ea6755bd2f91937f5b3a766d736e286b` (`main`)
Repository state at audit start: clean, `main` synchronized with `origin/main` (`0` ahead / `0` behind)
Scope: audit only. No application source, design, dependency, route, asset, or configuration was changed.

## Executive summary

The active portfolio is visually coherent and functionally usable in both English and Vietnamese across the requested viewport matrix. The clean-profile browser audit found no React exception, hydration error, failed active route, broken internal project route, clipped public text, or owner-facing Next.js development issue. The principal interactive systems—project selection, Burn artwork, technology marquee, Icon Cloud, Midnight Workspace terminal, both Starlight branches, Living Cosmos, pause controls, locale switching, and case-study navigation—responded as designed in the sampled environment.

No **Critical** defect was confirmed. Public release is nevertheless **not ready** because two High-severity asset gates remain:

1. The approved local Hero character is a provisional, Git-ignored GLB that is intentionally unavailable in production and does not yet have confirmed redistribution/modification rights. A public build therefore renders the complete textual Hero but not the reviewed character composition.
2. Public distribution rights still need explicit owner confirmation for the owner-supplied/generated P7/P8 artwork and the third-party *Black Myth: Wukong* wallpaper depicted in P7.

The most important confirmed functional issue is a cold direct visit to `#contact`: after the page settles, the Contact section can remain displaced below the intended viewport position and its ambient renderer can still be paused until the visitor scrolls. SEO discovery/social metadata and production security headers are also incomplete.

The owner follow-up adds four approved remediation directions without authorizing implementation: remove the homepage's conventional 81px header in favor of a full-viewport Hero, integrate the compact locale switcher into the Hero HUD, reveal a complete Floating Dock only after leaving the Hero, restore a restrained horizontal scanline, remove public development/redundant labels, and replace the duplicated Experience three-column composition with a compact factual achievement index. Source and rendered evidence confirm that the current scanline is absent rather than merely hidden by layer ordering.

### Finding count

| Classification | Critical | High | Medium | Low | Informational |
| --- | ---: | ---: | ---: | ---: | ---: |
| Confirmed defects / blockers | 0 | 2 | 6 | 1 | 0 |
| Suspected risks / opportunities | 0 | 0 | 1 | 3 | 1 |
| Deferred validation | 0 | 0 | 0 | 0 | 3 |
| Owner-approved remediation requirements | 0 | 0 | 4 | 0 | 0 |

## Audit method and limitations

### Evidence collected

- Read `AGENTS.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/TASKS.md`, `docs/DECISIONS.md`, design/content/component/motion documents, and the active P7/P8 review records.
- Inspected active route imports, client islands, asset loading, animation lifecycle code, WebGL disposal paths, query diagnostics, metadata, localization data, terminal allowlist, and archived source boundaries.
- Used a clean Chrome 159 profile through Chrome DevTools Protocol—not Playwright—to perform real DOM input, physical key dispatch, pointer clicks, screenshots, console/network capture, performance observers, and WebGL state inspection.
- Captured 84 homepage section screenshots across both locales and all six requested widths, plus 48 case-study screenshots across both projects/locales at representative mobile, tablet, and desktop widths.
- Captured structured evidence under the Git-ignored directory `artifacts/p10-1-audit/`, including `audit-results.json`, `audit-results-cases.json`, `smoke-results.json`, raw screenshots, and review contact sheets.
- For the owner follow-up, captured true page-top desktop/mobile frames and the first normal-flow section, measured the header/Hero/dock DOM geometry, visually compared the current Hero with H3.1.1-R7.1 and H3.1.2 evidence, and reviewed all 44 repository commits for scanline-related source/history.
- Re-ran TypeScript, ESLint, `git diff --check`, and the production-dependency vulnerability audit.

### Measurement environment

- Windows 11, Lenovo 82JD, Intel Core i7-11800H (8C/16T), 15.8 GB RAM.
- Chrome `159.0.8154.60`, headless clean profile.
- Main visual/performance audit renderer: ANGLE SwiftShader. The machine has an NVIDIA RTX 3060 Laptop GPU, but the P10 script intentionally used software WebGL for determinism.
- Next.js `16.4.6` development server with Turbopack at `127.0.0.1:3000`.
- Results are **lab observations**, not field data. SwiftShader frame timing and development chunks must not be treated as production GPU or bundle benchmarks.
- Physical iOS/Android, Safari, Firefox, NVDA, VoiceOver, thermal/battery behavior, and production-host networking were unavailable.
- Production build was not repeated while the owner's active development server owned `.next`; production bundle attribution remains a P10 follow-up.
- Playwright installation and automated E2E remain **DEFERRED to P11**, not failed.

## Project baseline and implementation inventory

### Active routes

| Route | Status | Purpose |
| --- | --- | --- |
| `/` | `307 → /en` | Default locale redirect |
| `/en`, `/vi` | `200` | Active portfolio homepage |
| `/[locale]/projects/book-street-event-management-system` | `200` | Localized Book Street case study |
| `/[locale]/projects/mooncake-e-commerce-system` | `200` | Localized MoonCake case study |
| `/[locale]/design-system` | `200` in development | Development-only review route; returns `notFound()` outside development |
| `/robots.txt` | `404` | Missing production SEO surface; see P10-SEO-001 |
| `/sitemap.xml` | `404` | Missing production SEO surface; see P10-SEO-001 |
| `/[locale]/research` | `404` | Correct: research is an on-page subsection, not a published route |

### Active homepage sequence

`FoundationHeader → GlacialHero → About → SelectedWorks → EngineeringResearch → ExperienceAchievements → StarlightTransition(Playground → Contact)`

`FoundationHeader` is currently an 81px normal-flow row on the homepage. `GlobalDock` and `FloatingDock` remain recoverable components, but neither is mounted by the active locale layout or homepage. The retained `GlobalDock` data also contains only Home, GitHub and LinkedIn; it is not yet a complete replacement for the current section navigation.

Active client/runtime systems:

- Simplified Hero client stage; Three.js character scene only in development.
- About cards with focus/click expansion.
- Data-driven Editorial Project Index, Motion indicator, custom Three.js/GLSL Burn artwork, and synchronized Motion/CSS technology marquee.
- Canvas 2D Icon Cloud with keyboard/drag/pause behavior and static technology inventory.
- Midnight Workspace React terminal and localized autonomous CSS/image ambience.
- Through the Starlight deterministic native-scroll bridge.
- Living Cosmos raw WebGL2 renderer, static fallbacks, astronaut/reflection sequence, and pause/offscreen/visibility lifecycle.

### Active dependencies

| Package | Active use |
| --- | --- |
| `next`, `react`, `react-dom`, `next-intl` | routing, SSR, localization and client islands |
| `motion` | retained Hero/UI motion, project indicator, marquee and transition support |
| `three` | active Burn artwork; development-only Hero character scene |
| `@tabler/icons-react` | Contact social icons |
| `cn` | shared class composition utilities |
| `gsap` | no active homepage import; retained for archived Journey/Glacier cinematic source |

### Archived or superseded implementation

- Extended H2/H3 MACACO-inspired pinned cinematic sequence and later-shot systems.
- Project Glacier and its scroll director.
- P6 Journey/Mechanical Zipper experience.
- Earlier poster/cubes/dock Hero variants.
- The retained Floating Dock implementation is currently unmounted; it is a remediation candidate rather than active navigation.
- Initial P7 Matrix Field / Generative Geometry / Kinetic Typography and rejected Engineering Lab direction.
- Apple Cards Carousel retained for a future real screenshot gallery.

These are intentionally recoverable historical sources, not active route functionality. They must not be classified as ordinary dead code without a separate archival decision. Their CSS and dependencies still warrant production-graph review; see P10-CODE-001.

## Responsive validation matrix

Evidence contact sheets:

- `artifacts/p10-1-audit/en-320x720-sheet.png`
- `artifacts/p10-1-audit/vi-390x844-sheet.png`
- `artifacts/p10-1-audit/en-768x900-sheet.png`
- `artifacts/p10-1-audit/vi-1024x900-sheet.png`
- `artifacts/p10-1-audit/en-1440x900-sheet.png`
- `artifacts/p10-1-audit/vi-1920x1080-sheet.png`
- `artifacts/p10-1-audit/case-*-sheet.png`
- `artifacts/p10-1-audit/owner-followup/navigation-before-after.png`
- `artifacts/p10-1-audit/owner-followup/mobile-page-top-390x844.png`
- `artifacts/p10-1-audit/owner-followup/scanline-history-current.png`

| Width | EN homepage | VI homepage | Case studies | Result / notes |
| ---: | --- | --- | --- | --- |
| 320 | Visually complete | Visually complete | Both projects/locales sampled | No visible public-text clipping. EN development DOM reported `377/320` intrinsic width while VI reported `320/320`; see P10-RESP-001. Several touch targets are undersized. |
| 390 | Pass | Pass | Covered through 320/768 interpolation and raw captures | No document-width excess, clipped public text, overlap, or missing section observed. |
| 768 | Pass | Pass | Both projects/locales sampled | Intentional single/stacked compositions; no document overflow. Browser scrollbar reduced the measured content viewport to 753px. |
| 1024 | Pass | Pass | Covered through 768/1440 interpolation and source breakpoint review | Stable editorial tracks, visible project copy, readable P5 inventory, and complete Playground/Contact. |
| 1440 | Pass | Pass | Both projects/locales sampled | Approved wide layout retained; no unexpected empty-screen regions or overlap. |
| 1920 | Pass | Pass | 1440 visual sample plus max-width/source review | Wide containers remain bounded; typography/artwork balance preserved. |

Observed visual conclusions:

- Hero, About, Selected Works, Expertise, Experience, Playground and Contact preserve the approved hierarchy and palette at every requested width.
- Both featured projects stay fully readable; the animated marquee is intentionally wider than its masked viewport but does not create visible page panning in sampled normal layouts.
- Case studies have one visible H1, logical H2/H3 structure, mobile stacking, readable metric attribution, and no detected text clipping.
- Lazy images that were below the viewport at the initial DOM sample appeared as incomplete at that instant; when scrolled into view they loaded correctly. They are not counted as broken assets.
- The mobile Contact intentionally uses the static fallback rather than WebGL.

## Owner follow-up — Hero navigation and scanline audit

### Current navigation geometry

At a true, unscrolled `/en` page load, `.identity-bar` measures `81px` high and `.simplified-hero` begins at `y=81px`. The Hero is explicitly sized to `calc(100svh - 5rem)`, so header plus Hero occupy one viewport rather than the cinematic scene itself occupying the viewport. The same `81px` offset occurs at `390×844`. This confirms the owner's visual concern: the header is not an overlay or HUD element; it consumes real vertical layout space before the Hero.

The current header contains wordmark, About/Projects/Playground links and the EN/VI control. It is `position: relative`, so it naturally scrolls away. Once About reaches the viewport, there is no replacement site navigation: the DOM contains no `.global-dock` at page top or after the Hero. The small circular `N` visible in development screenshots is the Next.js development control, not the portfolio Floating Dock.

![Current page top on the left; first section after Hero on the right](../artifacts/p10-1-audit/owner-followup/navigation-before-after.png)

![Current 390px page top with the 81px header above the Hero](../artifacts/p10-1-audit/owner-followup/mobile-page-top-390x844.png)

### Feasibility of the owner-selected navigation direction

The proposed direction is feasible without redesigning the approved Hero artwork, camera, typography or two CTA buttons:

1. On the homepage only, remove `FoundationHeader` from normal flow and let `.simplified-hero` occupy `100svh` from `y=0`.
2. Reuse the existing `LocaleSwitcher` as a compact, keyboard-operable Hero HUD control. Its current locale/hash/query preservation is suitable, but its placement must avoid the top-right Signal Status HUD and retain 44px touch targets on mobile.
3. Mount one expanded, data-driven `GlobalDock` after the Hero leaves the viewport. The retained component must be extended from Home/GitHub/LinkedIn to the actual published anchors, must identify the visible section with an appropriate current-location state, and must appear immediately on direct navigation below the Hero.
4. Keep the dock out of focus order while visually hidden; do not hide a focused dock. Preserve visible focus, native anchor behavior, reduced motion and the existing mobile disclosure control.
5. Keep route-level navigation on case studies. Removing the homepage header must not remove Back/locale navigation from localized project pages.

This approach preserves both Hero CTAs and gives the owner the desired edge-to-edge arrival while maintaining an accessible navigation landmark after the visitor enters normal document flow. It is logged as P10-NAV-001 and remains unimplemented.

### Horizontal scanline investigation

Confirmed current state:

- No element whose class/data represents a scanline is rendered in the active Hero (`scanlineElements: []`).
- The active `hero-scene.ts` imports the approved S01 atmosphere, material look and awakening sampler. It does **not** import `material-controller.ts` or any screen-space scanline controller.
- `.awakening-atmosphere::after` renders a static 72px grid: one low-alpha vertical line, one low-alpha horizontal line and micro-dots under a radial mask. `.awakening-dither` adds static dot texture. Neither is a moving horizontal scanline.
- The static grid is intentionally subtle: the horizontal line color is approximately 2.5% alpha before the parent opacity/mask. At normal viewing distance it is visually imperceptible as an effect.
- The retained archived `material-controller.ts` contains a sinusoidal `scan` term, but it affects robot material only while its `uHolo` transition is active in the old Project Glacier path. The simplified S01 Hero never initializes that controller.

Historical inspection:

- H3.1.1-R7.1 and H3.1.2 approved evidence shows dithered atmosphere, micro-specks, industrial stripe movement and signal traces. The consecutive `0s / 2s / 5s / 10s / 15s` frames do not show a dedicated full-viewport horizontal scanning beam.
- The H3 storyboard explicitly warns against constant scanline noise over essential copy. No approved S01 review document specifies a persistent full-screen scanline.
- Therefore the report cannot honestly claim that a dedicated S01 screen-space scanline was approved and later obscured. What can be confirmed is that an older material-local scan implementation was left in archived code and no equivalent effect exists on the active Hero.

![Historical H3.1.2 evidence on the left; current simplified Hero on the right](../artifacts/p10-1-audit/owner-followup/scanline-history-current.png)

Recommended restoration approach, pending remediation approval: add one original, bounded screen-space scan beam to the simplified Hero render layer rather than reactivating the archived transformation shader. It should cross the character/atmosphere but remain below HUD, identity and CTA content; use low-opacity Glacier/Acid tonal treatment without glitch fragments; pause with the Hero's existing offscreen/hidden-tab/user-pause state; and become static or absent under reduced motion. This keeps the effect available in the non-GLB fallback and avoids coupling it to the discontinued cinematic timeline. See P10-HERO-001.

## Functional validation matrix

| Function | Result | Evidence / limitation |
| --- | --- | --- |
| Header anchors | Pass | `#work`, `#playground`, and normal-flow sections resolved. Cold `#contact` has a separate partial failure, P10-FUNC-001. |
| EN/VI switching | Pass | `/en#work → /vi#work`; hash and section position retained. Case-study switch retained slug and `#case-results`, and updated the H1 to `Đường Sách`. |
| Hero content/actions | Pass in development | Identity and actions are SSR. Pause control and canvas rendered locally. Public production visual is blocked by P10-PROD-001. |
| Hero fallback | Functional content pass | Text, HUD and project/contact links remain present without the model by design; public visual equivalence is not achieved. |
| Project selection | Pass | `aria-pressed` changed Book Street → MoonCake; copy, technologies and Burn canvas synchronized. |
| Case-study routes/next project | Pass | Four localized URLs returned `200`; screenshots show opening, technologies, challenge/decision and results layouts. |
| Technology marquee | Pass | Correct project-only technologies; pause label changed Pause → Resume and `data-paused=true`. Reduced motion exposes the static wrapping list. |
| Icon Cloud | Pass | Arrow-key selection changed the accessible label; pause control changed to Resume. Reduced motion removed the cloud control and retained the inventory. |
| Experience/Achievements | Pass | Both locales rendered verified static content without unsupported GPA publication. |
| Workspace direct entry | Pass | `/en#playground` landed with Playground top at 16px; terminal visible/enabled; ambient state running. |
| Terminal public commands | Pass | `help`, `whoami`, `projects`, `skills`, `journey`, `research`, `contact`, `clear` executed through actual typed input/Enter. |
| Terminal Easter eggs | Pass | `sudo`, `coffee`, `ping`, `boot`, `cat`, `robot`, `moon`, `sunrise`, `midnight`, `time` executed; coffee/cat/scene state changed. |
| Terminal history/completion | Pass | Arrow Up recalled `help`; `pro` completed to `projects`; `clear` removed output but preserved command history. |
| Terminal invalid/empty input | Pass | Localized, bounded output rendered; URL and scroll position did not change. |
| Terminal IME design | Source + prior-browser evidence pass | Current handler prevents normal Enter submission and checks both `isComposing` and legacy key code `229`. P7.2 evidence exercised composition events; no native form exists. |
| Midnight→Morning | Pass | `sunrise` set `data-scene=morning`; `midnight` restored night. Existing 95-second P7.3 recording remains the autonomous-sequence evidence. |
| Starlight Midnight forward/reverse | Pass | Eleven samples traversed `0.000 → 0.996 → 0.000` on the same deterministic path; no exception. |
| Starlight Morning forward/reverse | Pass | Morning branch locked at progress `0.457`, then returned to unlocked `0.000`; no timer-driven playback. |
| Living Cosmos renderer | Pass in sampled desktop | Assets/canvas reached ready, ambient ran, and links remained semantic. Renderer identified as SwiftShader for this P10 sample. |
| Contact pause/resume | Pass | `running → paused (userPaused=true) → running`. |
| Contact offscreen/hidden-tab lifecycle | Source + prior evidence pass | Single observer/visibility lifecycle and cleanup remain. P8.3 records zero offscreen/paused clock advance; P10 did not reproduce a real headed-tab switch. |
| Direct `#contact` | Partial | Cold direct entry bypassed Starlight correctly but section/renderer did not settle into the expected visible state; see P10-FUNC-001. |
| External links | Partial | GitHub, ESO and CC BY returned `200`. LinkedIn was unreachable from the audit network and is deferred, not declared broken. |
| Resize | Partial/deferred | Fresh navigation at all requested widths passed. Live CDP mobile emulation after desktop navigation produced an inconsistent emulated layout viewport, so physical resize/orientation remains P11/manual scope. |

## Performance measurements

### Current P10 lab sample

| Measurement | Observation | Interpretation |
| --- | ---: | --- |
| Server response start | 377.5ms | Local Next development server; not production TTFB. |
| DOMContentLoaded | 1,405ms | Development/Turbopack lab only. |
| Load event | 1,621ms | Development/Turbopack lab only. |
| LCP | 1,896ms, Hero H1 | Lab observation; no field percentile. |
| CLS | 0.0050 | Low in this sample. |
| INP | unavailable | No field data and no reliable event-duration sample; do not infer a value. |
| Cached resource entries | 86 | Browser cache made transfer-size attribution incomplete. |
| Encoded resource bodies represented by entries | 1.87MB | Development assets/chunks, not production bundle size. |
| Decoded resource bodies represented by entries | 8.62MB | Includes development/runtime representations. |
| Fresh JS heap | 45.3MB | Chrome-specific non-standard measurement. |
| Contact heap before / after 30s | 38.4MB → 32.9MB | Heap decreased after GC; no monotonic growth was observed in this short sample. |
| Public asset directory | 85 files / 24.55MB | Deployment footprint, not initial transfer. |
| Global stylesheet | 203,943 bytes / 5,095 lines | Includes active and archived styling. |
| Production dependency audit | 0 known vulnerabilities | `npm audit --omit=dev --json`, 55 production dependency nodes. |

### Frame timing and long tasks

The P10 clean browser was forced through SwiftShader. It sampled only 14 animation frames over five seconds around Contact, with p50 `309ms` and p95 `582ms`, and recorded several development long tasks. These values demonstrate that the software renderer is unsuitable for visual performance judgment; they do **not** establish a production defect or expected device frame rate.

The owner-approved P8.3 review used the same current renderer on an actual RTX 3060 path and recorded a 180-second run with approximately 6.26ms average p95 frame interval, no adaptive downgrade and no runtime exception. That is useful regression history, but it remains one GPU/environment rather than field data.

### Lifecycle review

- Active animation systems use `IntersectionObserver`, document visibility, reduced-motion and explicit pause state.
- Starlight and Living Cosmos use a bounded requestAnimationFrame loop with cleanup.
- Living Cosmos disposes WebGL textures/program/buffer/VAO and handles context loss; Burn artwork disposes its Three resources.
- The 30-second P10 sample did not show heap growth.
- No duplicate active GSAP smooth-scroll controller exists. GSAP is only referenced by archived systems.

## Accessibility assessment

### Confirmed strengths

- One visible H1 per active page; homepage section headings and case-study H2/H3 ordering are coherent.
- `<main>`, header/navigation landmarks, skip link, semantic links/buttons, form label, and localized accessible names are present.
- Keyboard focus indicators are explicitly styled throughout audited controls.
- Project selection uses buttons and `aria-pressed`; terminal output uses a log plus a separate polite announcement region.
- Icon Cloud has a keyboard-operable canvas label and a readable static inventory.
- Technology logos are decorative where their visible text labels carry the accessible name.
- Core palette contrast ratios: Bone/Basalt `16.93:1`, Glacier Blue/Basalt `6.73:1`, muted text/Basalt `9.42:1`.
- Reduced motion replaces the marquee with a static layout, removes/pauses continuous visualization controls, bypasses the desktop cinematic bridge, and retains full content.

### Remaining accessibility risk

- Some target boxes are compact: 36px locale controls, 28px terminal suggestion rows, 42.4px mobile Hero actions, and 12px-high attribution links. At VI 320px, two header links measured under 24px wide because the header track compressed.
- A real NVDA/VoiceOver reading-order and announcement pass was not available.
- Physical touch target feel, mobile software keyboard/IME, orientation changes, and high zoom remain deferred to P11/manual device review.
- No footer landmark exists; Contact is a final section. This is acceptable semantically but can be revisited if a site footer is added for legal/production links.

## Content, SEO, security and production readiness

### Content

- EN/VI user-facing content is localized; no GPA is published.
- Project contribution counts retain their personal/total attribution context.
- No fabricated repository, screenshot, production-usage or performance claim is present.
- `docs/CONTENT.md` explicitly states that CV/discovery facts are owner-supplied rather than independently verified. Dates, internship availability, ICIIT 2027 acceptance status, public email permission and competition wording require a launch reconfirmation.
- Repository links, real project screenshots, public test evidence, paper URL/DOI, sanitized CV and final public email remain intentionally absent.

### SEO

- Localized titles, descriptions, canonical URLs and `hreflang` alternates render.
- Open Graph and Twitter metadata are absent.
- `robots.txt` and `sitemap.xml` return 404.
- The development design-system route correctly declares noindex and becomes not-found outside development.

### Security/privacy

- No tracked `.env`, key, credential, GLB, video or ZIP was found.
- No obvious `eval`, arbitrary shell, arbitrary URL execution, or unsafe HTML injection path was found in the terminal.
- External links use `noopener noreferrer`.
- No application-level CSP, frame, content-type, referrer or permissions headers are configured on sampled responses.
- Diagnostic query controls (`starlightPreview=0`, `livingCosmosPreview=0`, `cosmosFreeze=1`, `cosmosTime=`) are publicly parsed. They expose no secret, but they expand production behavior and test surface.

### Licensing/attribution

- ESO/S. Brunier attribution and CC BY 4.0 links are visible in EN/VI and returned `200` in the audit.
- Devicon license is vendored for technology marks.
- The local mecha GLB rights remain explicitly provisional and it is correctly Git-ignored.
- Owner-specific/generated P8 artwork still has an owner confirmation gate before public distribution.
- P7 artwork visibly includes a *Black Myth: Wukong* wallpaper; the public-display rights for that third-party game image are not documented.

## Detailed findings

### P10-NAV-001 — Homepage header prevents an edge-to-edge Hero and leaves no navigation after it

- **Type:** owner-approved remediation requirement
- **Severity:** Medium
- **Affected:** `src/app/[locale]/page.tsx`, `src/components/navigation/foundation-header.tsx`, `src/components/navigation/locale-switcher.tsx`, `src/components/navigation/global-dock.tsx`, `src/components/ui/floating-dock.tsx`, Hero CSS.
- **Reproduction:** load `/en` or `/vi` at page top, then scroll until the Hero leaves the viewport.
- **Evidence:** desktop geometry is header `top=0 / height=81`, Hero `top=81 / height=1000` at a 1080px viewport; mobile geometry is header `top=0 / height=81`, Hero `top=81 / height=764` at `390×844`. `.global-dock` is absent before and after the Hero. See `owner-followup/navigation-before-after.png` and `mobile-page-top-390x844.png`.
- **Root cause:** the homepage mounts `FoundationHeader` before `<main>` and explicitly subtracts its 5rem height from the Hero. The retained Floating Dock is not mounted and its item model contains only Home/GitHub/LinkedIn.
- **Remediation:** remove the normal-flow header from the homepage only; make Hero `100svh`; integrate the existing locale switcher into a collision-free HUD position; mount an expanded section-aware Floating Dock after Hero exit; retain both CTAs and route-level navigation on case studies. Hidden navigation must be non-focusable, direct anchors must reveal it correctly, and mobile must preserve an accessible disclosure.
- **Regression risk:** Medium. Anchor offsets, direct hash navigation, focus order, mobile HUD collision and Starlight/Contact navigation must be revalidated.

### P10-HERO-001 — The requested horizontal Hero scanline is absent from the active render path

- **Type:** owner-approved remediation requirement / confirmed visual omission
- **Severity:** Medium
- **Affected:** `src/components/sections/glacial-hero.tsx`, `src/components/sections/glacial-hero-stage.tsx`, `src/lib/glacier/hero-scene.ts`, `src/app/globals.css`; archived `src/lib/glacier/material-controller.ts` for comparison only.
- **Reproduction:** inspect the active Hero DOM/CSS/shader imports and observe the rendered Hero over time.
- **Evidence:** no scanline element/data hook is rendered; active Hero code imports no scan controller. The only horizontal texture is a static low-alpha 72px grid. H3.1.1-R7.1/H3.1.2 stills show dither/stripe/HUD motion but no dedicated full-screen scan beam. An archived robot-material shader contains a gated sinusoidal scan but is not used by the current Hero.
- **Root cause:** confirmed absence, not z-index obstruction. The simplified Hero retained the S01 atmosphere/material/awakening systems but did not carry forward the archived transformation-only material scan or add a screen-space replacement.
- **Remediation:** implement a single restrained screen-space beam inside the Hero render layer, above character/atmosphere and below HUD/copy/CTAs. Bind pause state to the existing lifecycle and disable or freeze it for reduced motion. Do not restore the discontinued cinematic controller or add glitch effects.
- **Regression risk:** Low to Medium. Incorrect stacking or contrast could reduce visor/text readability; fallback and mobile crops require visual review.

### P10-UI-001 — Owner-approved public UI copy/control cleanup is pending

- **Type:** owner-approved remediation requirement
- **Severity:** Medium
- **Affected:** localized messages and active Hero, Selected Works/case studies, P5 research, Playground, Workspace and Contact motion controls.
- **Reproduction:** inspect both locale homepages and case studies for public metadata-like copy and visible Pause/Resume labels.
- **Evidence:** active strings include `Accepted for ICIIT 2027 · Not yet published` / `Được chấp nhận tại ICIIT 2027 · Chưa xuất bản`, `A quiet corner for curiosity / P7`, `Portfolio · Quiet Precision. Bold Curiosity.`, and conceptual-artwork captions. Hero, Workspace and Contact controls expose visible Pause/Resume text; Tech Stack and Icon Cloud already use icon-only controls with accessible names.
- **Root cause:** review/provenance copy and early phase identifiers remained visible after their internal-review purpose ended; motion-control presentation evolved inconsistently across sections.
- **Remediation:** in EN/VI together: retain only the factual `Accepted for ICIIT 2027` status without asserting publication; remove the two explicitly identified Hero/Playground labels and other public phase/development eyebrows; remove the project-poster overlay note while retaining an accurate case-study disclosure through a separate localized field; convert remaining verbose motion controls to icon-only buttons with localized `aria-label`/`title`; preserve keyboard operation, reduced motion, offscreen lifecycle and pause state. Collapse vacated spacing rather than leaving empty tracks.
- **Regression risk:** Medium. Shared translation keys currently feed both poster overlays and case-study captions, so splitting display/disclosure copy must not erase the factual case-study notice. Icon-only controls must retain adequate targets and visible focus.

### P10-CONTENT-002 — Experience pillars duplicate stronger content elsewhere

- **Type:** owner-approved remediation requirement
- **Severity:** Medium
- **Affected:** `src/components/sections/experience-achievements.tsx`, `messages/en.json`, `messages/vi.json`, section spacing and future dock/anchor labels.
- **Reproduction:** compare the Engineering/Innovation/Research columns with Selected Works, Technical Expertise and Research content.
- **Evidence:** Engineering repeats backend/project expertise; Innovation repeats the NASA milestone already surfaced in Selected Works; Research repeats P5 and Selected Works. The current component is a three-article grid of generic category summaries rather than a factual achievement index.
- **Root cause:** the standalone section was extracted from an earlier About/cinematic composition before later sections became complete.
- **Remediation:** remove the three-column component presentation and replace it with a compact, text-only bilingual editorial list using verified dates and award titles. The factual inventory available in `docs/CONTENT.md` is: `2025 — SEAL Hackathon Top 3 Track Finalist`, `2026 — FPT University Student Scientific Research Finalist`, and `October 2026 — NASA Space Apps Challenge Ho Chi Minh City Top 10 Finalist among 54 teams`. Preserve exact scope qualifiers, exclude GPA and unverified Coursera credential names, retain a stable section anchor where practical, and update dock/anchor references and surrounding spacing. Keep historical source recoverable; do not restore Journey Photo Journal or Mechanical Zipper.
- **Regression risk:** Medium. Dedupe must not erase verified achievements or reintroduce inflated ranking language; Starlight's starting geometry and section anchor positions require regression checks after height changes.

### P10-PROD-001 — Approved Hero visual is not available in production

- **Type:** confirmed production blocker
- **Severity:** High
- **Affected:** Hero; `src/components/sections/glacial-hero-stage.tsx`, `public/assets/provisional/mecha-full.glb`, `docs/P7_ASSET_PROVENANCE.md`
- **Reproduction:** inspect `GlacialHeroStage`; the Three/GLB load returns immediately unless `NODE_ENV === "development"`. The GLB is ignored and untracked.
- **Evidence:** local development screenshots show the character; source states it is local-only; Git confirms `.gitignore` excludes the provisional directory.
- **Root cause:** redistribution/modification authorization has not been confirmed, so the implementation intentionally protects the asset.
- **Remediation:** obtain explicit rights covering browser distribution and modification, or replace the model with an independently licensed original asset and validate the production Hero composition.
- **Regression risk:** High. A replacement affects the owner-approved focal composition, material/camera calibration and performance.

### P10-LIC-001 — Public artwork rights are not fully documented

- **Type:** confirmed production blocker
- **Severity:** High
- **Affected:** P7 Living Workspace, P8 Beyond the Horizon/Living Cosmos, public assets and source records.
- **Reproduction:** review `docs/DECISIONS.md`, P7/P8 provenance notes and the P7 laptop wallpaper.
- **Evidence:** P8 source notes request owner confirmation before public distribution; P7 depicts a recognizable third-party game wallpaper; GLB rights are provisional. ESO and Devicon have documented attribution/license paths.
- **Root cause:** integration approval for a private checkpoint is not equivalent to documented public redistribution rights.
- **Remediation:** create a release asset ledger with source, author, license, modification permission, distribution scope and required attribution for every final visual. Replace any unresolved artwork.
- **Regression risk:** High for replacements; Low for documentation where permission already exists.

### P10-FUNC-001 — Cold direct `#contact` navigation does not settle reliably

- **Type:** confirmed defect
- **Severity:** Medium
- **Affected:** `src/components/motion/starlight-transition.tsx`, `src/components/sections/beyond-horizon-contact.tsx`
- **Reproduction:** open a clean profile directly at `/en#contact`; wait for hydration/assets without additional scroll.
- **Evidence:** after 2.5s, `scrollY=6621`, Contact rect was `top=447.5 / bottom=1347.5`, Starlight was correctly disabled, but Contact reported `ambient=paused` and its canvas was not ready. Normal scroll-to-Contact later reached `asset=ready`, `inView=true`, and `ambient=running`.
- **Root cause:** not fully confirmed. Evidence points to hash scrolling occurring before final document/section geometry stabilizes; direct bypass works, but no post-layout realignment/visibility handoff is guaranteed.
- **Remediation:** in P10.2, reproduce in headed Chrome, observe layout shifts, and perform a single idempotent post-settle anchor alignment/visibility evaluation without introducing scroll interception.
- **Regression risk:** Medium. Starlight handoff and native anchor behavior are tightly coupled.

### P10-SEO-001 — Robots and sitemap endpoints are missing

- **Type:** confirmed production-readiness defect
- **Severity:** Medium
- **Affected:** App Router metadata routes
- **Reproduction:** request `/robots.txt` and `/sitemap.xml`.
- **Evidence:** both returned `404`.
- **Root cause:** no `robots.ts` or `sitemap.ts` implementation exists.
- **Remediation:** add localized canonical project URLs, exclude development-only surfaces, and use the final production origin.
- **Regression risk:** Low.

### P10-SEO-002 — Social preview metadata is missing

- **Type:** confirmed production-readiness defect
- **Severity:** Medium
- **Affected:** `src/app/[locale]/layout.tsx`, project metadata
- **Reproduction:** inspect `<head>` on homepage/case-study routes.
- **Evidence:** title, description, canonical and alternates are present; Open Graph and Twitter arrays are empty.
- **Root cause:** metadata defines only title/description/alternates.
- **Remediation:** add localized Open Graph/Twitter fields and an owner-approved static preview image after asset rights are cleared.
- **Regression risk:** Low.

### P10-SEC-001 — Production security headers are absent

- **Type:** confirmed production-readiness defect
- **Severity:** Medium
- **Affected:** `next.config.ts` and deployment configuration
- **Reproduction:** inspect response headers for `/en` and case-study routes.
- **Evidence:** no CSP, `X-Content-Type-Options`, frame policy, Referrer-Policy or Permissions-Policy was returned by the local app.
- **Root cause:** `next.config.ts` only sets `agentRules` and `allowedDevOrigins`.
- **Remediation:** define a staged policy compatible with Next/font, WebGL texture loading and inline framework behavior; verify on the real host before tightening CSP.
- **Regression risk:** Medium to High for CSP if deployed without report-only validation; Low for `nosniff`/referrer/permissions policies.

### P10-A11Y-001 — Several interactive targets are undersized

- **Type:** confirmed accessibility/usability defect
- **Severity:** Medium
- **Affected:** header locale/nav controls, mobile Hero actions, terminal suggestions, Contact attribution.
- **Reproduction:** inspect computed control boxes at 320/390px.
- **Evidence:** locale controls measured 36px high; terminal suggestions 28px high; Hero actions 42.4px high; attribution links 12px high. VI 320px header links compressed below 24px width.
- **Root cause:** compact editorial sizing and flex shrink are not paired with larger invisible hit areas/minimum dimensions.
- **Remediation:** preserve visual typography while expanding hit boxes with padding/pseudo hit areas and preventing header link shrink. Keep inline attribution visually compact but provide adequate vertical hit area.
- **Regression risk:** Low to Medium; header width at 320px requires careful layout calibration.

### P10-CONTENT-001 — Launch facts and public-contact decisions need reconfirmation

- **Type:** confirmed release gate
- **Severity:** Medium
- **Affected:** `docs/CONTENT.md`, localized messages, research/achievement/project copy.
- **Reproduction:** compare published strings with pending items in `docs/CONTENT.md`.
- **Evidence:** source explicitly marks owner-supplied facts as not independently verified and asks to reconfirm dates, internship availability, email permission, paper status and missing links before launch.
- **Root cause:** the site correctly used the supplied factual baseline, but the final launch confirmation has not occurred.
- **Remediation:** owner sign-off checklist; update only with evidence. Continue omitting GPA, phone and unconfirmed URLs.
- **Regression risk:** Low if copy-only; Medium if new assets/routes are introduced.

### P10-PERF-001 — Production performance remains unmeasured

- **Type:** suspected risk / optimization opportunity
- **Severity:** Medium
- **Affected:** full homepage client graph and active animation systems.
- **Reproduction:** compare development lab results with the absence of a production bundle/real-device run.
- **Evidence:** dev lab LCP 1.896s and CLS 0.005; 1.87MB encoded / 8.62MB decoded resource entries; severe SwiftShader long tasks; prior real-GPU P8.3 evidence was smooth. No field LCP/CLS/INP exists.
- **Root cause:** measurements cover opposite extremes—development+software rendering and one high-end GPU—not representative production devices.
- **Remediation:** P10.2 production build/bundle analysis plus headed hardware sampling on integrated graphics and mobile; P11 automated navigation; post-launch field RUM only with owner privacy approval.
- **Regression risk:** Medium. Performance changes can alter approved timing/visual quality.

### P10-PERF-002 — Large public asset footprint has overlapping historical tiers

- **Type:** optimization opportunity
- **Severity:** Low
- **Affected:** `public/assets/**`
- **Reproduction:** enumerate public files by size.
- **Evidence:** 85 files / 24.55MB; largest include 6K/4K/2K celestial tiers, multiple 1.66–1.70MB P7 plates, old P8 frame sequences/fallbacks and a local 2.54MB ignored GLB.
- **Root cause:** rollback-preserving assets and device tiers coexist. Not all assets are loaded initially.
- **Remediation:** generate a production asset manifest from active import/runtime paths; preserve rollback sources outside deploy output rather than deleting historical evidence.
- **Regression risk:** High if assets are removed by filename alone; Low with manifest-based proof.

### P10-CODE-001 — Archived CSS/dependencies remain adjacent to production code

- **Type:** optimization/maintenance opportunity
- **Severity:** Low
- **Affected:** `src/app/globals.css`, archived H2/H3/P6/P7 components, `gsap` dependency.
- **Reproduction:** inspect the active import graph and global stylesheet.
- **Evidence:** `globals.css` is 203,943 bytes / 5,095 lines and includes archived cinematic/Journey styles. GSAP is referenced only by archived systems; active homepage does not import those modules.
- **Root cause:** intentional recoverability after direction changes.
- **Remediation:** first document an archive boundary; then separate non-active styles/modules from the production route graph. Do not delete recoverable source during a performance cleanup.
- **Regression risk:** Medium to High because selector dependencies are historically intertwined.

### P10-CODE-002 — Public diagnostic query switches expand production behavior

- **Type:** maintenance risk
- **Severity:** Low
- **Affected:** `src/app/[locale]/page.tsx`
- **Reproduction:** use `starlightPreview=0`, `livingCosmosPreview=0`, `cosmosFreeze=1`, or `cosmosTime=<seconds>`.
- **Evidence:** all values are parsed on normal routes. No secret or arbitrary code execution is exposed.
- **Root cause:** approved preview/recording controls were retained as rollback diagnostics after default activation.
- **Remediation:** decide whether to retain documented support switches, gate them to development, or replace them with an internal QA build flag.
- **Regression risk:** Medium; current review tooling may depend on them.

### P10-DOC-001 — Architecture/roadmap prose contains superseded active-state descriptions

- **Type:** confirmed documentation defect
- **Severity:** Low
- **Affected:** `docs/ARCHITECTURE.md`, parts of `docs/TASKS.md`, older review documents.
- **Reproduction:** compare early architecture/P8 passages and P10 checklist text with the final implementation decisions.
- **Evidence:** some prose still describes P8.2/P8.3 as opt-in or the previous non-WebGL Contact, and P10 mentions P6 zipper/pin review despite the simplified active direction. Later records correctly mark P8 default and P9 discontinued.
- **Root cause:** append-only historical decisions were preserved without a concise current-state index.
- **Remediation:** add a current architecture snapshot and label historical paragraphs explicitly; do not rewrite historical review evidence.
- **Regression risk:** Low.

### P10-RESP-001 — 320px EN development DOM reports intrinsic width beyond viewport

- **Type:** suspected risk, not a confirmed user-visible defect
- **Severity:** Informational
- **Affected:** development rendering at 320px.
- **Reproduction:** clean-profile `/en` and EN case studies at 320px.
- **Evidence:** `documentElement.scrollWidth/clientWidth` reported `377/320`; VI reported `320/320`. Screenshots showed no visible clipped content. The body uses `overflow-x: clip`; the marquee is intentionally masked, and a Next development portal was present.
- **Root cause:** not confirmed. The locale asymmetry and 57px excess suggest development-only UI/measurement contribution rather than the shared marquee, but the report does not claim proof.
- **Remediation:** repeat on a production build without Next devtools at P10.2. Treat as a defect only if horizontal panning or production excess reproduces.
- **Regression risk:** Low for diagnosis; avoid hiding overflow globally as a substitute for finding the source.

### P10-EXT-001 — LinkedIn availability could not be independently verified

- **Type:** deferred external check
- **Severity:** Informational
- **Affected:** Contact and terminal LinkedIn links.
- **Reproduction:** network request to the public LinkedIn URL from the audit environment.
- **Evidence:** environment connection failed before an HTTP response; GitHub, ESO and CC BY returned 200. Semantic link URL matches the content source.
- **Root cause:** audit-network restriction or LinkedIn perimeter behavior; not evidence of a broken profile.
- **Remediation:** owner opens the link in a normal signed-out browser/network before launch; P11 link checks should tolerate anti-bot responses.
- **Regression risk:** None.

### P10-A11Y-002 — Assistive-technology and physical-device coverage is deferred

- **Type:** deferred validation
- **Severity:** Informational
- **Affected:** entire portfolio.
- **Reproduction:** use NVDA/VoiceOver, iOS/Android touch/keyboard and 200–400% zoom.
- **Evidence:** semantic/source and clean-Chrome keyboard audits pass; no actual screen reader or physical mobile hardware was available.
- **Root cause:** environment limitation and the explicit P11 automation/device gate.
- **Remediation:** include named screen-reader/browser pairs, physical touch targets, IME, zoom/reflow and orientation in P11/manual acceptance.
- **Regression risk:** None for testing; remediation risk depends on findings.

### P10-VAL-001 — Production build/bundle and automated E2E are deferred

- **Type:** deferred validation
- **Severity:** Informational
- **Affected:** production route graph and final release gate.
- **Reproduction:** run a clean production build and P11 browser matrix.
- **Evidence:** TypeScript/ESLint pass, but the current audit intentionally did not install/run Playwright or replace the active `.next` development state.
- **Root cause:** project workflow reserves Playwright for P11; a production build was not repeated during this audit.
- **Remediation:** P10.2 single production build/bundle review; P11 install/configure Playwright and execute the approved matrix.
- **Regression risk:** None for validation itself.

## Validation results

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | PASS |
| `git diff --check` before report | PASS |
| `npm.cmd audit --omit=dev --json` | PASS — 0 known vulnerabilities |
| Clean-profile runtime exceptions | PASS — none captured |
| Clean-profile Next dev issue badge | PASS — `data-error="false"` |
| Playwright/E2E | **DEFERRED to P11** |
| Production build/bundle | Deferred to a subsequent approved P10 subphase |
| Commit/push/deploy | Not performed, per audit-only constraint |

## Prioritized remediation backlog

### Release blockers

1. **Asset/legal gate:** resolve P10-PROD-001 and P10-LIC-001 before any public deployment.
2. **Production visual gate:** validate the real production Hero after the character decision.

### P10.2 recommended implementation sequence

1. Implement P10-NAV-001 as one navigation change: full-viewport homepage Hero, HUD locale control and section-aware Floating Dock after Hero exit. Preserve both CTAs, case-study navigation and native/direct anchors.
2. Restore P10-HERO-001 as a bounded, lifecycle-aware scan beam below HUD/copy. Validate current artwork and fallback before touching unrelated Hero systems.
3. Apply P10-UI-001 EN/VI cleanup atomically: remove publication suffix/phase labels/redundant eyebrows/poster overlay note, split case-study disclosure copy, use accessible icon-only motion controls and close vacated spacing.
4. Replace the Experience pillars under P10-CONTENT-002 with the compact verified achievement list. Preserve the historical implementation and do not restore Journey/Mechanical Zipper.
5. Reproduce and fix P10-FUNC-001 with headed-browser cold hash navigation after the section-height/navigation changes, preserving native scrolling and the approved Starlight geometry.
6. Address P10-A11Y-001 target sizes as part of the new locale/dock/icon-control pass without changing approved typography.
7. Add SEO metadata routes and social-preview metadata after the final domain/preview asset are approved.
8. Stage security headers, starting with low-risk headers and CSP report-only validation.
9. Run one production build and bundle analysis; distinguish active code from archive before changing dependencies/styles.
10. Validate production horizontal width at 320px to close P10-RESP-001.
11. Update current-state architecture/roadmap documentation without rewriting historical records.

### P11 final validation sequence

1. Install/configure Playwright and browser binaries only in P11.
2. Automate locale, anchors, both project routes, terminal core paths, reduced motion, mobile fallback and direct Contact.
3. Add real screen-reader/manual-device checks, physical IME/touch/orientation, and signed-out external-link verification.
4. Run the final production build, SEO/social preview validation and deployment checklist only after owner asset/privacy approval.

## Production-readiness assessment

**Current assessment: not ready for public deployment.** The implementation is visually approved and functionally strong in local development, but asset rights and the production Hero mismatch are blocking. SEO/security surfaces and direct Contact cold navigation need remediation. The owner has approved targeted navigation, scanline, public-copy/control and Experience-content refinements; these do not authorize a broad redesign of the approved artwork, typography, camera choreography or animation systems.

## Modern Web Guidance applied

- `accessibility`: “Don't rely purely on scores: A 100% score does not guarantee real usability.” Automated/source findings are separated from deferred NVDA/VoiceOver and physical-device checks.
- `performance`: “Any JavaScript execution exceeding 50ms should be split.” Long tasks are reported, but software-rendered development data is not mislabeled as production performance.
- `responsive-design`: “DON'T use `vw` alone for font-size without `clamp()`.” The audit checked the actual responsive typography/layout matrix and source constraints.
- `form-factor-adaptation`: “Make every control at least 24×24 CSS pixels ... and at least 44×44 on touch screens.” Computed control boxes support P10-A11Y-001.
- `ime-safe-enter-submit`: “check the native `isComposing` property.” The terminal's current `isComposing`/229 guard and non-form architecture were inspected and exercised.
- `security`: “Prefer `textContent` or `innerText` over `innerHTML`.” The terminal renders bounded React text and exposes no unsafe arbitrary-input sink.
- `html`: “DO use a single `<h1>` per page/view.” Homepage and localized case-study heading structures were inspected in the browser.
- `navbar`: “Use one `<nav>` landmark for narrow and wide layouts.” The proposed Floating Dock is audited as one responsive navigation tree rather than separate inaccessible desktop/mobile destinations.
- `icons`: “Give the button an accessible name with `aria-label`.” Owner-requested icon-only Pause/Resume controls are gated on preserving localized names, focus and adequate target size.
- `content-first-noise-reduction`: “Keep every fixed or sticky bar under 12% of the viewport height.” The recommended dock is deferred until after the Hero and must remain compact rather than replacing one conventional persistent header with another.

---

Stop condition reached: **P10.1 owner audit review gate**. No P10.2 or P11 implementation has begun.
