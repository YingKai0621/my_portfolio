# P8.2A-R1 — Through the Starlight visual refinement

Status: **implemented / owner-approved / enabled by default in final P8**

Date: 2026-12-17

Baseline: `45e301f4406ee0a69da54ee9507ab5dbbe129a22`

## Objective and visual diagnosis

R1 keeps the P8.2A bridge architecture and corrects only its camera approach, match cut and pullback. Direct inspection of the approved animatic and the first implementation showed that the former 9.5–11.5× source zoom blended while recognizable P7 geography remained visible. The nearest Midnight and Morning window mullions are only about 23 and 33 source pixels from their selected light anchors; at the old magnification those bars could remain hundreds of CSS pixels inside the viewport.

The first implementation therefore read as a room-to-sky crossfade. The R1 goal is a light-to-light match cut: the source artwork first travels beyond every recognizable interior boundary, then only the enlarged source light/local sky texture blends with the matching destination light.

## Approved animatic inspected

Reference copy and extracted frames remain under ignored `artifacts/p8-2a-starlight/reference/`.

- Midnight milestones: `frame-001.png` (00:00), `frame-007.png` (00:03), `frame-011.png` (00:05), `frame-017.png` (00:08), `frame-021.png` (00:10).
- Morning milestones: `frame-023.png` (00:11), `frame-029.png` (00:14), `frame-033.png` (00:16), `frame-039.png` (00:19), `frame-043.png` (00:21).

Observed directly: both branches leave the room before the scene change; the selected light owns the full composition at the cut; the destination begins at the same optical axis; the horizon, ocean and astronaut are discovered only during pullback. The Morning source retains warm local mountain color at extreme magnification, but the recognizable mountain silhouette and window frame are absent before destination water becomes readable.

## R1 implementation

- Maximum source zoom is derived from the rendered P7 width, current viewport edges and the measured clear radius around each source landmark. It is bounded to 42–56× for Midnight and 34–44× for Morning rather than using one arbitrary fixed scale.
- At the recorded 1440×900 review viewport, actual calculated maxima were 50.945× Midnight and 41.609× Morning. Target maxima were 50.945× and 37.448× so perceived light size remains continuous.
- A rounded-linear logarithmic zoom curve replaces separated smoothstep approach/retreat plateaus. It rounds the reversal at progress `.49` without holding a static maximum across a progress interval.
- The short match interval is `.462–.518`. Source/target use an equal-power opacity blend, which avoids the luminance dip of a conventional 50/50 alpha crossfade.
- The destination anchor stays fixed on the common optical axis throughout the match interval and only begins moving toward its final artwork position after `.518`.
- The local optical glint was reduced substantially. It remains a small point treatment, not a white flash or full-screen bloom.
- P8 reaches its exact cover geometry at `.955`; the decorative plate clears during `.975–1.0`, revealing the identically cropped real P8 stage and its Contact typography.

No P7 command, input, history, ambience or scene-selection code changed. No P8.1 ocean, astronaut, reflection, sky or pause behavior changed. No asset or dependency was added.

## Measured visual results

Both 30 FPS slow reports contain 375 rendered browser frames over 12.5 seconds; both fast reports contain 78 frames over 2.6 seconds. All four use the same 1260px / 1.4-viewport scroll corridor.

| Branch | Source max | Target max | Maximum anchor delta during `.462–.518` | Forward/reverse progress regressions |
|---|---:|---:|---:|---:|
| Midnight | 50.945× | 50.945× | 0px | 0 / 0 |
| Morning | 41.609× | 37.448× | 0px | 0 / 0 |

Visual inspection of the final frame sequences confirms:

- Midnight: the vertical mullion is visible during approach but has fully left the viewport before blend starts; the enlarged source star changes from pixel-art blue to the realistic white star on one fixed axis; the Milky Way then appears during pullback.
- Morning: the window frame has fully left before blend; only a magnified warm light/local color field remains at the cut; recognizable mountain geometry is gone before the destination ocean becomes readable.
- Final geometry: the resting astronaut, reflection, horizon and Contact composition do not change scale at the static-to-live handoff.

## Evidence

- Midnight slow forward/reverse, 1440×900, 30 FPS: `artifacts/p8-2a-starlight-r1/recordings/midnight-forward-reverse-30fps.mp4`.
- Morning slow forward/reverse, 1440×900, 30 FPS: `artifacts/p8-2a-starlight-r1/recordings/morning-forward-reverse-30fps.mp4`.
- Midnight/Morning fast forward/reverse: `artifacts/p8-2a-starlight-r1/fast/*-fast-forward-reverse-30fps.mp4`.
- Animatic/runtime milestone sheets: `artifacts/p8-2a-starlight-r1/comparisons/`.
- Before/during/after match crops: `artifacts/p8-2a-starlight-r1/closeups/`.
- Frame-level progress, zoom, anchor and console reports: `artifacts/p8-2a-starlight-r1/recordings/*-report.json` and `fast/*-report.json`.
- Mobile, reduced-motion, direct Contact and normal-URL evidence: `artifacts/p8-2a-starlight-r1/fallback/`.
- Terminal regression report: `artifacts/p8-2a-starlight-r1/terminal-audit.json`.
- Post-handoff P8 samples: `artifacts/p8-2a-starlight-r1/contact-audit/frames.json`.

The recordings are actual clean-profile Chrome renders captured as deterministic browser frames and encoded at 30 FPS; they are not the animatic or runtime video playback. The capture is frame-stepped CDP evidence, not a physical display/trackpad recording.

## Functional and runtime validation

- Slow and fast traversal: forward progress monotonic, reverse progress monotonic, branch stable, common anchor delta 0px throughout the blend.
- Browser console: zero exceptions, warnings or application errors in all four transition recordings. Each report contains one expected `net::ERR_ABORTED` from initial CDP target navigation, not an application request failure.
- Terminal: physical typing/Enter, execute button, suggestion, history and IME guard all passed; URL and scroll position stayed stable.
- P8 after handoff: 30 samples over 15 seconds, ambient state `running`, five pose IDs, zero astronaut/reflection mismatch and zero runtime error.
- Mobile 390px: bridge disabled, native P7/P8 flow retained.
- Reduced motion: bridge disabled, static P7/P8 retained.
- Direct `#contact`: bridge bypassed; real P8 loads and runs.
- Normal URL: no `data-starlight-transition` wrapper is mounted.
- TypeScript: `npm.cmd run typecheck` — PASS.
- ESLint: `npm.cmd run lint` — PASS.
- `git diff --check` — PASS.
- Production build — not run; not needed for this opt-in development visual pass.
- Playwright/E2E — **DEFERRED to P11**, not failed.

## Approval and deferred validation

The implementation follows the approved approach → light match → pullback structure rather than a conventional room crossfade. The owner approved this path and its default integration on 2026-12-18. Physical trackpad/input-device coverage remains a later validation item; no separate P8.2B phase is required by the accepted P8 scope.
