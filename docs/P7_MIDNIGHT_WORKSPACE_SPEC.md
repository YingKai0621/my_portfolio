# P7 — The Living Workspace specification

Status: P7.3 Personal Edition implemented; owner visual review pending.

## Product concept

`THE PLAYGROUND.` is a living pixel-art workspace that moves from a quiet midnight build session into morning. The owner-approved Personal Edition artwork is the visual source of truth. It preserves the white Lenovo Legion 5 Pro with Black Myth: Wukong wallpaper, white AULA F75 keyboard, RGB mouse, sleeping cat, coffee, lamp, plants and mountain scenery.

The approved package supersedes every earlier Midnight Workspace ambient asset and placement coordinate. Runtime assets live under `public/assets/playground/living/` and share a 1671×941 coordinate system.

## Artwork and registration

- `midnight-approved.webp` is the server-rendered and no-JavaScript fallback.
- `midnight-ambient.webp` and `morning-ambient.webp` remove only the localized steam needed for runtime layering. They are decoded before the animated stage is mounted.
- `morning-approved.webp` is loaded only when a reduced-motion visitor explicitly requests morning; it is not fetched as an additional normal-runtime fallback.
- Desktop title, output and prompt use the supplied placement rectangles. The output may use the wide upper monitor; the prompt ends at the laptop boundary and never renders over the laptop.
- Up to 1100px the shared terminal state is presented in a standalone readable surface beneath the complete 1671:941 artwork. Mobile does not crop away the personal hardware.
- Every decorative artwork layer has `pointer-events: none`.

## Living environment

- The automatic timeline counts visible time only: Midnight holds for 60 seconds, crossfades during the next 30 seconds, and then remains Morning. It never cycles back automatically.
- Intersection Observer and document visibility pause elapsed time and all continuous CSS animation when the section is offscreen or the tab is hidden.
- Four supplied steam frames per scene cycle above the mug. `coffee` temporarily increases the movement for five seconds without stacking timers.
- Supplied rest/inhale cat patches produce a restrained breathing cycle. `cat` briefly increases that cycle.
- Keyboard and mouse alpha masks confine low-opacity cyan/violet/pink/blue movement to the approved hardware. The white hardware bodies and surrounding desk remain unchanged.
- Three supplied star candidates twinkle only at night. No extra birds, clouds or vines are drawn because those details already belong to the approved scenes.
- Reduced-motion receives a static composition. `sunrise`, `midnight` and `moon` can still select an approved static scene without continuous animation.

## Command engine

The explicit allowlist retains the eight public commands: `help`, `whoami`, `projects`, `skills`, `journey`, `research`, `contact` and `clear`. Existing hidden commands `sudo`, `coffee` and `ping` remain. P7.3 adds `boot`, `cat`, `robot`, `moon`, `sunrise`, `midnight` and `time` as localized Easter eggs and environment controls.

The parser normalizes whitespace and case but never evaluates input, invokes a shell, performs arbitrary requests or treats visitor text as HTML. Output is bounded to 24 exchanges and recall to 40 entries. One state owner serves desktop and standalone terminals, so draft, output and history survive breakpoint changes.

Basic input uses no native form submission, hydration gate, disabled state or initialization timer. Enter is intercepted by the existing IME-aware key handler; the execute control and suggestions are `type="button"`. This keeps navigation impossible at the HTML layer while preserving normal typing and composition behavior.

## Development-origin requirement

Next.js development resources are origin-sensitive. `next.config.ts` explicitly allows the loopback host `127.0.0.1` because IDE previews may open that host instead of `localhost`. Without this setting, the page's static HTML can appear and accept native text while the client island remains unmounted. Both hosts must be exercised during terminal validation.

## Boundaries

No real shell, backend service, arbitrary JavaScript, arbitrary network request, Canvas, WebGL, Three.js scene, GLB, pinned scrolling, scroll interception or new dependency is introduced. The previous Engineering Lab, three-demo Playground and PROJECT GLACIER remain historical checkpoints only.
