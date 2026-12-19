# P10.4 — Content and asset readiness review

Status: **owner approved / complete (2026-12-19)**

Date: 2026-12-18

Baseline: `33f0e66b1336096679f541c73157890a0eb8c43d` (`main`, synchronized with `origin/main` before this P10.4 checkpoint)

Scope: active English/Vietnamese homepage and case-study content, terminal responses, public links, project credibility, publicly addressable assets, dependency licenses and the remaining P11 launch backlog. No visual composition, animation system, archived feature or dependency was changed.

## Executive summary

- The active identity, education, career direction, project summaries, research status, achievements, certifications and technical inventory are consistent with the owner-provided November 2026 CV and `docs/CONTENT.md`.
- EN and VI contain the same 515 leaf keys and matching value types. Actual Chrome interaction executed `whoami`, `projects`, `skills`, `journey`, `research` and `contact` in both locales. The input cleared after each command and the localized responses remained factually aligned.
- Two confirmed stale phrases were removed in both locales: the defensive SEAL placement qualification and the archived Journey sentence stating that the paper was “not yet published.” The active claim remains only **Accepted for ICIIT 2027**; it does not imply publication.
- The active homepage shows no unavailable-CV copy, publication placeholder, development phase label or project-poster artwork disclosure. Both case studies retain the accurate localized conceptual-artwork disclosure.
- GitHub, both candidate project repositories, the Book Street demonstration, the ESO source and the CC BY 4.0 license returned HTTP 200 in the available network environment. LinkedIn could not be reached by the automated clients; the exact owner-approved URL remains present and must be checked manually rather than classified as broken.
- The portfolio is **not ready for public asset publication** until three rights questions are resolved: the provisional Hero GLB, the P7 Personal Edition artwork/Black Myth: Wukong wallpaper and the owner-supplied P8 astronaut/ocean artwork. Git inclusion or owner delivery is not treated as a reuse license.
- Project credibility remains limited by missing real application screenshots, missing public links from the case studies, no public contribution evidence for the personal metrics and no paper/DOI link. No screenshot or evidence was fabricated to fill these gaps.

## Audit method and evidence

- Source of truth: `docs/CONTENT.md`, owner-approved phase reviews, `messages/en.json`, `messages/vi.json`, `src/content/projects.ts`, `src/content/expertise.ts` and the active section components.
- Runtime: local Next.js development server at `http://localhost:3000`, Chrome 159 through the DevTools protocol without Playwright, and direct HTTP requests.
- External link checks: live HTTP probes plus public GitHub, ESO and Creative Commons pages on 2026-12-18. An automated destination refusal is reported separately from a confirmed broken URL.
- Asset inventory: 84 tracked files under `public/` totaling 23,075,144 bytes, plus one ignored 2,667,520-byte provisional GLB. Source archives, recordings and generated evidence remain outside Git.
- Dependency license inventory: installed `node_modules/*/package.json` metadata and bundled license files. This is a technical inventory, not legal advice.

## Content accuracy matrix

| Topic | Approved source | Active EN/VI result | Status and notes |
|---|---|---|---|
| Professional identity | CV / `CONTENT.md` | Software Engineering student, Java Backend developer and research co-author in both locales | **PASS.** No employer, years-of-experience or professional-researcher claim was added. |
| Career direction | CV / `CONTENT.md` | Java Backend Development is the primary direction; Contact states availability for internship opportunities | **PASS.** No unsupported employment history appears. |
| Education | CV / `CONTENT.md` | FPT University, Software Engineering, started October 2024; terminal Journey gives expected 2028 | **PASS.** GPA 9.18/10, B2 English and “third-year” are not displayed, so there is no public claim to validate. |
| Book Street | CV/project documentation | Team Lead & Backend Developer, Sep–Nov 2026, five members/11 sprints, 127/188 mappings, 16/18 migrations and 32 project tables | **PASS against owner documentation.** The public repository corroborates React/Spring Boot/PostgreSQL/Redis/Flyway/VNPay architecture, but its README does not independently prove the personal contribution counts. |
| MoonCake | CV/project documentation | Team Lead & Full-stack Java Developer, Oct–Nov 2026, three members, foundational 19-table schema, 14/20 migrations and 64/93 mappings | **PASS against owner documentation.** The public repository corroborates Java/Spring Boot/Thymeleaf/SQL Server/Flyway/VNPay and batch-aware checkout. Its current 25-table schema is later project state and does not contradict the explicitly scoped foundational 19-table contribution. |
| Research | CV / `CONTENT.md` | Research co-author; adaptive beam-search implementation; Accepted for ICIIT 2027 | **PASS.** No published-paper, DOI, author-order or peer-reviewed-result link is claimed. The paper title and detailed metrics remain in private project documentation rather than being strengthened in public copy. |
| NASA Space Apps | CV / `CONTENT.md` | Top 10 Finalist among 54 teams, HCMC, October 2026 | **PASS.** EN/VI scope and date match. |
| Other awards | CV / `CONTENT.md` | SEAL Top 3 Track Finalist; FPT student-research finalist; Top 100 for two consecutive semesters; Academic Excellence for four consecutive semesters | **PASS.** The unnecessary “not an overall third-place award” sentence was removed without broadening the Top 3 Track claim. |
| Certifications | CV / `CONTENT.md` | Michigan UX Research and Design, Oct 2026; Duke & UC San Diego OOP in Java, Mar 2026 | **PASS against owner-provided facts.** Public credential URLs are still missing. |
| Technical skills | CV/project docs and P5 owner confirmation | Terminal lists Java, SQL, Python, TypeScript, JavaScript, Spring modules, React, Thymeleaf, data stores and verified tools; visual inventory uses the approved logo-backed subset | **PASS.** No percentages, seniority or professional proficiency levels are asserted. |

### Confirmed content changes

- `messages/en.json`: SEAL terminal context is now `FPT University · 2025.`; the archived Journey research detail now states only acceptance at ICIIT 2027.
- `messages/vi.json`: equivalent Vietnamese corrections.
- No active content was added from inference. No email address, CV, publication link, repository link or credential URL was invented.

### Archived and intentionally inactive copy

The legacy `Hero`, Journey photo journal, capability pillars and cinematic namespaces remain for historical recovery but are not mounted by the active homepage. They include unavailable-CTA strings and development-era labels that are serialized with the locale messages but are not visible in `document.body.innerText`. They are not active content defects and were not deleted.

## EN/VI consistency review

- Recursive locale-key audit: **515 EN / 515 VI**, zero missing keys and zero type mismatches.
- Actual terminal interaction: all six public information commands produced localized output. Technical product names remain untranslated by design.
- Actual homepage review: no visible “Not yet published,” unavailable CV/project message, project-poster disclosure or defensive SEAL wording in either locale.
- Case-study disclosure: EN `Conceptual artwork, not a product screenshot`; VI `Minh họa ý tưởng, không phải ảnh chụp sản phẩm`. This appears only inside each case study and accurately distinguishes the approved artwork from real product evidence.
- Both project routes returned localized titles, headings, disclosure copy and next-project links with no broken decoded image.

## Project credibility review

### Repository destinations

The portfolio currently exposes no project-repository buttons. The following public repositories were found on the owner's verified GitHub profile and returned HTTP 200:

- Book Street candidate: `https://github.com/YingKai0621/bookstreet-event-management`
- MoonCake candidate: `https://github.com/YingKai0621/mooncakes_E-Commerce`

Their earlier clone slugs redirect to these current repository pages. They are credible candidates, but `docs/CONTENT.md` still records repository URLs as owner-confirmation pending. Do not add them to the public case studies until the owner explicitly confirms that these are the desired portfolio destinations and that the repositories are sanitized for public review.

### Description and architecture evidence

- Book Street's public README supports a React/TypeScript frontend, Spring Boot modular monolith, PostgreSQL, Redis sessions, Flyway V1–V18, Docker and VNPay. The portfolio's narrower reservation/payment concurrency summary is compatible with it.
- MoonCake's public README supports Java 21, Spring Boot, Thymeleaf, SQL Server, Flyway V1–V20, VNPay and batch-aware inventory. The current README describes a 25-table evolved schema; the portfolio correctly labels 19 tables as the **foundational schema designed by the owner**, not total current project size.
- Public READMEs describe team-lead/full-stack work at a high level but do not expose a reviewed mapping from commits/files to the portfolio's exact personal contribution counts. Preserve the qualified wording until contribution evidence is assembled.

### Missing evidence

- No real application screenshots are included in the portfolio. The visible project posters are conceptual artwork and are disclosed as such in the case studies.
- No approved architecture diagram, test report, transaction trace or contribution appendix is linked from either case study.
- The research item has no public paper URL, DOI, final author list or author-approved diagram.
- Certification credential URLs are not supplied.

These are credibility opportunities, not permission to create substitute screenshots, metrics or documents.

## Link and contact audit

| Destination | Evidence | Result |
|---|---|---|
| `/en`, `/vi` | Development HTTP 200; localized metadata | **PASS** |
| Four localized case-study routes | Development HTTP 200; localized title, heading, disclosure and next-project route | **PASS** |
| Hero `#work` and `#contact`; skip `#main-content` | Anchors exist in both runtime documents | **PASS** |
| GitHub profile | HTTP 200; profile `YingKai0621` with both candidate repositories visible | **PASS** |
| LinkedIn | Exact approved URL is present in both locales; web tool and command-line client could not connect | **MANUAL CHECK REQUIRED**, not confirmed broken |
| ESO panorama source | HTTP 200; image `eso0932a`, credit `ESO/S. Brunier`, 6000×3000 source record | **PASS** |
| CC BY 4.0 | HTTP 200; official license requires credit, license link and modification notice | **PASS** |
| Email | No public `mailto:` link by design; candidate email remains owner-confirmation pending | **NOT PRESENT / OWNER DECISION** |
| CV download | No public CV asset or link by design | **NOT PRESENT / OWNER MUST SUPPLY SANITIZED CV** |
| Project repositories | Public candidates verified, but not linked from the active portfolio | **OWNER CONFIRMATION REQUIRED** |

The development server returned the localized not-found UI for invalid project slugs, but development HTTP status behavior is not a production-status claim. Production 404/500 status and CDN behavior remain P11 checks.

## Asset provenance and licensing inventory

| Asset family | Runtime/readiness state | Provenance and license assessment |
|---|---|---|
| Hero model | Ignored local file `public/assets/provisional/mecha-full.glb`; development-only loader; production uses the complete CSS/editorial fallback | **BLOCKED FOR PUBLIC DISTRIBUTION.** Public Studio MACACO URL and owner-reported automated email do not establish redistribution, modification or browser-delivery rights. SHA-256 matches `P7_ASSET_PROVENANCE.md`. Because the ignored file lives under `public/`, any local deployment packaging must explicitly exclude it. |
| Hero fallback and hazard band | Code/CSS/WebGL geometry authored in this project | **READY**, independent of the provisional GLB, but the production experience will not contain the robot unless a licensed replacement or written authorization is supplied. |
| Project artwork | Original procedural/code artwork | **READY.** It is not presented as a product screenshot; case-study disclosure is preserved. Real screenshots remain missing. |
| P7 Personal Edition Living Workspace | Owner-supplied Midnight/Morning plates, masks, patches and placement data; 19 active tracked files | **RIGHTS CONFIRMATION REQUIRED.** The package preserves branded Lenovo/AULA hardware and a Black Myth: Wukong wallpaper. The wallpaper's public web-distribution right is unresolved. The superseded `midnight-workspace.webp` also remains publicly addressable but inactive. |
| P8 Beyond the Horizon | Owner-supplied ocean plate, static fallback, water source and 12 synchronized pose/reflection pairs | **RIGHTS CONFIRMATION REQUIRED.** Package integrity and runtime pairing are verified, but its `SOURCES.md` explicitly asks the owner to confirm public distribution rights. |
| P8 Living Cosmos base/entry layers | Owner-supplied atmosphere, transmittance and entry plates | **RIGHTS CONFIRMATION REQUIRED** for the non-ESO artwork layers. They remain visually approved but license evidence is not retained in the repository. |
| P8 celestial panorama | Adapted ESO/S. Brunier equirectangular panorama | **READY WITH ATTRIBUTION.** ESO's official policy places public imagery under CC BY 4.0 unless noted; the live Contact scene visibly says `ESO/S. Brunier (adapted)` and links both source and license. No endorsement is implied. |
| Technology SVGs | 21 used marks plus bundled Devicon MIT license | **READY WITH TRADEMARK CAUTION.** The marks identify technologies and do not imply endorsement. A per-file source manifest would improve auditability because the single license file does not map each logo/version. |
| Fonts | Be Vietnam Pro, Space Grotesk, Cormorant Garamond and JetBrains Mono via `next/font/google` | **READY.** Google Fonts metadata identifies each as OFL; Vietnamese subsets are configured where relevant. Production build/network behavior remains P11. |
| UI icons | `@tabler/icons-react` | **READY.** Installed package declares MIT. |
| Archived Journey photographs | Three local Unsplash images, inactive on the homepage | **DOCUMENTED.** Photographer/source links and stock-not-personal disclosure are in `DESIGN_REFERENCES.md`. They remain publicly addressable only for historical recovery. |
| Dependencies | Runtime packages declare MIT except GSAP's linked Standard no-charge license; TypeScript declares Apache-2.0 | **TECHNICALLY INVENTORIED.** Retain third-party notices and review the current GSAP standard terms before launch; no package has an undeclared license in the installed manifest sample. |

### Public asset footprint

- Tracked: 84 files / 23,075,144 bytes.
- Ignored provisional GLB: 1 file / 2,667,520 bytes.
- Largest tracked groups: Living Cosmos 9,290,816 bytes; Living Workspace 7,251,438 bytes; Beyond the Horizon 3,689,988 bytes; superseded workspace plate 1,423,466 bytes.
- Source ZIPs, GLBs other than the ignored provisional file, MP4 recordings, screenshots and generated audit artifacts are not tracked.

## Production blockers

1. **Hero character rights and packaging — blocking.** Obtain written distribution/modification authorization or replace the GLB with an independently licensed asset. Build from a clean checkout or otherwise prove the ignored file cannot enter the deployment artifact.
2. **P7 artwork/wallpaper rights — blocking.** Retain written permission for the complete Personal Edition package and replace or license the Black Myth: Wukong wallpaper for a public portfolio.
3. **P8 non-ESO artwork rights — blocking.** Retain the supplied package's source/license record and obtain explicit public web-distribution permission for ocean, astronaut, reflection, atmosphere and entry compositions.
4. **Public evidence links — owner input required, not a technical blocker.** Confirm the two repository destinations, supply real screenshots/technical evidence, public credential URLs and a paper/DOI link when available.
5. **Contact/CV publication — owner input required.** Decide whether to publish the candidate email and provide a sanitized CV. The current site remains functional with GitHub and LinkedIn only.

## Final P11 validation backlog

- Playwright/E2E is **SKIPPED BY OWNER DECISION** for P11. Do not install Playwright or browser downloads; retain the same EN/VI route, terminal, project-selection, motion-control, reduced-motion, error-recovery and P7→P8 coverage as explicit manual production checks.
- Run a clean production build from a fresh checkout that does not contain the ignored GLB; inspect the output for restricted media, source maps, secrets and accidental archived assets.
- Verify production HTTP 404/500 behavior, chunk/image/texture failures, Back/Forward, direct anchors, hard refresh, slow/interrupted network and browser restoration.
- Test headed Chrome, Firefox, Safari/iOS and Android hardware, including keyboard, IME, touch, reduced motion, WebGL fallback, hidden-tab recovery and long-session memory/frame pacing.
- Manually open LinkedIn and the owner-confirmed project repositories; check every external link from the deployed origin.
- Resolve and archive the three blocking asset permissions before deployment. Recheck ESO credit visibility at all responsive sizes.
- Validate the sanitized CV, public email choice, credential links, repository sanitization, real screenshots and paper link if supplied.
- Run final accessibility testing with screen readers, zoom/high-contrast modes and keyboard-only navigation.
- Run the production SEO/social-preview, canonical, sitemap, robots and Core Web Vitals checks. Lab values must not be presented as field data.

## Validation results

- Locale key/type parity: **PASS** — 515/515, zero missing/type mismatches.
- Local active routes: **PASS** — EN/VI home and four case-study routes returned development HTTP 200.
- Browser content/link/image review: **PASS** — EN/VI runtime, zero broken decoded images and zero captured runtime/network errors in the sampled loads.
- Terminal content review: **PASS** — six public commands executed through real browser key events in both locales.
- External link probes: **PASS with LinkedIn manual deferral** — GitHub/repositories/Book Street demo/ESO/CC returned 200; LinkedIn rejected or could not establish the automated connection.
- TypeScript: **PASS** — `npm.cmd run typecheck` (`tsc --noEmit`).
- ESLint: **PASS** — `npm.cmd run lint`.
- `git diff --check`: **PASS** — no whitespace error; Git reported only the repository's expected LF→CRLF working-tree notices.
- Playwright/E2E: **SKIPPED BY OWNER DECISION**. Production build and local production validation remain P11 work.

## Changed files

- `messages/en.json`
- `messages/vi.json`
- `docs/P10_4_CONTENT_AND_ASSET_READINESS_REVIEW.md`
- `docs/TASKS.md`
- `docs/DECISIONS.md`

The owner approved P10.4 on 2026-12-19. Its checkpoint may be pushed after the requested restricted-asset and sensitive-content review. Deployment remains unauthorized; P11 is a separate local review gate.
