# P11 — Hero production parity review

Date: 2026-12-19

Status: **IMPLEMENTED / OWNER REVIEW GATE**

Baseline: `00ea67cf4e3fe5f302235eada87d65ac8f1dbc3d`

Deployment: **NOT PERFORMED**

## Outcome

The production-only Hero discrepancy was caused by two deliberate legacy guards, not by renderer incompatibility: `GlacialHeroStage` initialized Three.js only in development, while the manifest referenced `/assets/provisional/mecha-full.glb`, a Git-ignored URL that `proxy.ts` correctly rejects in production. The approved model is now packaged at `/assets/hero/mecha-aa69672c.glb`, and the same scene initialization path runs after hydration in development and production.

No camera, model transform, material grade, light rig, hazard stripe, entrance timing, typography or Hero layout value changed. The server-rendered composition remains complete before WebGL starts and remains the fallback for WebGL/model failure. Reduced motion renders one static approved pose and does not start a continuous frame loop.

## Approved asset and deployment packaging

- Source inspected: local approved `public/assets/provisional/mecha-full.glb`.
- Production URL: `/assets/hero/mecha-aa69672c.glb`.
- Size: 2,667,520 bytes (2.54 MiB), below common single-file hosting limits such as GitHub's 100 MiB limit.
- SHA-256: `AA69672CF29A4ABAA1BC354AB79FFF1848A1CF8A9909A37F3A64C2F231A3D8F5`.
- Container: valid GLB/glTF 2.0; declared and actual byte lengths match.
- Contents: 1 scene, 143 nodes, 1 mesh and 4 clips (`power_on`, `build`, `descent`, `idle`).
- Dependencies: 2 buffers and 12 images are embedded; there are no external model-relative buffers or textures.
- Runtime extensions: `EXT_meshopt_compression`, `EXT_texture_webp` and `KHR_mesh_quantization`; the existing loader already supplies `MeshoptDecoder`.
- Hosting: production returns `model/gltf-binary`, `Accept-Ranges: bytes`, the exact content length and `Cache-Control: public, max-age=31536000, immutable`.
- Exposure: `/assets/provisional/*` remains production-blocked; no internal Hero inspector or archived cinematic route was exposed.

The owner stated that asset licensing and permission checks were completed independently and are outside this task. This report records technical packaging only and makes no new licensing determination.

## Reference assets inspected

- `artifacts/h3-master-storyboard/contact-sheets/opening-native-000-030.jpg`
- `artifacts/h3-master-storyboard/opening-native/frame-012.jpg`
- `artifacts/p10-1-audit/screenshots/en-1440x900-home.png`
- `artifacts/p11-production/home-en-1440x900.png`
- `artifacts/p11-hero-production-parity/development-1440x900.png`
- `artifacts/p11-hero-production-parity/production-live-1440x900.png`
- `artifacts/p11-hero-production-parity/production-mobile-390x844.png`
- `artifacts/p11-hero-production-parity/production-reduced-1440x900.png`

The `artifacts/` evidence is ignored and is not part of the Git checkpoint.

## Exact reference frames and timestamps

- Primary MACACO visual grounding: `frame-012.jpg`, approximately `00:00.400` at 30 fps.
- Consecutive opening context: `opening-native-000-030.jpg`, approximately `00:00.000–00:01.000`.
- Approved local-development composition: `en-1440x900-home.png` from the P10.1 audit.
- Production discrepancy baseline: `home-en-1440x900.png` from P11.
- New parity captures: development and production at 1440×900, plus production at 390×844 and reduced motion at 1440×900.

## Direct visual observations

- The opening reference uses a close three-quarter mecha composition with the helmet and shoulders visually dominant, an industrial stripe field behind the subject and restrained technical overlays around it.
- The approved local Hero retains that relationship in the portfolio's own palette: the robot is central, graphite/acid/violet materials remain legible, the lime/black hazard band passes behind it and identity copy stays in the foreground.
- The former production capture showed the stripe, HUD and typography but no robot. It was a complete fallback composition, not visual parity.
- The new production capture contains the same robot crop, pose, scale, material response, light placement, band occlusion and text arrangement as development.
- Mobile production preserves the intentional helmet/upper-body crop and keeps identity and both CTAs readable without horizontal overflow.

## Observed differences vs current implementation

- Reference versus approved implementation: the reference's specific character, palette, typography and brand graphics are intentionally not copied. The portfolio uses its approved robot, Glacial Precision identity and owner typography.
- Old production versus current production: the missing robot is resolved. No new composition difference was introduced by the packaging change.
- Development versus current production: no material difference was visible in the matched 1440×900 live captures. Both requested the same hashed GLB successfully and reported no console exception or failed network request.

## Before/after comparison against the reference

- Before: `artifacts/p11-production/home-en-1440x900.png` demonstrated the production fallback without the character.
- After: `artifacts/p11-hero-production-parity/production-live-1440x900.png` demonstrates the approved live character composition.
- Direct development parity: `artifacts/p11-hero-production-parity/development-1440x900.png` and the production capture use the same viewport, route and scene-ready state.
- Mobile and reduced-motion checks confirm that the correction did not replace the existing responsive/static paths.

## Remaining visual differences

- Headless Chrome can show transparent-WebGL compositing artifacts if the animation is force-paused exactly during capture. Live and reduced-motion captures render correctly; force-paused capture artifacts were excluded from review evidence.
- Physical GPU/driver, Safari and mobile-device WebGL behavior still require the deployment checklist's physical-device smoke test.
- The reference remains an art-direction benchmark; deliberate identity, character and typography differences remain by design.

## Intentional deviations and reasons

- The implementation does not copy proprietary MACACO artwork, typography, character or motion graphics. It preserves the already approved original Hero composition.
- The model is not preloaded or assigned high fetch priority. The server-rendered identity remains the first content, while the 2.54 MiB scene loads through the existing delayed dynamic import after hydration.
- The static composition remains available instead of hiding content behind the renderer, so unsupported devices and asset failures remain usable.
- The legacy provisional route remains blocked to avoid exposing an obsolete internal asset location.

## Runtime validation

| Check | Result | Evidence |
|---|---|---|
| Development Hero, 1440×900 | **PASS** | Scene ready/awake, GLB HTTP 200, `model/gltf-binary`, no console exception, no failed request, no overflow. |
| Production Hero, 1440×900 | **PASS** | Same scene-ready state and approved composition as development. |
| Production Hero, 390×844 | **PASS** | Canvas 375×844, active renderer, no overflow, network or console failure. |
| Reduced motion, 1440×900 | **PASS** | Static approved final pose; continuous rendering remains disabled. |
| Asset-failure fallback | **PASS** | Blocking the approved GLB leaves the server-rendered stripe, identity and CTA composition usable; renderer failure does not navigate or hide content. |
| P7 terminal and workspace | **PASS** | Physical key input, Enter, suggestions, history, completion, Midnight/Morning branch and ambience validated in production. |
| P8 Starlight and Cosmos | **PASS** | Forward/reverse, Morning/Midnight, astronaut/reflection, ocean/celestial renderer and pause lifecycle validated in production. |
| EN/VI responsive matrix | **PASS** | 320, 390, 768, 1024, 1440 and 1920 samples retained locale, sections and zero document overflow. |
| TypeScript / ESLint / diff check | **PASS** | Executed after the scoped source changes. |
| Playwright | **SKIPPED BY OWNER DECISION** | Not installed or executed. |

The production sample transferred approximately 4.15 MiB across 52 requests; the GLB accounts for 2.54 MiB. A sampled longest main-thread task reached 413 ms during model decode/scene setup in local headless Chrome. This is a known enhancement cost rather than an LCP blocker: server text remained available first, LCP was 212 ms in the sampled local run, offscreen/hidden-tab suspension remains active, and the model is cache-immutable.

## Changed tracked files

- `public/assets/hero/mecha-aa69672c.glb`
- `src/components/sections/glacial-hero-stage.tsx`
- `src/lib/glacier/manifest.ts`
- `src/lib/glacier/character.ts`
- `next.config.ts`
- `docs/ARCHITECTURE.md`
- `docs/DECISIONS.md`
- `docs/TASKS.md`
- `docs/DEPLOYMENT_CHECKLIST.md`
- `docs/P11_PRODUCTION_AND_SEO_REVIEW.md`
- `docs/P11_HERO_PRODUCTION_PARITY_REVIEW.md`

## Review gate

The technical discrepancy is resolved in the local checkpoint. No public deployment, domain purchase, dependency installation, Playwright run or push is included. Stop for owner review.
