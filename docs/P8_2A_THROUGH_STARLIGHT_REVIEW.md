# P8.2A — Through the Starlight review

Status: **implemented / owner-approved / superseded by the approved R1 production path**

Date: 2026-12-17

Baseline: `1f8bb4e0b4fffb39de966122e6d31c0e9da3fd08`

## Scope and preview

P8.2A adds a short native-scroll visual bridge from the real P7 Living Workspace to the real P8 Beyond the Horizon Contact. It is available only when `starlightPreview=1` is present:

- `http://localhost:3000/en?starlightPreview=1#playground`
- `http://localhost:3000/vi?starlightPreview=1#playground`

The normal EN/VI homepage does not mount the bridge. P7 terminal behavior, P7 ambience, P8.1 water/sky algorithms, Contact copy and Contact links remain the existing implementations. P8.2B, P9, P10 and P11 are not part of this checkpoint.

## Source material inspected

- Owner specification: `P8.2-Through-the-Starlight-Implementation.md`; SHA-256 `672DB4EC69F834A80B3D602D9BDCF24C9A1074453A72AD48AF039736B1350BD5`.
- Owner animatic: `P8.2-Through-the-Starlight-Animatic.mp4`; SHA-256 `F44D0332154F9FA9F24B3532AD1DF4CE5003785EABB8EAA42315FEE9D68DB3F0`; 1280×720, 30 fps, 22 seconds.
- Runtime P7 plates: `midnight-ambient.webp` and `morning-ambient.webp`, both 1671×941.
- Runtime P8 plate: `static-fallback.webp`, 1670×941.
- Local reference copy, extracted frames and contact sheets: `artifacts/p8-2a-starlight/reference/` (Git-ignored).

Both animatic branches were watched and inspected as consecutive frames. Representative frames were:

- Midnight: `frame-001.png` (00:00), `frame-007.png` (00:03), `frame-011.png` (00:05), `frame-019.png` (00:09).
- Morning: `frame-023.png` (00:11), `frame-029.png` (00:14), `frame-033.png` (00:16), `frame-041.png` (00:20).

Direct observations: the source room remains recognizable at entry; the existing window light becomes the shared optical axis; the overlap is brief; the target then retreats to reveal sky, horizon, ocean, astronaut and reflection. The two branches use different source lights and color temperatures. The reference blanked its painted monitor and held the enlarged light longer than is appropriate for the live page.

Implementation inference: a bounded exponential zoom plus smoothstep pan/blend is sufficient to preserve this visual structure without copying the animatic timing, playing video, creating a portal effect or adding a third image plane.

## Implementation

`StarlightTransition` is a narrow client bridge around the existing server-rendered P7/P8 sections. It uses the real `.midnight-scene` DOM as the source, so the live terminal is neither duplicated nor replaced. One P8 resting plate supplies the target during the bridge. P8's real dynamic renderer becomes eligible only after the exact handoff.

- One passive scroll listener marks work dirty; one requestAnimationFrame samples progress only after scroll/resize/visibility changes.
- Geometry is cached and refreshed by ResizeObserver rather than read on every rendered frame.
- The 40svh corridor plus the viewport traversal produces 1.4 viewport-heights of deterministic progress.
- Source and target zoom use `z = z0 × (z1 / z0)^t`; pan/blend segments use smoothstep.
- Midnight uses source/target maximum zooms 11.5/10.75; Morning uses 9.5/8.75. These deliberately avoid the animatic's destructive 28–56× magnification.
- The source/target landmarks are `(341.05, 200.55)` → `(1352.85, 90.85)` for Midnight and `(351, 440)` → `(1264, 655)` for Morning.
- At representative desktop overlap progress `.46`, the measured source and target centers were `(720.00, 414.00)` and `(720.65, 413.57)` at 1440×900: under one CSS pixel apart.
- On first forward entry, the current P7 `--morning-progress` is sampled. Values below `.5` select Midnight; values at or above `.5` select Morning. The selected branch and blended exposure are locked for the pass, retained during reverse traversal, and released only after returning fully to P7.
- P8 asset preloading and autonomous ambience are deferred while the bridge is unsettled. At handoff they resume through the existing P8 lifecycle; direct `#contact` bypasses the bridge and loads Contact normally.
- Focus entering Contact reveals the real destination. Direct anchors, hidden tabs, print, reduced motion and widths up to 1100px use native document flow with no decorative corridor.

## Visual comparison and refinement

The initial browser pass exposed four issues that were corrected before this review gate:

1. The source P7 scene was beneath the fixed target stage; stacking was corrected without cloning P7.
2. React development Strict Mode briefly marked the bridge settled during effect cleanup; configuration now emits the authoritative unsettled state after setup.
3. Fractional maximum scroll could leave progress at `.9996`; endpoint tolerance now hands off exactly to real P8.
4. Loading all P8 dynamic frames during the bridge produced six 174–307 ms long tasks in the first audit. Dynamic preload now begins after settle; the repeated matched scroll audit recorded zero long tasks.

Comparison sheets:

- `artifacts/p8-2a-starlight/comparisons/midnight-reference-vs-runtime.png`
- `artifacts/p8-2a-starlight/comparisons/morning-reference-vs-runtime.png`

Intentional differences: the runtime preserves the real live terminal instead of the animatic's blank monitor, uses materially lower magnification, removes long center holds and softens the Morning overexposure. The P7 window mullions remain briefly visible during approach, and the bridge target is a resting P8 plate until handoff; these are disclosed for owner visual review rather than hidden with blur, a flash or extra generated imagery.

## Browser evidence

- Midnight forward/reverse, 1440×900, 19 s: `artifacts/p8-2a-starlight/recordings/midnight-forward-reverse.mp4`.
- Morning forward/reverse after physical terminal command, 1440×900, 19 s: `artifacts/p8-2a-starlight/recordings/morning-forward-reverse.mp4`.
- Progress stills for `.12`, `.25`, `.40`, `.46`, `.52`, `.65`, `.78`, `.92` and `.99`: `artifacts/p8-2a-starlight/midnight/` and `morning/`.
- 1920 desktop evidence: `artifacts/p8-2a-starlight/desktop/`.
- EN/VI mobile/native fallback and 320px narrow audit: `artifacts/p8-2a-starlight/responsive/`.
- Reduced-motion and direct-contact bypass: `artifacts/p8-2a-starlight/reduced/` and `direct/`.
- Final P8 autonomous 15 s capture: `artifacts/p8-2a-starlight/contact-audit-final/p8-ambient-15s.mp4`.
- Runtime/scroll report: `artifacts/p8-2a-starlight/performance/scroll-audit-2.png`.
- Actual terminal regression audit: `artifacts/p8-2a-starlight/terminal-audit-final.json`.

The final P8 audit sampled 30 frames over 15 seconds: ambient state remained `running`, five paired pose IDs appeared, astronaut/reflection mismatches were zero, and browser exceptions/console errors were zero. The matched transition audit sampled 988 animation intervals with mean 6.078 ms, p95 6.2 ms, maximum 12.2 ms and zero long tasks. These are clean-profile headless Chrome observations, not real-device FPS or GPU/battery guarantees.

The terminal audit used real browser input: typing plus Enter, execute button, clickable suggestion, ArrowUp/ArrowDown history and an IME-style `keyCode=229` guard followed by normal Enter all worked without navigation or losing the established scroll position. Normal homepage capture found no transition wrapper and retained its baseline document height.

At the requested 320px narrow viewport, the bridge was correctly disabled and both sections remained reachable. The existing P7 terminal content still reports a 57px page-width overflow at that exact width; this predates and is outside the P8.2A bridge, which adds no mobile overflow. The 390px mobile layouts were visually readable. This existing 320px P7 limitation remains for the later responsive audit rather than silently changing the accepted P7 composition in this phase.

## Validation

- TypeScript: `npm.cmd run typecheck` — PASS.
- ESLint: `npm.cmd run lint` — PASS.
- Whitespace: `git diff --check` — PASS.
- Browser: Midnight/Morning forward and reverse, EN/VI, 1440×900 and 1920×1080, mobile 390×844, narrow 320×720, reduced motion, direct anchors, terminal input and post-handoff P8 ambience — exercised as described above.
- Production build — not run; unnecessary for this opt-in development review pass.
- Playwright/E2E — **DEFERRED to P11**, not failed.

## Historical review considerations

- Judge whether the lower magnification and short overlap retain enough of the approved animatic's cinematic emphasis on a physical display.
- Review the brief source-window geometry visible near the overlap and the static-resting-plate handoff on actual desktop/GPU hardware.
- Confirm trackpad, touchpad, keyboard PageDown, scrollbar drag, rapid reversal and resize feel in the owner's browser. CDP native scroll and deterministic reverse were recorded; a clean headless session does not substitute for every physical input device.
- The owner approved the refined R1 path and final production integration on 2026-12-18. The observations above remain useful regression targets; no separate P8.2B phase is required by the accepted P8 scope.
