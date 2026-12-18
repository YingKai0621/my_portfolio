# P8.3 — Living Cosmos implementation review

Status: **implemented / owner-approved / enabled by default in final P8**

Date: 2026-12-18

Baseline: `384bb4fbe26ecc3665a6cd5dfee9c211cea91ffd`

Preview URLs:

- Contact only: `http://localhost:3000/en?livingCosmosPreview=1#contact`
- Vietnamese: `http://localhost:3000/vi?livingCosmosPreview=1#contact`
- P8.2 Midnight/Morning bridge: `http://localhost:3000/en?starlightPreview=1&livingCosmosPreview=1`

The normal homepage remains unchanged. Living Cosmos and its P8.2 destination are enabled only by `livingCosmosPreview=1`; the P8.2 bridge still additionally requires `starlightPreview=1`.

## Supplied assets and validation

The owner-supplied `P8.3-Celestial-Asset-Pack.zip` was read before application changes. `README.md`, `placement.json`, `SOURCES.md`, `QA.md`, and `sample-celestial.glsl` were inspected in full. The approved V3 MP4 and shader handoff remain the ocean and atmospheric-motion reference.

- ZIP SHA-256: `e7f945995ff4ce2fbde77ec7e910bec6d9ac674b2e4b4258a501b2affa5f4488`.
- Manifest: all 17 of 17 SHA-256 entries passed.
- Coordinate space: 1670 × 941, top-left origin, horizon at y=657.
- Atmosphere and mask: 1670 × 941; the mask is linear grayscale.
- Celestial tiers: 2048 × 1024, 4096 × 2048, and 6144 × 3072, all true 2:1 equirectangular atlases.
- Entry plates and static fallbacks: 1670 × 941. The fallback alpha channel is fully opaque (YMIN/YAVG/YMAX 255), as expected for a complete replacement plate.
- Full-sphere contract: longitude uses `REPEAT`, physical poles use `CLAMP_TO_EDGE`; supplied longitudinal neighbor difference is 1.552 8-bit levels and supplied full-turn mean difference is `1.61e-12`.
- Independent math audit: 861 camera-ray samples returned exactly to their starting direction/UV after 1653.4698 seconds; the longitude derivative repair maps a seam jump of -0.9996 to 0.0004.

The original P8/P8.1 runtime assets, P8.2 evidence, and V3 source handoff remain untouched for rollback. Only web-ready runtime layers from the approved package were copied into `public/assets/contact/living-cosmos/`; source ZIPs, entry PNGs, recordings, reports, and generated evidence remain excluded from Git.

## Runtime architecture

- A dependency-free WebGL2 renderer uses one full-screen triangle, one shared active-time clock, and one requestAnimationFrame loop.
- Canonical plate UVs are derived after responsive cover geometry. Celestial rays are rotated around the supplied pole with Rodrigues rotation at exactly 0.0038 radians per active second.
- The atlas wraps only at genuine spherical longitude, clamps only at the physical poles, and repairs wrapped X derivatives before mipmapped sampling.
- sRGB color textures are sampled in linear space, combined with the linear transmittance mask, and encoded once at output.
- The approved ten-component multi-directional wave field drives perspective-aware water normals, texture displacement, sky reflection, warm sun glints, the local astronaut wake, and the paired reflection distortion.
- Astronaut and reflection always share the same frame ID. The character remains anchored; no whole-body transform simulates the wave.
- Aurora, clouds, and meteors remain independent of celestial rotation. Their timing and visual density follow the approved V3 prototype, extended with quiet intervals instead of a visible finite-shot reset.
- Texture tier selection uses viewport density, reported device memory, and `MAX_TEXTURE_SIZE`. The tested 1440 × 900 desktop selected 4096; 6144 remains available for sufficiently capable high-density devices.
- DPR is capped per tier and render resolution can step down only after sustained frame-interval pressure. No React state changes occur per rendered frame.
- The clock pauses offscreen, while the tab is hidden, when `content-visibility` skips the section, and through the existing Pause control. Resume does not catch up elapsed wall time.
- Mobile below 768px, reduced motion, unsupported WebGL2, load failure, and context loss use the tier-matched static composition. Semantic Contact HTML and links remain independent of the renderer.

## P8.2 integration

The opt-in P8.2 destination now uses the same tier-matched `t=0` fallback as the Living Cosmos renderer. Midnight uses the new tier-specific target from `placement.json`; Morning retains `(1264, 655)`.

The existing deterministic camera choreography, native scrolling, branch lock, and forward/reverse path were preserved. During the bridge, the live canvas remains hidden and the renderer clock remains paused. At handoff, the static target and live renderer share the same cover geometry and composition; water amplitude ramps from zero rather than jumping.

The browser comparison between live `t=0` and the tier-4096 fallback measured 36.76 dB PSNR across the complete composited viewport. The remaining difference is texture/filtering noise, not framing, scale, astronaut, reflection, or horizon displacement. The celestial region at `t=0` and one complete 1653.4698-second turn compared pixel-identically (`PSNR = inf`) in the runtime.

## Accessibility and provenance

- EN and VI attribution is adjacent to the artwork and links to the ESO source and CC BY 4.0 license.
- The text is unobtrusive but keyboard focus remains visible.
- Reduced motion removes the renderer and motion control while retaining the complete contact content and approved static artwork.
- Mobile uses the complete static composition, readable contact content, zero horizontal overflow, and no inactive WebGL canvas paint.
- Existing GitHub and LinkedIn links remain real semantic links.

Sky credit: ESO/S. Brunier, adapted under CC BY 4.0. This project does not imply ESO endorsement.

## Browser and performance validation

Browser: Chrome 158, WebGL renderer `ANGLE (NVIDIA GeForce RTX 3060 Laptop GPU, D3D11)`, `MAX_TEXTURE_SIZE=16384`.

- Continuous browser runtime: 180.098 wall-clock seconds; output is exactly 5400 frames / 180 seconds / 30 FPS.
- Runtime samples: 35 at five-second intervals; p95 frame interval 6.2–6.6 ms (average 6.26 ms), render scale remained 1.0, and no adaptive downgrade occurred.
- No Runtime exception, Log error, or Network failure was recorded during the 180-second run.
- Celestial coverage was inspected at 0, 40, 120, and 179/180 seconds: no frozen edge, mirrored plate, visible reset, stretch, or density seam was observed.
- All 35 runtime samples reported identical astronaut/reflection frame IDs and zero horizontal overflow.
- Offscreen clock delta over 1.1 seconds: 0.000 seconds. Hidden-tab clock delta over 1.0 seconds: 0.006 seconds. Manual-pause clock delta over 0.9 seconds: 0.000 seconds. Each path resumed normally without catch-up.
- Forced `WEBGL_lose_context`: canvas state became `context-lost`, asset state became `error`, and the static fallback reached opacity 1.
- Terminal regression: actual text entry plus physical-key Enter produced one exchange without URL/navigation change; a clickable suggestion produced the second exchange; the visible execute button produced the third. Input remained enabled and cleared after each command.
- EN/VI desktop and mobile captures reported zero overflow. Reduced motion reported no renderer and no motion control.
- Midnight and Morning transition captures are each 330 frames / 11 seconds / 30 FPS and include forward, hold, and reverse travel. The single `ERR_ABORTED` observed by the legacy transition recorder is the expected cancelled HMR/navigation request from its temporary isolated Chrome profile; no runtime exception was recorded.

Performance results are from the available desktop GPU and headless capture environment, not a claim about every device. Mobile intentionally uses the static fallback rather than the WebGL renderer.

## Validation commands

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS.
- `git diff --check` — PASS.
- Production build — not run; explicitly excluded for this review pass.
- Playwright — DEFERRED until P11.

## Visual evidence

All evidence is local and Git-ignored under `artifacts/p8-3-validation/`:

- `living-cosmos-runtime-180s.mp4` — full scene, uninterrupted actual browser runtime.
- `ocean-close-up-180s.mp4` — foreground/midground/horizon water and reflection crop from the same run.
- `celestial-rotation-180s.mp4` — sky crop from the same run.
- `runtime-frames/contact-sheet.png` — 0/40/120/179-second runtime milestones.
- `ocean-motion-contact-sheet.png` and `celestial-motion-contact-sheet.png`.
- `transitions/midnight-forward-reverse.mp4` and `transitions/morning-forward-reverse.mp4`.
- `transitions/midnight-milestones.png` and `transitions/morning-milestones.png`.
- `responsive/desktop-{en,vi}.png`, `responsive/mobile-{en,vi}-final.png`, and `responsive/reduced-en.png`.
- `static-match-3/side-by-side.png` and `full-turn/side-by-side.png`.
- `asset-validation.json`, `celestial-math-validation.json`, `living-cosmos-runtime-180s.json`, and `runtime-behavior-audit.json`.

## Changed source

- `src/lib/living-cosmos.ts`
- `src/lib/living-cosmos-assets.ts`
- `src/components/sections/beyond-horizon-contact.tsx`
- `src/components/sections/contact.tsx`
- `src/components/motion/starlight-transition.tsx`
- `src/app/[locale]/page.tsx`
- `src/app/globals.css`
- `messages/en.json`
- `messages/vi.json`
- `public/assets/contact/living-cosmos/*`

## Known limitations

- The owner approved the water weight, aurora strength and celestial pacing on 2026-12-18; automated checks remain regression evidence rather than proof of subjective quality.
- The current adaptive tier logic was exercised on one desktop GPU. The 2048 static/mobile path and forced renderer-failure path were validated; physical low-power and high-DPI devices were not available.
- Direct `#contact` navigation to the final, taller-than-viewport mobile section initially aligns its bottom edge because Contact is the last document section. Normal scrolling and explicit top alignment show the complete heading/artwork; this pre-existing document-end anchor behavior was not changed in the P8.3 renderer scope.

P8.3 is included in the owner-approved default homepage through the final P8 integration. Deployment remains separate; P9 is at its planning gate, while P10 and P11 have not started.
