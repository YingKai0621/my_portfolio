# P7.1 — LKD Engineering Lab visual workspace review

Status: **REJECTED / SUPERSEDED on 2026-12-15.** Retained as evidence for the removed Engineering Lab implementation. The active review is `P7_1_MIDNIGHT_WORKSPACE_REVIEW.md`.

## Final visual composition

The previous three disconnected experiments are replaced by one embedded workstation. A more compact `THE PLAYGROUND.` introduction leads into LKD Engineering Lab v1.0, whose restrained top bar, terminal, original SVG-based backend map, scenario controls, node explanation and status bar read as one application.

Desktop uses a 40:60 terminal-to-visualizer split inside the existing 1440px portfolio container. The request diagram uses a horizontal primary path, a raised Redis cache/session branch, a lower persistence branch and a curved response return. Node controls are native buttons layered over the decorative SVG connections. Mobile removes the connection layer and presents the same eight nodes in a readable two-column sequence.

The READY, PROCESSING and COMPLETED controls change only deterministic review fixtures. Scenario selection resets the preview to READY; Run Request selects PROCESSING; Reset restores the default. There is no parser, request scheduler or real service call.

## Why this replaces the previous P7

The previous rendered Playground gave the oversized heading more visual authority than its content and presented Matrix Field, Generative Geometry and Kinetic Typography as unrelated component demonstrations. The Engineering Lab has one product identity, one frame, one visual grammar and a clear terminal-to-request-flow relationship. The architecture stays visually complete before any interaction.

## Responsive and accessibility behavior

- EN and VI use the same data-driven structure with localized interface copy.
- The workspace stacks at its own container width rather than relying only on the viewport.
- At mobile width, SVG connector paths are removed and nodes become ordinary grid items; labels remain readable and the page has no horizontal overflow.
- Input has a persistent programmatic label and hint. Scenarios, states, commands and architecture nodes use native buttons with visible `:focus-visible` outlines.
- Reduced motion retains the same complete static composition; P7.1 has no continuous animation.

## Preview URLs

- `http://127.0.0.1:3000/en#playground`
- `http://127.0.0.1:3000/vi#playground`

## Evidence

Ignored browser evidence is stored under `artifacts/p7-1-engineering-lab/`:

- `desktop-en-ready-1920x1200.png`
- `desktop-en-processing-1920x1200.png`
- `desktop-en-completed-1920x1200.png`
- `desktop-vi-1440x1000.png`
- `mobile-en-390.png`
- `mobile-vi-390.png`
- `reduced-motion-en-1440x1000.png`
- `browser-evidence.json`

## Validation

- TypeScript: passed with `npm run typecheck`.
- ESLint: passed with `npm run lint`.
- Browser: clean-profile Chrome/CDP checks passed for desktop EN states, desktop VI, mobile EN/VI and reduced motion; eight nodes, five scenarios and keyboard focus were present in every locale.
- Horizontal overflow: not detected at 1920, 1440 or 390 CSS pixels.
- Next.js issue indicator: an initial integration audit exposed real `MISSING_MESSAGE` errors because state copy was requested from `Playground.states.*` instead of `Playground.lab.states.*`. The namespace was corrected; the final clean-profile audit reports `data-error=false` and no application console errors. The reduced-motion run emits only Motion's expected informational development warning.
- Production build: not run; unnecessary for this visual review pass.
- Playwright: **DEFERRED** until P11 by project policy.

## Known limitations and deferred work

- Command suggestions currently populate the command field but do not execute commands.
- Run Request selects the PROCESSING review fixture; it does not advance through a timed lifecycle.
- Architecture highlights and JSON output are illustrative fixtures, not a backend trace.
- The complete allowlisted parser, history, autocomplete, shared simulation state and scenario engine belong to P7.2.
- Packet motion, synchronized logs, offscreen motion suspension, replay/reset cleanup and final interaction polish belong to P7.3.
