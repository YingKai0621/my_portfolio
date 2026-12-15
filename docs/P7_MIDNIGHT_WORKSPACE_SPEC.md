# P7 — The Midnight Workspace specification

Status: active owner-approved P7.1 direction; visual review pending.

## Product concept

`THE PLAYGROUND.` is a cozy nighttime pixel-art developer workspace with one embedded HTML terminal. The approved A03 artwork is the visual source of truth. It includes the room, moonlit window, monitor bezel, lamp, books, developer, cat, steam and plants as one flattened image. The interface must not reconstruct, recolor or animate those elements.

## P7.1 visual foundation

- Runtime artwork: `public/assets/playground/midnight-workspace.webp`, 1671×941.
- Visual reference: `docs/reference/midnight-workspace-approved.png`.
- Desktop uses a 1671:941 aspect-ratio wrapper. The title bar starts at approximately `46% / 21.3% / 41.8% / 3.1%`; terminal content starts at `41.5% / 27.4% / 46.1% / 44.7%`.
- The painted monitor remains the only bezel. HTML surfaces are transparent or restrained dark overlays and must not cover the lamp, books, plant or foreground.
- The terminal shows identity, welcome copy, a short introduction, the canonical command inventory and a stable editable prompt. Command selection only prepares the input and is explicitly labeled preview-only.
- Mobile uses the same artwork as a cropped atmospheric illustration, followed by a separate full-width terminal. Desktop text is never simply scaled down.
- English and Vietnamese are implemented together.

## Command boundary

P7.1 displays `help`, `whoami`, `projects`, `skills`, `journey`, `research`, `contact` and `clear`. It does not parse or execute them. A future iteration may add only an explicit allowlisted client-side parser after owner approval. It must never evaluate arbitrary input, invoke a shell or contact a backend service.

## Motion and accessibility

The room, developer, cat and steam are static. A CSS cursor is the only ambient motion. It runs only when reduced motion is not requested, the section is near the viewport and the document is visible. The terminal output is independently scrollable, the input retains a visible label and hint, command choices use native buttons, focus indicators remain visible and page scrolling stays native.

## Prohibited scope

No Engineering Lab dashboard, backend diagram, request visualizer, scenario/status panels, Canvas, Three.js, WebGL, GLB, new animation engine, dependency, pinned scroll, real shell or fake execution state. Historical implementations remain recoverable through Git and must not be remounted silently.
