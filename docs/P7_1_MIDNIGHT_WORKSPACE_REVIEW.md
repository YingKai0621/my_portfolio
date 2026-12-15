# P7.1 — The Midnight Workspace review

Status: visual foundation approved by the owner and superseded by the P7.2 terminal completion pass.

## Approved visual integration

The rejected Engineering Lab dashboard has been replaced by the exact owner-supplied A03 WebP. Desktop preserves the 1671×941 composition and registers the real HTML title bar and terminal body to the supplied safe-area percentages. No duplicate bezel, flowchart, simulator panel, image animation or canvas layer is present. The A02 mockup remains the comparison reference in `docs/reference/midnight-workspace-approved.png`.

The terminal uses JetBrains Mono, localized welcome and introduction copy, eight discoverable commands, an independently scrollable output area and a stable editable input. Selecting a command only fills the input. Visible preview copy states that execution belongs to the next interaction pass.

## Responsive and motion behavior

- Desktop: full artwork with registered HTML inside the painted monitor.
- Mobile: cropped room illustration followed by a readable full-width terminal; no tiny desktop overlay.
- EN and VI share the same structure and command identifiers with localized descriptions.
- The CSS cursor is static by default, animates only without reduced motion and pauses offscreen or while the document is hidden.
- Native scrolling, keyboard focus and touch behavior are preserved.

## Preview URLs

- `http://127.0.0.1:3000/en#playground`
- `http://127.0.0.1:3000/vi#playground`

## Validation gate

- TypeScript: passed with `npm.cmd run typecheck`.
- ESLint: passed with `npm.cmd run lint`.
- Browser: clean-profile Chrome/CDP captured desktop EN at 1920×1200, desktop VI at 1440×1000, mobile EN/VI at 390×844 and reduced-motion EN at 1440×1000.
- Artwork: the browser loaded the expected natural dimensions, 1671×941. Desktop title-bar placement measured `46 / 21.3 / 41.8 / 3.1%`; terminal placement measured `41.5 / 27.4 / 46.1 / 44.7%`, matching the supplied anchors within sub-pixel rounding.
- Responsive: no document-level horizontal overflow was detected in any sampled viewport. Desktop exposes one terminal and mobile exposes the independent reflowed terminal.
- Interaction: all eight visible command controls are keyboard focusable and populate the visible input. The section reports `running` only while visible without reduced motion, `paused` offscreen and `paused` under reduced motion.
- Runtime: the Next.js development badge reported `data-error=false`; no application exception or hydration error was found. Next development emitted only its image-LCP advisory after the audit deliberately jumped straight to the below-fold artwork, plus Motion's expected reduced-motion informational message during emulation.
- Production build: not run; unnecessary for this visual-only integration.
- Playwright: **DEFERRED** until P11 by project policy.

Ignored evidence is stored under `artifacts/p7-midnight-workspace/`:

- `desktop-en-1920x1200.png`
- `desktop-vi-1440x1000.png`
- `mobile-en-390x844.png`
- `mobile-vi-390x844.png`
- `reduced-motion-en-1440x1000.png`
- `midnight-workspace-interaction.mp4`
- `browser-evidence.json`

## Historical limitation

At this checkpoint the terminal was intentionally representative: it accepted and displayed a draft command but did not execute, navigate or clear output. The owner subsequently approved the allowlisted P7.2 implementation documented in `P7_2_TERMINAL_REVIEW.md`; a real shell remains permanently prohibited.
