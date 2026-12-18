# P10.3-R1 — Error Recovery Review

Status: **owner approved / complete**
Date: 2026-12-18  
Scope: localized App Router recovery only  
Push: **authorized for the P10.3 closeout** · Deploy: **not performed**

## Outcome

The two confirmed P10.3 runtime-resilience failures are closed in the development environment:

- Localized route errors now render a recoverable `error.tsx` surface with Try Again and Return Home actions.
- Root-layout failures now render a self-contained `global-error.tsx` document that remains usable without the locale layout.
- Unknown routes and invalid project slugs now render localized `not-found.tsx` content.
- Route transitions now have a lightweight localized `loading.tsx` fallback with a native indeterminate progress element.

No approved portfolio section, animation system, terminal behavior or cinematic choreography was changed.

## Boundary placement

- `src/app/[locale]/error.tsx`: catches recoverable errors below the locale layout; `reset()` retries only that boundary.
- `src/app/global-error.tsx`: replaces the root document when the locale layout fails; retry performs a full document reload because a controlled root-layout test proved that boundary reset alone did not recover the root document.
- `src/app/[locale]/not-found.tsx`: supplies EN/VI missing-route content and locale-correct Home navigation.
- `src/app/[locale]/loading.tsx`: provides the locale segment's streamed loading fallback.
- `src/app/[locale]/[...rest]/page.tsx`: routes unsupported localized paths through the custom not-found boundary.
- `src/app/[locale]/recovery-test-internal/`: development-only controlled route fault. Production requests call `notFound()`; no debug error route is exposed as working production behavior.

The shared `RecoveryState` uses semantic `main`, `section`, heading, native link/button controls and a native `<progress>` element. The route styles reuse the dark Hero treatment with a restrained lime recovery accent, visible `:focus-visible` outlines and a compact mobile layout.

## Validation environment and method

Chrome 159 was exercised through the Chrome DevTools Protocol against the existing Next.js 16.4.6 development server at `127.0.0.1:3000`. Browser profiles were temporary and extension-disabled. Playwright was not installed or run.

The locale error was triggered by a development-only client component and cleared through a token in session storage before `reset()`. The root boundary was triggered with a temporary cookie-gated throw in the locale layout; the cookie was deleted before activating Try Again. The temporary root fault code was removed immediately after evidence capture and is absent from the final source.

The loading fallback was held under 900ms request latency and 16KiB/s transfer while client script execution was paused, then the network and script execution were restored. No artificial application delay was added.

## Validation matrix

| Check | Status | Observed evidence |
|---|---|---|
| EN unknown route | **PASS** | `/en/not-a-route` rendered “This route drifted beyond the map.”, a noindex meta value, locale-correct Home link and zero overflow at 1440×900. |
| VI invalid project slug | **PASS** | `/vi/projects/not-a-project` rendered the Vietnamese recovery surface at 390×844 with zero overflow. |
| Invalid locale | **PASS** | `/xx` normalized to `/en/xx`, rendered the EN recovery surface and did not loop. |
| Direct navigation and hard refresh | **PASS** | Fresh and cache-bypassing reloads of `/en/not-a-route` retained the custom recovery page. |
| Back/Forward | **PASS** | EN Home → invalid route → Back → Forward restored the correct URL and H1 in each direction. |
| Locale route error | **PASS** | Controlled EN fault rendered the route boundary; keyboard activation of Try Again cleared the fault and rendered “Recovery completed.” without changing the URL. |
| Root/global error | **PASS** | Controlled VI layout fault rendered the self-contained global fallback; after removing the injected cause, keyboard activation of Try Again reloaded `/vi` to the homepage. |
| Loading fallback | **PASS** | Throttled VI route displayed the localized H1 and a named native progress element, then completed after restoring normal conditions. |
| Keyboard access | **PASS** | Return Home was activated with Enter; Try Again was activated with Space on a focused native button. Both surfaces expose visible focus outlines. |
| Responsive layout | **PASS** | Desktop EN and mobile VI evidence reported `scrollWidth - clientWidth = 0`. |
| Sensitive error disclosure | **PASS** | Application fallbacks do not render error messages, stack traces, digests or internal paths. The development overlay remains separate and appears only during intentionally injected dev faults. |
| P7 terminal regression | **PASS** | Reused targeted P10.3 run executed actual terminal typing/Enter; input remained enabled, output rendered and no navigation occurred. |
| P8 transition regression | **PASS** | Rapid deterministic Starlight direction changes settled to the latest geometry-derived progress without exceptions. |
| Production-level 500 response | **DEFERRED** | Development overlays and streamed status codes are not production 500 evidence. Validate against the P11 production server. |
| Reliable hydration fault injection | **DEFERRED** | The existing response-rewrite probe does not provide attributable React hydration-failure evidence. |
| Native hidden-tab foreground recovery | **DEFERRED** | The headless browser cannot honestly reproduce a real user returning to a headed background tab. |

## HTTP-status limitation

The development server returned a streamed 200 response for the custom not-found surfaces because the locale loading boundary flushed before `notFound()` resolved. The document included `robots=noindex` and the correct recovery content. This review does not claim a production 404 status; production status and headers remain a P11 validation item.

## Evidence

Git-ignored evidence is stored under `artifacts/p10-3-r1/`:

- `evidence/not-found-en-1440x900.png`
- `evidence/not-found-project-vi-390x844.png`
- `evidence/route-error-en-1440x900.png`
- `evidence/route-error-recovered-en-1440x900.png`
- `evidence/loading-vi-1440x900.png`
- `evidence/global-error-vi-1440x900.png`
- `recovery-validation.json`
- `global-error-validation.json`
- `history-validation.json`

The global-error screenshot intentionally removes only the Next.js development overlay from the capture after recording the actual fallback DOM. This exposes the application recovery surface for review; it does not hide or reinterpret the controlled development error.

## Validation commands

- `npm.cmd run typecheck`: **PASS**.
- `npm.cmd run lint`: **PASS**, zero warnings.
- `git diff --check`: **PASS**.
- Playwright/E2E: **DEFERRED to P11**, not failed.
- Production build and production HTTP validation: **DEFERRED to P11**.

## Remaining limitations

1. The production HTTP status, cache headers and root-level 500 response cannot be inferred from the development server.
2. Next.js' development issue badge is expected during controlled error injection; ordinary navigation and the final regression run must remain issue-free.
3. The development-only recovery route exists solely for deterministic boundary validation and returns not-found in production.

## Stop gate

P10.3-R1 was owner-approved on 2026-12-18 and closes the two confirmed recovery gaps. Its checkpoint is preserved with the other P10.3 commits for remote synchronization. No deployment was performed.
