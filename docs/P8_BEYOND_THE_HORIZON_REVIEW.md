# P8 — Beyond the Horizon review

Status: **implemented / owner-approved / complete**

Date: 2026-12-16

Scope: Contact only; P0–P7 preserved; P9 not started.

## Asset validation

- Supplied archive: `P8-Beyond-the-Horizon-Asset-Pack.zip`.
- Archive SHA-256: `00E613984C2D9F54DDF6C5F3943C00EF21BE78682536E66C83BA4F0A4F404157`.
- Safe extraction audit: 49 ZIP entries; no absolute path or traversal entry.
- Manifest: 42/42 SHA-256 entries passed; zero missing, mismatched or unmanifested files.
- Read in full before integration: `README.md`, `INTEGRATION.md`, `placement.json`, `motion.json`, `SOURCES.md`, `QA.md` and `SHA256SUMS.txt`.
- Dimensions: background/static fallback 1670×941; water source 1670×283; 12 astronaut poses and 12 reflections are 432×372 with alpha.
- Pairing: `pose-00`…`pose-11` map exactly to `reflection-00`…`reflection-11`.
- Placement: astronaut `x=292, y=399, w=360, h=310`; reflection `x=292, y=709, w=360, h=222`; water begins at `y=658`.
- Visual inspection covered the approved composition, desktop/mobile layout references, rest/wave frames, pose sheets and an extracted contact sheet from the supplied 8.2-second preview. At intended size the helmet/body registration stays stable. Minor per-frame suit/lighting variation remains visible but there is no gross whole-body discontinuity requiring concealment or an artificial transform.

Only 27 runtime WebPs (3,689,988 bytes) were copied to `public/assets/contact/beyond-the-horizon/`. Source PNGs, review sheets, preview recordings, package documents and the archive remain outside Git.

## Implemented composition

- Desktop: supplied cinematic horizon artwork, astronaut on the left and localized editorial Contact copy on the right.
- Mobile: copy-first flow followed by the supplied portrait crop; no desktop text is shrunk into the art.
- Typography: existing technical/body system plus a locally loaded Cormorant Garamond editorial Contact heading.
- Links: GitHub `https://github.com/YingKai0621` and LinkedIn `https://linkedin.com/in/duy-luong-909281356/`. No unconfirmed email or social destination was added.
- The supplied static fallback is the first and reduced-motion composition; artwork was not regenerated, recolored or replaced.

## Motion architecture

- The 12-frame sequence and per-frame durations come from the supplied `motion.json`; the wave begins after a short rest and repeats autonomously after a 12-second interval.
- Astronaut and reflection SVG images are updated in the same imperative step, preventing React frame renders and preserving exact pair synchronization.
- Three clipped water bands use restrained transform/opacity motion. Stars twinkle independently; a low-frequency timer activates one short, non-interactive shooting star.
- Assets preload only when Contact approaches the viewport. Intersection Observer, `document.visibilityState`, the localized pause/resume control and reduced-motion preference govern all ongoing motion.
- No Canvas, WebGL, Three.js, GSAP, pinned scrolling, scroll interception or new runtime dependency was introduced.

## Accessibility and responsive review

- Essential heading, description and links remain semantic HTML and are not hidden behind animation.
- Decorative SVG and shooting-star layers are hidden from assistive technology and pointer-inert.
- GitHub/LinkedIn links have localized accessible names and visible keyboard focus.
- The ambient-motion control is a native button with localized pause/resume text.
- `prefers-reduced-motion: reduce` does not preload or mount dynamic frames and presents the approved static fallback.
- Desktop and mobile captures had matching viewport/document widths: 1440/1440 and 390/390; no document-level horizontal overflow.

## Evidence

Evidence is intentionally Git-ignored under `artifacts/p8-beyond-horizon/`.

- Desktop EN: `final/desktop-en.png`
- Desktop VI: `final/desktop-vi.png`
- Mobile EN: `final/mobile-en.png`
- Mobile VI: `final/mobile-vi.png`
- Reduced motion: `final/reduced-motion.png`
- Interaction/offscreen audit: `final/interaction-audit-r2.png.json`
- Minimum 30-second autonomous recording: `p8-autonomous-30s.mp4` (30.000 seconds, 1440×900, 180 sampled frames)
- Recording contact sheet: `p8-autonomous-contact-sheet.jpg`
- Recording audit: 12 unique poses, zero pose/reflection ID mismatches, 17 meteor-active sampled frames.

## Validation

- TypeScript: **PASS** — `npm.cmd run typecheck` (`tsc --noEmit`).
- ESLint: **PASS** — `npm.cmd run lint`.
- `git diff --check`: **PASS** (line-ending conversion notices only).
- Clean Chrome/CDP: EN/VI desktop/mobile, reduced motion, wave frame, meteor frame, pause/resume, offscreen exit/return and hidden-tab pause checked; no sampled Next issue or runtime exception.
- External destinations: GitHub returned HTTP 200. LinkedIn returned its automated-client anti-bot status 999, so the exact approved profile `href` was verified in both locales but owner/manual navigation remains the meaningful availability check.
- Playwright: **DEFERRED to P11**, not failed.
- Production build: not run; not necessary for this scoped visual phase.

## Known limitations and deferred validation

- Browser automation is review evidence, not a real-device GPU/battery or assistive-technology lab.
- LinkedIn blocks the command-line availability probe (HTTP 999); the page preserves the previously approved exact profile URL, but it should be opened manually during owner review.
- The sequence has minor source-frame suit/lighting variation; it is disclosed rather than hidden with whole-body movement or excessive effects.
- Package `SOURCES.md` requests confirmation of public distribution rights before deployment. P8 does not deploy or publish the site.
- The owner approved the completed P8 experience on 2026-12-18. These limitations remain deployment and later validation follow-ups; P9 has not started.
