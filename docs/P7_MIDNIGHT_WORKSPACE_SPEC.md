# P7 — The Midnight Workspace specification

Status: P7.2 implementation complete; final owner review pending.

## Product concept

`THE PLAYGROUND.` is a cozy nighttime pixel-art developer workspace with one embedded HTML terminal. The approved A03 artwork is the visual source of truth. It includes the room, moonlit window, monitor bezel, lamp, books, developer, cat, steam and plants as one flattened image. The interface does not reconstruct, recolor or animate those elements.

## Visual foundation

- Runtime artwork: `public/assets/playground/midnight-workspace.webp`, 1671×941.
- Visual reference: `docs/reference/midnight-workspace-approved.png`.
- Desktop uses a 1671:941 aspect-ratio wrapper. The title bar starts at approximately `46% / 21.3% / 41.8% / 3.1%`; terminal content starts at `41.5% / 27.4% / 46.1% / 44.7%`.
- The painted monitor remains the only bezel. HTML surfaces are transparent or restrained dark overlays and do not cover the lamp, books, plant or foreground.
- At widths up to 1100px the interface changes to the standalone terminal before embedded monitor text becomes too small. Narrow mobile screens use the same artwork as a cropped atmospheric illustration followed by that terminal.
- English and Vietnamese share the same command identifiers with localized descriptions, responses, errors and hints.

## Command engine

P7.2 uses an explicit client-side allowlist. Public commands are `help`, `whoami`, `projects`, `skills`, `journey`, `research`, `contact` and `clear`; `sudo`, `coffee` and `ping` are undocumented Easter eggs. Responses reuse verified project, education, achievement, research, technology and public-contact content already present in the portfolio. Project case-study routes, the Research anchor, the Contact anchor, LinkedIn and GitHub are functional destinations.

The parser normalizes surrounding whitespace and letter case, but it never evaluates input, invokes a shell, performs an arbitrary request or treats visitor text as HTML. React renders unknown input as escaped text. Output is bounded to 24 exchanges and command recall to 40 entries. `clear` removes rendered output while preserving recall history.

## Interaction and accessibility

- A native labeled form provides Enter submission and a visible submit control. The native input caret remains immediately after the draft command.
- Up/down arrows recall command history. Tab completes a recognized allowlisted prefix only when it can make progress; otherwise native Tab navigation is preserved.
- The eight visible suggestions are native buttons and execute directly. The terminal never steals focus on section entry.
- One shared state owner feeds the desktop and standalone surfaces, so draft text, output and recall history survive responsive breakpoint changes.
- Output scrolls independently from the stable prompt. A thin, low-chroma scrollbar uses standard `scrollbar-color` and `scrollbar-width` with a guarded WebKit fallback.
- One centralized polite live region announces new output without duplicating announcements across the two responsive surfaces.
- The artwork is static. No custom animation loop was added; the browser-managed native caret replaces the earlier decorative CSS cursor. Reduced-motion and normal document scrolling remain intact.

## Prohibited scope

No Engineering Lab dashboard, backend diagram, request simulator, Canvas, Three.js, WebGL, GLB, new animation engine, dependency, pinned scroll, real shell, backend service, arbitrary JavaScript execution or arbitrary network request. Historical implementations remain recoverable through Git and are not remounted.
