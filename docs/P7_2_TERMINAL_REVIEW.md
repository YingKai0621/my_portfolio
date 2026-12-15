# P7.2 — Midnight Workspace terminal review

Status: implementation and scoped validation complete; awaiting final owner approval. P8 has not started.

## Delivered

- Preserved the approved 1671×941 room artwork, painted monitor, desktop registration and mobile illustration-plus-terminal flow.
- Replaced the preview-only input with an explicit client-side allowlist for eight public commands and three undocumented Easter eggs.
- Reused localized, verified About, Projects, Technical Expertise, Journey, Research and Contact content. Book Street and MoonCake case-study routes, Research/Contact anchors, LinkedIn and GitHub are functional.
- Added case-insensitive matching, empty/unknown feedback, direct suggestion execution, 40-entry command recall, prefix completion, 24-entry output bound, repeated execution and clear-with-history behavior.
- Kept one state owner above desktop and standalone surfaces so draft, output and recall survive breakpoint changes.
- Replaced the right-edge decorative cursor with the native input caret; added a stable labeled command input, visible execute control, independent output scrolling, centralized polite announcements and a thin low-chroma scrollbar.
- Moved the standalone terminal breakpoint to 1100px after tablet inspection; artwork registration remains unchanged on wider desktop layouts.
- Closed the native submission and disabled-input regressions discovered during owner testing. The client command palette no longer renders as an HTML form, so its SSR input is never gated by hydration and has no native GET navigation path. Enter is handled explicitly with IME-safe guards; the visible execute control and suggestions remain native buttons.

## Validation evidence

Clean-profile Chrome/CDP results are stored in ignored `artifacts/p7-2-terminal/`:

- `desktop-en-command-output-1920x1200.png`
- `mobile-vi-command-output-390x844.png`
- `terminal-interaction.mp4`
- `browser-evidence.json`

The blocking submission regression and fix are additionally documented by ignored evidence in `artifacts/p7-2-terminal-submit-bug/` and `artifacts/p7-2-terminal-input-regression/`. The latter includes `browser-validation.json` and the 5.2-second `terminal-typing-and-enter.mp4` recording.

Observed results:

- All public commands (`help`, `whoami`, `projects`, `skills`, `journey`, `research`, `contact`, `clear`) and Easter eggs (`sudo`, `coffee`, `ping`) returned the intended localized response.
- Invalid and empty input produced restrained localized feedback; repeated `ping` execution remained stable.
- `pro` completed to `projects`; a non-progressing prefix preserves native Tab behavior. Arrow Up recalled `clear`, then the preceding `ping` after output had been cleared.
- Directly selecting `projects` executed it. Generated links resolved to both localized case-study routes, `#research`, `#contact`, the verified LinkedIn profile and verified GitHub profile.
- A `jour` draft and existing output survived the live desktop-to-800px responsive switch.
- At 1920×1200 EN, 1024×900 EN, 390×844 VI and 1440×1000 reduced motion, exactly one terminal surface/input was visible, the prompt stayed outside the independently scrolling output and no document-level horizontal overflow appeared.
- The Next development badge reported `data-error=false`. No application exception or hydration error occurred. Directly jumping to the below-fold P7 artwork produced Next's development-only image LCP advisory; reduced-motion emulation produced Motion's expected informational warning.
- Before the fix, a clean Chrome profile with client chunks blocked reproduced native GET submission: Enter changed `/en?probe=unhydrated#playground` to `/en?command=help#playground`, created a second document request and reset the document time origin. The fully hydrated route did call React's submit handler and set `defaultPrevented=true`, isolating the cause to the pre-hydration/stale-chunk window rather than the command parser.
- The first hydration safeguard introduced a second regression: SSR emitted disabled inputs/buttons and depended on an effect-scheduled animation frame to enable them. If client initialization did not complete, the terminal remained permanently absent from the focus order. The readiness state, timer and disabled gating have been removed.
- After the corrective fix, physical CDP typing and Enter, a real pointer click on the visible execute button and a real pointer click on a suggestion all execute without a document request or frame navigation on desktop EN and mobile VI. URL, document marker and time origin remain stable; Enter retains the page scroll position and appends output without erasing earlier entries.
- Fresh-profile cold direct navigation to `/en#playground`, hard refresh, ordinary navigation from the Hero, direct mobile `/vi#playground`, and the client-chunk failure fallback were exercised separately. The actual typed drafts were visible before execution in every case; hydrated scenarios returned exactly one response.
- Chrome IME composition was exercised through the browser input domain on both layouts: the composing Enter event reported `isComposing=true`, was prevented, preserved the draft and did not append an output entry.
- With all Next client chunks deliberately blocked, the server-rendered input remains focusable and accepts text. Because the command palette has no native form action, Enter cannot trigger a `?command=` navigation; once hydration completes, the same input executes commands normally.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `git diff --check`: passed.
- Production build: not run; not required for this scoped task.
- Playwright: **DEFERRED** until P11 by project policy.

## Security boundary

The terminal does not call `eval`, `Function`, a shell, a backend or an arbitrary URL. Visitor input is length-bounded and rendered as React text. Only allowlisted identifiers can select predeclared response data and links.

## Known limitations

- Headless Chrome cannot validate the feel of a real iOS/Android software keyboard; the mobile input uses a native single-line control, `enterkeyhint="send"` and a 16px minimum focused font to avoid common zoom/input issues.
- Screen-reader announcement quality should still receive a real NVDA/VoiceOver pass during the P10–P11 accessibility audit.
- The development-only LCP advisory is caused by audit navigation jumping directly to this below-fold section. P11 should evaluate real page-load LCP before deciding whether any image-loading hint is appropriate.
