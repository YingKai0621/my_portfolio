# P11 — Production build, SEO and final validation review

Date: 2026-12-19

Status: **OWNER APPROVED / COMPLETE — 2026-12-19**

Baseline synchronized before P11: `c03d644986c4cf80861c1f0dcf9db1963aa3ce22` (`main` = `origin/main`)

Deployment: **NOT AUTHORIZED / TECHNICALLY PREPARED**

> **2026-12-19 Hero parity addendum:** The owner completed asset permission checks independently and removed them from this task's scope. The subsequent technical checkpoint packages the approved GLB, enables the existing scene in production and validates development/production parity. See `P11_HERO_PRODUCTION_PARITY_REVIEW.md`. Statements below about the original ignored provisional asset describe the P11 baseline at the time of that review and are superseded for the active production Hero.

## Executive summary

- The approved P10.4 checkpoint and its preceding `41ca435` content audit were reviewed for restricted media and sensitive content, then pushed without force. `main` and `origin/main` matched at `c03d644` before P11 began.
- The actual Next.js 16.4.6 production build completed successfully. The built application was started with `next start` and validated at `http://127.0.0.1:3100` in Chrome 159 without Playwright.
- Localized canonical links, hreflang, robots, sitemap, generated Open Graph/Twitter images, favicon discovery and conservative Person/WebSite/CreativeWork structured data are implemented. A real public domain was not invented; `SITE_URL` is required before deployment.
- A confirmed production HTTP defect was fixed: the locale-root loading boundary caused streamed invalid routes and controlled errors to return HTTP 200. Moving the localized loading UI to the project segment restored genuine 404 and 500 responses.
- Twelve EN/VI responsive homepage samples, all public case-study routes, terminal interactions, project selection, technology controls, P7/P8 animation paths, reduced motion, direct anchors, refresh paths and controlled recovery were exercised against the production server.
- Of the three P10.3 resilience deferrals, production-level 500 recovery and attributable hydration-failure recovery now pass. Native hidden-tab foreground recovery remains **DEFERRED / NOT CONFIRMED** because neither CDP target activation nor attempted OS tab switching changed `document.visibilityState` in the available test session.
- The owner subsequently completed asset-related checks independently. The approved Hero GLB is now tracked at a content-addressed production URL; the legacy ignored provisional URL remains blocked.
- Playwright/E2E is **SKIPPED BY OWNER DECISION**. No Playwright dependency, browser or configuration was installed.

## Scope and implementation

P11 changed production infrastructure only. Approved compositions, copy, camera choreography, animation systems, terminal architecture and section order were preserved.

### SEO and production additions

- `src/lib/site-metadata.ts`: validates the optional server-side canonical origin, builds localized paths/alternates and owns conservative structured data.
- `src/components/system/json-ld.tsx`: safely serializes JSON-LD and escapes `<`.
- `src/app/robots.ts`: permits the public site and excludes internal design/recovery routes.
- `src/app/sitemap.ts`: publishes only EN/VI home and the four active localized case-study URLs when a real `SITE_URL` exists.
- `src/app/[locale]/opengraph-image.tsx` and `twitter-image.tsx`: generate an original 1200×630 Glacial Precision social image.
- `src/app/[locale]/layout.tsx`: localized canonical, hreflang, Open Graph, Twitter, author, robots and Person/WebSite JSON-LD.
- `src/app/[locale]/projects/[slug]/page.tsx`: localized case-study metadata, generated 1200×630 social-image inheritance and accurate CreativeWork JSON-LD.
- `src/proxy.ts`: blocks the obsolete `/assets/provisional/*` namespace in production.
- Hero parity addendum: `next.config.ts` gives the hashed approved GLB immutable caching, while the existing client island loads the same scene after hydration in development and production.
- `.env.example`: documents `SITE_URL` without supplying or implying a production domain.

The implementation follows the current Next.js metadata conventions for [metadata generation](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [robots](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots), [sitemap](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap), [generated social images](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image) and [JSON-LD](https://nextjs.org/docs/app/guides/json-ld).

### Production recovery correction

- Removed the loading boundary from the locale root.
- Preserved the same localized loading UI at `src/app/[locale]/projects/loading.tsx`.
- Added a server-only `P11_VALIDATION_MODE=1` path for controlled local recovery tests.
- Ordinary production without that variable returns 404 for `recovery-test-internal`; the diagnostic route is not public by default.
- The route error retry switches a controlled server fault to its ready state with a normal replacement navigation. Ordinary application errors continue to use Next's `reset()` behavior.

## Build and static validation

Environment:

- Windows / PowerShell
- Node.js `v24.19.0`
- npm `11.17.0`
- Next.js `16.4.6`, React `19.3.1`, TypeScript `5.9.3`
- Chrome `159.0.8154.108`
- Local production origin used only for validation: `http://127.0.0.1:3100`

Commands and actual results:

| Check | Result | Evidence |
|---|---|---|
| `npm.cmd run typecheck` | **PASS** | TypeScript completed with no diagnostic. |
| `npm.cmd run lint` | **PASS** | ESLint completed with no diagnostic. |
| `SITE_URL=http://127.0.0.1:3100 P11_VALIDATION_MODE=1 npm.cmd run build` | **PASS** | Final build after the provisional-asset guard: Next compiled in 1.164s, type checking completed in 4.9s and 15 static pages generated in 1.158s. |
| `npm.cmd run start -- -p 3100` | **PASS** | Production server started and served the built output. |
| `git diff --check` | **PASS** | No whitespace error. |
| Playwright/E2E | **SKIPPED BY OWNER DECISION** | Not installed or executed. |

No dependency or lockfile change was required.

## Production route and HTTP validation

| Route/state | Result | Status or observation |
|---|---|---|
| `/` | **PASS** | HTTP 307 to `/en`. |
| `/en`, `/vi` | **PASS** | HTTP 200; correct `lang`, localized title/description and seven active sections. |
| Four localized Book Street/MoonCake case studies | **PASS** | HTTP 200; localized metadata and CreativeWork JSON-LD. |
| Invalid EN/VI route | **PASS** | HTTP 404 with localized recovery UI. |
| Invalid project slug | **PASS** | HTTP 404, not a soft 200. |
| Unsupported locale | **PASS** | Redirects to the default-locale path, which resolves through localized not-found behavior. |
| `/en/design-system`, `/vi/design-system` in production | **PASS** | HTTP 404; internal preview is not exposed. |
| Controlled route error | **PASS** | HTTP 500 with localized error boundary; Try Again reached the ready state. |
| Internal recovery route without `P11_VALIDATION_MODE` | **PASS** | Separate production server returned HTTP 404. |
| `/assets/provisional/mecha-full.glb` in production | **PASS after correction** | Initial audit returned HTTP 200 from the ignored local `public/` file; the final production server returns HTTP 404 through the proxy guard. |
| `/robots.txt`, `/sitemap.xml`, `/icon.svg` | **PASS** | HTTP 200 in configured local production. |
| EN/VI Open Graph and Twitter images | **PASS** | HTTP 200; generated image is 1200×630 and visually inspected. |

The initial root loading boundary made invalid routes and controlled server faults respond with HTTP 200 after streaming began. This was a confirmed application defect, not a test artifact. Narrowing the boundary to `/projects` fixed the status codes.

## Responsive and visual validation

Chrome production samples used both locales at 320, 390, 768, 1024, 1440 and 1920px. Every sample had:

- correct locale and H1;
- no document-level horizontal overflow;
- no failed decoded image;
- all seven active sections (`home`, `about`, `work`, `expertise`, `experience`, `playground`, `contact`);
- canonical and EN/VI/x-default alternate links;
- Person and WebSite structured data when `SITE_URL` was configured.

| Width | EN | VI | Notes |
|---:|---|---|---|
| 320 | **PASS** | **PASS** | Compact Hero and native flow remained readable. |
| 390 | **PASS** | **PASS** | Mobile fallback had no horizontal overflow. |
| 768 | **PASS** | **PASS** | Tablet layout retained section order and controls. |
| 1024 | **PASS** | **PASS** | P7/P8 breakpoint behavior remained stable. |
| 1440 | **PASS** | **PASS** | Full desktop animation path enabled. |
| 1920 | **PASS** | **PASS** | Wide composition remained bounded. |

Visually inspected evidence:

- `artifacts/p11-production/home-en-1440x900.png`
- `artifacts/p11-production/home-vi-390x844.png`
- `artifacts/p11-production/terminal-en-production.png`
- `artifacts/p11-production/contact-cosmos-production.png`
- `artifacts/p11-production/contact-vi-reduced-motion-390x844.png`
- `artifacts/p11-production/production-500-route-error.png`
- `artifacts/p11-production/opengraph-en.png`

These files are ignored validation artifacts and are not included in the commit.

## Functional and animation validation

| System | Status | Actual production observation |
|---|---|---|
| Hero | **PASS** | Correct static identity and responsive composition survived normal and cache-bypass reload with no overflow or browser error. |
| CTA and native anchors | **PASS** | Public section destinations and direct Contact path remained usable. |
| Project Exhibition | **PASS** | Clicking MoonCake updated active index, case-study URL, role and technology list; transition settled without race. |
| Technology marquee | **PASS** | Duplicate loop content remained `aria-hidden`; pause changed state and accessible name. |
| Icon Cloud | **PASS** | Loaded, ArrowRight changed Java to Python and pause changed to Resume. |
| P7 terminal typing | **PASS** | Physical CDP key input entered `whoami`; Enter executed once, cleared input and did not navigate. |
| P7 terminal alternatives | **PASS** | Execute button and suggestion each produced output; ArrowUp restored history; Tab completed `proj` to `projects`. |
| P7 refresh | **PASS** | Normal and cache-bypass reload preserved route and near-identical scroll position; terminal remounted enabled. Draft reset is expected because history is not persisted across document reload. |
| P7 ambience | **PASS** | Assets ready and autonomous state running when visible; paused offscreen. |
| P8 Starlight | **PASS** | Midnight forward samples `0.000 → 0.145 → 0.378 → 0.618 → 0.854`; reverse samples `0.880 → 0.655 → 0.417 → 0.180 → 0.000`. Fast direction change remained bounded. |
| P8 reload | **PASS with browser restoration note** | Normal/cache-bypass reload restored a valid Midnight transition state and scroll location; the browser adjusted the exact saved scroll coordinate while keeping the sequence usable. |
| P8 Morning branch | **PASS** | Workspace command selected Morning and the transition reported the Morning branch in both travel directions. |
| Living Cosmos | **PASS** | Assets and renderer reached ready/settled; astronaut and reflection both used pose `08`; reported frame P95 was 6.20ms in the sampled scene. |
| Pause/resume | **PASS** | Cosmos time remained exactly fixed while paused and advanced after resume. |
| Offscreen lifecycle | **PASS** | Hero, Playground and Contact all reported paused when outside their active region. |
| Reduced motion | **PASS** | VI mobile reported reduced motion, bypassed Starlight, retained terminal/content and had no overflow. |
| Mobile fallback | **PASS** | Starlight disabled intentionally; direct Contact remained available. |
| Back/Forward | **PASS** | Home → project → Back → Forward restored the expected URLs and H1s. |
| Repeated resize/input | **PASS** | Seven width changes had zero overflow; 14 rapid project selections settled on the requested MoonCake state with no exception. |
| IME on a physical OS keyboard | **NOT REPRODUCED IN THIS ENVIRONMENT** | Existing composition guards remain; no unsupported PASS is claimed. |

Normal functional runs contained zero unexpected console errors, JavaScript exceptions or network failures. The controlled error run emitted the expected React/route diagnostics only.

## Resilience and failure handling

### P10.3 deferred scenarios revisited

| Scenario | P11 result | Evidence and limitation |
|---|---|---|
| Production-level 500 recovery | **PASS** | Controlled server throw returned HTTP 500, rendered the localized route boundary and recovered through Try Again. Ordinary production keeps the fault route at 404. This validates the route boundary, not an infrastructure/CDN 500 page. |
| Attributable hydration failure | **PASS** | A pre-hydration DOM mutation produced React error `#418`; React replaced the mismatch, restored `LUONG KHUONG DUY.`, retained `<main>` and mounted interactive CTA content. |
| Native hidden-tab foreground recovery | **DEFERRED / NOT CONFIRMED** | Chrome was headed, but CDP target activation and the attempted OS tab switch never changed `document.visibilityState` from `visible`. Source listeners and inactive-target clock behavior are not substituted for a native visibility event. Owner/manual OS-tab verification remains required. |

### Additional controlled failures

| Fault | Result | Observation |
|---|---|---|
| P7 ambient plate failure | **PASS** | `assetsReady=false`; approved 1671px static artwork remained complete and terminal input stayed enabled. |
| P8 celestial texture failure | **PASS** | Renderer state became `error`; static 4096px fallback, heading and both contact links remained usable. |
| All JavaScript chunks blocked | **PASS for static-content resilience** | Server HTML retained H1, main and two Hero CTAs. Interactivity was unavailable as expected without JavaScript. |
| Slow 350ms / 64KiB/s route transition | **PASS with loading-observation limitation** | Project navigation completed in 1086ms with correct final H1 and no error/overflow. The short transition did not expose the loading UI in the sampled cache/static conditions, so visual loading timing remains **INCONCLUSIVE**, not claimed as observed. |
| Repeated resizing | **PASS** | No overflow at 320–1920px and active project state remained stable. |
| Rapid selection | **PASS** | No overlapping-transition exception; final state matched the last explicit selection. |

Evidence:

- `artifacts/p11-production/resilience-validation.json`
- `artifacts/p11-production/controlled-hydration-recovery.png`
- `artifacts/p11-production/cosmos-texture-failure-fallback.png`
- `artifacts/p11-production/javascript-chunk-failure-static-html.png`
- `artifacts/p11-production/reload-validation.json`
- `artifacts/p11-production/headed-physical-tab-validation.json`

## Local production performance observations

This is a single local lab sample on loopback at 1440×900 in Chrome 159, not field Core Web Vitals and not a representative mobile/network benchmark.

| Measurement | Observed value |
|---|---:|
| Server response start | 17.8ms |
| DOMContentLoaded | 50.0ms |
| Load event end | 251.2ms |
| LCP | 228ms |
| CLS | 0 |
| Long tasks over 50ms | 1 |
| Longest task | 124ms |
| Maximum measured interaction event duration | 24ms |
| Resource requests | 50 |
| Transfer bytes | 2,031,305 |
| Decoded resource bytes | 3,247,442 |
| JavaScript requests / transfer | 17 / 409,815 bytes |
| Used / total JS heap at sample | 8,431,352 / 10,340,048 bytes |

The 24ms value is an Event Timing observation, **not field INP**. No CrUX/real-user field data exists. GPU memory could not be measured reliably through this environment. Physical low-power/mobile/high-DPI performance remains an owner-device check.

## SEO readiness

| Item | Status | Notes |
|---|---|---|
| Localized titles/descriptions | **PASS** | Existing EN/VI Metadata content is emitted per route. |
| Canonical URL | **PASS when `SITE_URL` is configured** | Local validation resolved absolute canonical URLs. No production origin is guessed. |
| hreflang | **PASS** | `en`, `vi` and `x-default` emitted on homes and case studies. |
| Sitemap | **PASS when `SITE_URL` is configured** | Six active URLs only; localized alternates included. Empty without a confirmed origin. |
| robots.txt | **PASS** | Public content allowed; design-system and recovery-test paths disallowed; host/sitemap included only with a configured origin. |
| Favicon | **PASS** | Existing `src/app/icon.svg` served successfully. |
| Open Graph/Twitter | **PASS** | Localized title/description and generated 1200×630 image; visual output inspected. |
| Structured data | **PASS** | Person, WebSite and CreativeWork JSON parse successfully; claims are limited to approved identity, affiliation, skills and project summaries. |
| Social image accessibility text | **PASS with limitation** | Image alt identifies the owner and portfolio; the graphic's internal supporting text is English in both locale variants. |
| Public production domain | **BLOCKED / OWNER INPUT** | Set `SITE_URL` to the final HTTPS origin before any deployment. A build/run without it produced the expected Next `metadataBase` warning. |

## Repository and asset-publication audit

The approved P10.4 commit `41ca435` and closeout `c03d644` contain documentation/message changes only. No GLB, recording, archive, credential, environment secret or private key entered those commits. Full tracked-history filename scanning found no `.glb`, `.gltf`, `.mp4`, `.mov`, `.zip`, `.7z`, `.pem`, `.key`, `.p12`, `.pfx` or `.env` object. No public client source map was emitted under `.next/static`.

| Asset group | Public Git state | Size in current checkout | Readiness |
|---|---|---:|---|
| Approved Hero GLB | Tracked at `public/assets/hero/mecha-aa69672c.glb`; legacy provisional path still ignored/blocked | 2.54MiB | **TECHNICALLY READY.** Valid self-contained GLB, exact hash/length verified, production HTTP 200 and visual parity confirmed. |
| P7 Living Workspace | 19 files tracked since `69ca9fc` | 6.92MiB | **TECHNICALLY READY.** Owner completed permission checks independently; no legal audit is asserted here. |
| P8 Beyond the Horizon | 27 files tracked since `ef7fcc7` | 3.52MiB | **TECHNICALLY READY.** Owner completed permission checks independently; no legal audit is asserted here. |
| P8 Living Cosmos | 8 files tracked since `10fa325` | 8.86MiB | **TECHNICALLY READY.** Owner completed permission checks independently; no legal audit is asserted here. |
| ESO/S. Brunier celestial panorama | Tracked with visible runtime credit | Included above | **READY WITH ATTRIBUTION** under the retained CC BY 4.0 source/license links and adaptation notice. |

The P7/P8 files are already on `origin/main`. The Hero parity checkpoint does not rewrite history and does not expose the obsolete provisional path.

## Remaining deployment blockers and owner checks

1. Supply the final HTTPS production origin and set `SITE_URL` during build/runtime.
2. Confirm the desired public project repository destinations and repository sanitization before adding links.
3. Supply credential links, paper/DOI link, real project screenshots/evidence, sanitized CV and public email only if the owner wants them published.
4. Perform native OS tab-background/foreground recovery and physical IME entry on an owner browser/device.
5. Review physical mobile, low-power and high-DPI frame pacing. Local lab results are not field performance.

## Final gate

The owner approved P11 on 2026-12-19. Asset permission checks are owner-managed and outside the Hero parity task. No public deployment was performed and no domain was invented. Final technical deployment and physical-device gates are maintained in `DEPLOYMENT_CHECKLIST.md`.
