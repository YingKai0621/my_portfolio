# Simplified Cinematic Hero Review

## Review boundary

This checkpoint replaces the extended pinned MACACO-style production sequence with one immediately accessible cinematic Hero and the normal portfolio document flow. The historical H2/H3 source, review documents and Git checkpoints remain preserved. No later cinematic phase was implemented or deleted.

Preview URLs while the local development server is running:

- English: `http://localhost:3000/en`
- Vietnamese: `http://localhost:3000/vi`

## What was reused

- The approved H3.1.1 central three-quarter S01 camera and dominant upper-body crop.
- The authored `idle@0.48s` base pose and deterministic S01 ambient sampler.
- The H3.1.4-R1 Assertive awakening sampler: approximately `-9°` dormant head pitch to `+3°` alert pitch.
- The Spectral graphite armor treatment, acid-green emissive hierarchy, violet reflections, Dense atmosphere, industrial stripe and restrained S01 HUD groups.
- Existing bilingual content, locale routing, About, Selected Works, case studies, Technical Expertise and verified personal/project facts.

## What left the production path

The homepage no longer mounts `GlacialCinematic`, `Journey`, ScrollTrigger pinning, scroll-controlled initialization/awakening, pullback, ascent, iridescent transformation, aura, hard cuts, landing, screen shake, afterimages or cinematic About transitions. Those modules remain recoverable in source and Git history, but the lightweight Hero runtime does not initialize their timeline or post-processing chain.

The active page order is now Hero, About, Selected Works, Technical Expertise/Research, Experience & Achievements and Contact. LLM robustness research and the verified NASA Space Apps milestone are included within Selected Works without invented case-study links.

## Final Hero behavior

- Identity, introduction and CTAs are server-rendered and available before the model finishes decoding.
- One local-development WebGL renderer loads after first paint. Its entrance runs once per mount and is independent of scroll: dormant hold, Assertive head/visor/HUD activation over approximately three seconds, then bounded ambient motion.
- Entrance progress uses elapsed wall time so low frame rate does not stretch a three-second composition; ambient deltas remain capped for stability.
- `Explore Projects` and `Contact Me` use native anchors to `#work` and `#contact`.
- `IntersectionObserver` pauses rendering when the Hero is outside the viewport. Page visibility and a localized motion control use the same renderer controller; returning to the Hero does not restart the entrance.
- Reduced motion renders the final alert composition without entrance or ambient animation. If WebGL/model loading fails, the CSS atmosphere, stripe, HUD, identity and CTAs remain usable.
- Desktop uses the approved close-up composition. Mobile uses a three-line name, tighter copy and controls, reduced HUD density and a separately calibrated robot crop without horizontal overflow.

## Reference directories inspected

- `docs/reference/`
- `artifacts/h3-master-storyboard/opening-native/`
- `artifacts/h3-master-storyboard/contact-sheets/`
- `artifacts/h3-1-1-r8/`
- `artifacts/h3-1-4-r1/`
- `artifacts/h3-1-4-r1/reference/`

These local reference, model and evidence assets remain excluded from Git.

## Exact reference frames and timestamps

- `artifacts/h3-master-storyboard/opening-native/frame-000.jpg` — `00:00.000`.
- `artifacts/h3-master-storyboard/opening-native/frame-015.jpg` — approximately `00:00.500`.
- `artifacts/h3-master-storyboard/opening-native/frame-030.jpg` — approximately `00:01.000`.
- `artifacts/h3-master-storyboard/contact-sheets/opening-native-000-030.jpg` — consecutive opening overview.
- `artifacts/h3-1-1-r8/standby-dormant-1920x1080.png` — approved local dormant pose evidence.
- `artifacts/h3-1-4-r1/assertive-q100-1920x1080.png` — approved local Assertive endpoint evidence.

## Direct visual observations

- The opening reference makes the character the central viewport subject; helmet and shoulders establish the composition instead of behaving as an illustration beside a text column.
- A broad industrial stripe sits behind the subject. Sparse edge graphics preserve negative space around the face and silhouette.
- Identity typography occupies the lower central region and overlaps the character composition deliberately.
- The approved local dormant and Assertive evidence already contains the project-specific graphite, acid-green and violet hierarchy, so rebuilding the material or pose was unnecessary.

## Observed differences vs current implementation

Before this change, the homepage mounted a long pinned sequence with a skip action and integrated cinematic About content. It required many viewport-heights before reaching the software portfolio and made the opening behave as the product rather than as an introduction.

The simplified implementation now presents the same close-up visual language in one viewport, keeps professional identity and actions visible immediately, then releases directly into the existing Bone About section through native scrolling. HUD content is reduced to initialization, signal and unit groups so it frames rather than competes with the portfolio copy.

## Before/after comparison against the reference

- Subject dominance: the final desktop capture keeps the helmet and upper body central and large, matching the observed opening relationship more closely than the retired long-sequence homepage entry.
- Layering: the stripe remains behind the character; HUD stays near the perimeter; identity is centered over the lower torso.
- Motion: the final runtime uses only the verified dormant-to-Assertive head movement and bounded idle. It deliberately does not reproduce the reference's later camera or material sequence.
- Portfolio function: unlike the reference, CTAs and professional copy are primary interactive content and the next section is reached with ordinary page scrolling.

## Remaining visual differences

- The local robot, typography and Glacial palette are intentionally original rather than a reproduction of MACACO branding or assets.
- The identity block is larger and more informational because internship-oriented clarity takes priority over title-card fidelity.
- Real-device GPU frame pacing remains to be checked later; current visual evidence was captured with headless Chrome software WebGL.
- The provisional GLB has not been cleared for public distribution/modification. Production therefore retains the complete static editorial fallback and must not publish the local model until rights are confirmed.

## Intentional deviations and reasons

- No extended camera choreography, pinned scroll, transformation or cinematic About sequence: the owner explicitly discontinued that roadmap to prioritize completion and maintainability.
- Acid green and violet replace the reference's identity colors to preserve the approved personal art direction.
- Essential content is HTML rather than WebGL texture/type so it remains selectable, localized, keyboard-accessible and available when 3D fails.
- The fallback stripe is intentionally visible before model decode; there is no blocking loader or blank first viewport.

## Evidence package

Local, Git-ignored evidence is stored under `artifacts/simplified-hero/`:

- `desktop-en-1920x1080.png`
- `desktop-vi-1440x900.png`
- `mobile-en-390x844.png`
- `mobile-vi-390x844.png`
- `reduced-motion-en-1440x900.png`
- `webgl-fallback-en-1440x900.png`
- `entrance-and-native-scroll.mp4`
- `browser-evidence.json`

The browser evidence confirms one canvas inside the Hero, correct `/en` and `/vi` document languages, `#work` and `#contact` anchor behavior, no Next.js error badge, no page-level horizontal overflow, and a stable `paused` render state after the Hero leaves the viewport.

## Validation results

- `npm run typecheck` — PASS.
- `npm run lint` — PASS after correcting one `prefer-const` finding during the validation pass.
- `node scripts/h28-rig-diagnostics.mjs` — PASS for deterministic repeated/reverse sampling, zero root drift and the expected `-9°` to `+3°` Assertive endpoints. The diagnostic retains known source-clip binding warnings for absent helper nodes; no new rig regression was observed.
- Manual browser review — PASS for English/Vietnamese desktop and mobile, native scrolling, Projects/Contact anchors, offscreen pause, reduced motion, model-load fallback, hydration/runtime console and Next.js issue badge.
- Production build — NOT RUN; not required for this scoped review.
- Playwright — DEFERRED to P11, not failed.

## Known limitations and remaining portfolio work

- Obtain written rights confirmation before any public GLB deployment; otherwise keep the static fallback or replace the character with an owned/licensed asset.
- Review real-device GPU performance and touch behavior during the later performance/accessibility pass.
- Replace conceptual project artwork with authentic owner-provided screenshots when available and complete the remaining verified contact/footer content.
- Finish final responsive/content review of the existing portfolio sections without reopening the archived cinematic roadmap.

This checkpoint stops at the owner visual review gate. It does not authorize redesigning the restored sections or starting another cinematic phase.
