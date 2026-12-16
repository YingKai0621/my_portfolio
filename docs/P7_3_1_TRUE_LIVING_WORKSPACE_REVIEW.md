# P7.3.1 — True Living Workspace review

Status: implementation and local validation complete; owner visual review required before P8.

## Confirmed root cause

Chrome runtime inspection at the P7.3 baseline confirmed:

- `data-ambient="running"`, `ambientAssetsReady=true`, `prefers-reduced-motion=false` and the page visible.
- Both 1671×941 ambient scenes, eight steam frames and four cat patches decoded at their expected native dimensions.
- Steam, cat, keyboard, mouse and star animations had `animation-play-state: running`; their computed opacity/transform values changed between samples.
- No JavaScript exception, failed asset request, hydration failure or failed application chunk was observed.

The workspace nevertheless looked static because most local movement was only about 1–2% of an already-small sprite and used restrained opacity. The automatic transition also retained the old 60–90 second schedule. The issue was perceptual amplitude and timing, not animation startup.

## Scoped changes

- Revised visible-time sequence: 0–25s Midnight, 25–45s crossfade, Morning from 45s onward.
- Pre-decodes both ambient scenes, all steam/cat frames and RGB masks before mounting the living layers.
- Makes steam rise/fade across a 3.6–4.2s cycle and retains the stronger `coffee` reaction.
- Makes the supplied cat body patch breathe more clearly while retaining its sleeping posture and stronger `cat` reaction.
- Keeps keyboard and mouse color strictly inside the supplied alpha masks, with independent 9s and 4.6–7s cycles.
- Adds one localized face patch for irregular 3–7s blinking; no whole-character scaling or deformation.
- Adds independent, localized leaf highlights, clipped night stars/city flicker/cloud drift and Morning cloud/bird motion.
- Adds a bilingual keyboard-accessible ambient pause/resume control. Offscreen, hidden-tab and reduced-motion pauses remain automatic.
- Preserves the terminal parser, draft, Enter/IME guard, button, suggestions, history, output and responsive state unchanged.

## Visual evidence (local and Git-ignored)

- Mandatory no-input session: `artifacts/p7-3-1-living-workspace/true-living-workspace-autonomous-60s.mp4`.
- 360 continuous source frames at 6fps: `artifacts/p7-3-1-living-workspace/autonomous-frames/`.
- Runtime samples: `artifacts/p7-3-1-living-workspace/autonomous-session-report.json`.
- Final Midnight, character blink, transition and Morning frames are available in the same frame directory.
- Mobile/reduced-motion/terminal evidence remains under `artifacts/p7-3-living-workspace/` and was regenerated against this implementation.

The 59.97-second browser recording starts from a fresh navigation, scrolls to Playground once, and then sends no commands, clicks or pointer input. Visual inspection confirmed continuous steam, cat breathing, mask-confined RGB, multiple character blinks, independent plant/window movement, the automatic Midnight → transition → Morning change, Morning bird flight and continued animation after 45 seconds.

## Missing or optional sprite assets

No new bitmap asset is blocking this review. The supplied cat patch covers the body at `[870, 716, 127, 86]`, so a true ear twitch was intentionally not fabricated. If the owner wants it later, provide per-scene transparent `72×64` rest/twitch/settle frames registered at source rect `[803, 710, 72, 64]`. The current breathing animation remains complete without them.

## Validation

- Desktop EN: artwork, terminal registration, ambience and localized pause control inspected at 1440×1100 and 1920×1080.
- VI and mobile 390×844: localized terminal commands work and document horizontal overflow is zero.
- Physical key dispatch: Enter executes once; execute button and visible suggestion work; URL and scroll position remain unchanged.
- User pause/resume: elapsed time and CSS motion stop/resume together.
- Offscreen pause: elapsed seconds remain fixed while away and resume on return.
- Reduced motion: `data-reduced-motion="true"`, no ambient stage, no automatic elapsed time and approved static fallback.
- TypeScript: PASS.
- ESLint: PASS.
- Playwright: **DEFERRED to P11** by project policy.
- Production build: not run; unnecessary for this scoped client visual refinement.

## Review gate

Owner should judge perceived motion strength and calmness on their normal display. P8 has not started.
