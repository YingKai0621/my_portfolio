# Deployment approval checklist

Date: 2026-12-19

Status: **TECHNICALLY PREPARED — OWNER DEPLOYMENT APPROVAL PENDING**

This checklist prepares the owner-approved P11 checkpoint for a future deployment. It does not authorize a public release, domain purchase or asset publication.

## 1. Reproducible source and build

- [x] `main` contains the owner-approved P11 implementation.
- [x] Playwright is **SKIPPED BY OWNER DECISION** and is not a project dependency.
- [x] A detached clean Git worktree excludes ignored workspace files.
- [x] `npm ci` installs from `package-lock.json` without changing the checkout.
- [x] TypeScript, ESLint, production build and `git diff --check` pass from the committed source.
- [x] Current npm audit findings are resolved through compatible dev-only transitive lockfile updates.
- [ ] Configure the hosting provider to use the committed Node/npm lockfile and the documented `npm run build` / `npm run start` commands.
- [ ] Confirm the host's Node version satisfies Next.js 16.4.6 and the repository's tested Node 24 environment.

## 2. Canonical origin, HTTPS and environment

- [ ] Select the hosting provider.
- [ ] Supply the final public HTTPS origin as `SITE_URL` without a path, credentials, query or fragment.
- [ ] Do **not** set `P11_VALIDATION_MODE` in production.
- [ ] Configure DNS only after owner deployment approval.
- [ ] Verify the issued TLS certificate, HTTP-to-HTTPS redirect and canonical host redirect.
- [ ] Confirm environment variables are server-side and no secret is exposed through `NEXT_PUBLIC_*`.
- [ ] Rebuild after setting `SITE_URL`; metadata routes are statically generated from the build environment.

## 3. Asset release gate

- [x] Package the owner-approved Hero GLB at `/assets/hero/mecha-aa69672c.glb` and include it in clean deployment artifacts.
- [x] Verify the production Hero loads the approved 3D robot while retaining the complete static fallback.
- [x] Verify the GLB is self-contained: all 12 images and both buffers are embedded; no adjacent runtime files are required.
- [x] `/assets/provisional/*` returns HTTP 404 in production.
- [x] Owner completed the P7/P8 asset permission review independently; that audit is outside this technical checkpoint.
- [x] Preserve visible ESO/S. Brunier adaptation credit plus source and CC BY 4.0 license links.
- [x] Review the reproducible deployment artifact: approved Hero GLB is present, legacy provisional path is absent and P7/P8 production assets remain present.

The approved Hero asset is content-addressed by its SHA-256 prefix, is 2,667,520 bytes (2.54 MiB), and receives an immutable one-year cache header. Its full SHA-256 is `AA69672CF29A4ABAA1BC354AB79FFF1848A1CF8A9909A37F3A64C2F231A3D8F5`. The legacy ignored file remains excluded from the deployment artifact.

## 4. Production route and application smoke test

- [ ] Verify `/` redirects to `/en` on the real origin.
- [ ] Verify `/en` and `/vi` return HTTP 200 and the correct `lang` value.
- [ ] Verify all four localized case-study routes return HTTP 200.
- [ ] Verify invalid routes and project slugs return localized HTTP 404 pages.
- [ ] Verify a controlled staging fault reaches the localized route error boundary; do not expose the internal validation route publicly.
- [ ] Verify Back/Forward, hard refresh, direct `#playground` and direct `#contact` navigation.
- [ ] Verify Hero CTAs, project selector/Burn transition, technology marquee and Icon Cloud controls.
- [ ] Verify the Hero GLB returns HTTP 200 with `model/gltf-binary`, immutable caching and the expected checksum.
- [ ] Verify terminal typing, Enter, execute button, suggestions, history, completion and localized responses.
- [ ] Verify P7 Midnight/Morning ambience and pause/resume.
- [ ] Verify P8 Through the Starlight in both directions and Living Cosmos ocean, sky, aurora, astronaut/reflection and pause/resume.
- [ ] Verify renderer/static fallbacks by blocking representative image/texture requests on staging.

## 5. SEO and public discovery

- [ ] Inspect EN/VI `<title>` and descriptions on the real host.
- [ ] Verify absolute canonical URLs use the final HTTPS origin.
- [ ] Verify `hreflang="en"`, `hreflang="vi"` and `hreflang="x-default"` on home and case-study routes.
- [ ] Verify `/sitemap.xml` contains only the six active localized URLs with the final origin.
- [ ] Verify `/robots.txt` references the final sitemap and excludes internal design/recovery routes.
- [ ] Verify `/icon.svg`, EN/VI Open Graph images and Twitter images return HTTP 200.
- [ ] Validate Person, WebSite and CreativeWork JSON-LD with a current structured-data validator.
- [ ] Use social sharing debuggers after the host is public; local URLs cannot prove crawler access or cache behavior.
- [ ] Submit the sitemap only after owner approval and the rights gate has passed.

## 6. Physical-device and browser smoke test

- [ ] iOS Safari: 390px-class viewport, touch, reduced motion and orientation change.
- [ ] Android Chrome: 360/390px-class viewport, touch and renderer fallback.
- [ ] Desktop Chrome, Edge, Firefox and Safari where available.
- [ ] Native tab background/foreground recovery for P7 and P8.
- [ ] Physical IME composition and Enter behavior in the terminal.
- [ ] Keyboard-only traversal, visible focus, skip link and motion controls.
- [ ] 200% zoom and high-contrast/forced-colors review where supported.
- [ ] Slow-network cold load and refresh during Hero, terminal input and Starlight transition.
- [ ] At least ten minutes of P7/P8 runtime to observe frame pacing, memory growth and WebGL recovery on representative hardware.

## 7. Final approval record

- [ ] Owner supplies or approves all required asset licenses.
- [ ] Owner approves the final public domain and hosting provider.
- [ ] Owner reviews the staging URL on desktop and mobile.
- [ ] Record the deployment commit SHA, build ID, host, `SITE_URL` and validation date.
- [ ] Create a rollback point before release.
- [ ] Obtain explicit owner authorization to deploy publicly.

Until the hosting, final HTTPS origin, physical-device smoke test and explicit approval items are resolved, the correct state is **deployment technically prepared, public release withheld**.
