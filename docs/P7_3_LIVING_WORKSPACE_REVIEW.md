# P7.3 — The Living Workspace review

Status: implementation and local validation complete; owner review required before P8.

## Implemented

- Integrated the owner-approved Personal Edition package as the only active Midnight/Morning artwork source.
- Preserved the white Lenovo Legion 5 Pro and Black Myth: Wukong wallpaper, white AULA F75, RGB mouse, sleeping cat, coffee, lamp, plants and mountain scenery.
- Registered desktop terminal title, output and prompt independently from `placement.json`. The prompt ends at the supplied `x=1220` laptop boundary; output and scrollbars remain in the monitor.
- Added a visible-time sequence: 60 seconds Midnight, 30 seconds crossfade, then persistent Morning. Intersection Observer and document visibility pause elapsed time and CSS animation offscreen/background.
- Integrated all supplied steam frames, scene-specific cat breathing patches, keyboard/mouse masks and restrained night twinkles. Morning's painted birds are not duplicated.
- Retained the P7.2 parser, input state, IME guard, history and responsive shared state. Added localized `boot`, `cat`, `robot`, `moon`, `sunrise`, `midnight` and `time` commands.
- Added `127.0.0.1` as an allowed Next.js development origin for IDE/local-IP previews.

## Blocking terminal issue found during P7.3

A cold comparison reproduced the previously inconsistent terminal symptom without changing the input handler:

- `localhost:3000`: the client island hydrated and every control worked.
- `127.0.0.1:3000` before the configuration correction: Next.js reported a blocked cross-origin dev resource. Static HTML and native input were visible, but React did not mount on the workspace, so typing changed the DOM while Enter, execute and suggestions did nothing.
- After `allowedDevOrigins: ["127.0.0.1"]`: both hosts hydrate. Physical CDP key events execute once, clear the draft, preserve URL/scroll and render output. The execute button and visible suggestion buttons also work.

The accepted Enter handler was not rewritten. No native form, disabled input, readiness gate, retry timer or alternate terminal architecture was introduced.

## Visual inspection

- Midnight, mid-transition and Morning preserve the room registration. The crossfade showed no distracting laptop/monitor displacement at sampled frames.
- Terminal content remains readable and never crosses onto the laptop.
- Keyboard/mouse color is confined by the supplied alpha masks; white hardware, labels and desk remain intact.
- Coffee steam and cat patches align at native resolution. The command-triggered states were captured while active.
- Mobile keeps the complete artwork visible above a standalone terminal and sampled with zero page-level horizontal overflow.
- Reduced motion keeps `ambient=paused`, mounts no ambient stage, records zero visible-time progress and uses the static approved fallback.

## Evidence (local, Git-ignored)

- Desktop Midnight: `artifacts/p7-3-living-workspace/desktop-midnight.png`
- Mid-transition / Morning: `artifacts/p7-3-living-workspace/timeline-frames/frame-150.jpg`, `frame-189.jpg`
- Full desktop artwork: `artifacts/p7-3-living-workspace/desktop-scene-full.png`
- Keyboard/mouse RGB: `artifacts/p7-3-living-workspace/keyboard-mouse-rgb.png`
- Coffee steam / cat: `artifacts/p7-3-living-workspace/coffee-steam-cat.png`
- Mobile: `artifacts/p7-3-living-workspace/mobile.png`
- Reduced motion: `artifacts/p7-3-living-workspace/reduced-motion.png`
- 95-second automatic sequence: `artifacts/p7-3-living-workspace/living-workspace-automatic-transition.mp4`
- Terminal typing/Enter/button/suggestion recording: `artifacts/p7-3-living-workspace/living-workspace-terminal-interaction.mp4`
- Browser reports: `cdp-review-localhost.json`, `cdp-review-loopback.json`, `command-audit-localhost.json`, `reduced-motion-report.json` in the same artifact folder.

## Validation

- `npm run typecheck`: PASS.
- `npm run lint`: PASS after the recoverable stale `.next` cache was moved outside the workspace.
- Clean Chrome, desktop EN and VI: PASS.
- Clean Chrome, mobile 390×844: PASS; no horizontal overflow.
- Actual browser key dispatch: all eight public commands, the ten hidden/environment commands and `clear` executed; draft cleared and output/history updated.
- Enter / execute button / visible suggestion: PASS without reload, URL change or scroll jump on `localhost` and `127.0.0.1`.
- Full automatic transition: PASS; sampled state changed Midnight → Transition → Morning and remained active only while visible.
- Offscreen/background policy: PASS; Intersection Observer changed the workspace to `ambient=paused` offscreen and resumed it on return.
- Playwright: **DEFERRED to P11** per project policy.
- Production build: not run; not required for this scoped visual iteration.

## Remaining review items

- The owner must confirm terminal behavior in their existing Chrome profile; this agent cannot access that live browser profile.
- Public/deployment rights for the Black Myth: Wukong wallpaper must be confirmed before publishing the artwork.
- Cat breathing and RGB are intentionally restrained; final perceived intensity should be judged on the owner's display.
- P8 has not started.
