# AGENTS.md — LKD Portfolio

## Mission
Build Luong Khuong Duy's bilingual personal portfolio: an engineering-first, cinematic, carefully crafted website for internship applications and personal branding. Design thesis: **Quiet Precision. Bold Curiosity.** Treat the supplied documents as a proposed v1 baseline, not as proof of owner approval of every detail.

## Read before working
- `docs/PRD.md`, `docs/CREATIVE_DIRECTION.md`, `docs/DESIGN_SYSTEM.md`, `docs/WIREFRAME.md`
- `docs/CONTENT.md`, `docs/COMPONENT_MAP.md`, `docs/MOTION_SPEC.md`
- `docs/ARCHITECTURE.md`, `docs/TASKS.md`, `docs/DECISIONS.md`
- `setup/MCP.md` for registry setup; `prompts/00-kickoff.md` for initial task.
- For every S01 Hero visual or cinematic task, read and follow `docs/HERO_REFERENCE_PROTOCOL.md` before making implementation decisions.

## Working agreement
- Work only on the requested phase; first inspect repo, current status, dependencies and relevant docs. Initial kickoff is read-only planning; no code or installs until authorized.
- Preserve existing files and user changes. Do not reset, force push, deploy, buy licenses, expose secrets, or overwrite unrelated configuration. The owner has given a standing request to commit completed, verified project changes as recoverable checkpoints. Do not commit read-only work, unfinished changes, or changes when the current request says not to commit. Push or publish only when explicitly requested for that turn.
- When specifications conflict: owner instructions > factual content in CONTENT > approved decisions > phase requirements > visual proposals. Surface material conflicts; log accepted changes in DECISIONS. Do not silently replace selected components.
- Component policy (owner-approved, P4): for free components, prefer official implementations after checking source, license and dependencies. If a paid component is unavailable without authorized access, independently implement its publicly observable visual and interaction behavior using original code and properly licensed assets; prioritize reference fidelity over a generic substitute. Never access restricted source, bypass licensing, or silently replace a requested effect with an unrelated animation. If faithful implementation cannot be verified, disclose the gap at the review gate.
- Prefer maintainable React/TypeScript, semantic HTML, server components by default, client islands for motion; share locale-independent project data. Avoid unnecessary dependencies or duplicate animation engines.
- No fake achievements, testimonials, work history, screenshots, repository links or metrics. Mock assets must be labeled or plainly abstract; never present stock/generated portraits as the owner. Keep phone private; confirm public contact and CV sanitization before launch.
- Implement English and Vietnamese together; preserve accents, translate UI strings and metadata; no hardcoded user-facing strings in shared UI. Provide reduced motion, keyboard, touch and static fallbacks.
- Make typography, spacing, and content hierarchy beautiful even with animations disabled. No full-page blocking intro; never hide essential content behind motion or hover. Test desktop and mobile.
- For each implemented phase: run TypeScript type checking and ESLint; run production builds when necessary. Prioritize implementation, visual quality, and manual browser verification; fix blocking errors before proceeding. State actual results and untested items, list changed files and remaining risks. Do not claim checks passed without running them. Update phase status only when evidence exists; pause at review gate.
- Defer Playwright installation, browser downloads, configuration, and automated E2E tests until P11. Do not install or execute Playwright during P0–P10. Report its gate as DEFERRED, not FAILED, before P11. Manual browser checks remain expected where practical.

## Active Hero direction — simplified cinematic portfolio
- The owner discontinued the extended MACACO-style pinned cinematic roadmap on 2026-12-14. Preserve its source, review documents and checkpoints as historical development evidence, but do not resume or extend the long initialization, pullback, ascent, transformation, hard-cut, landing or cinematic About sequence unless the owner explicitly reverses this decision.
- The production homepage uses one close-up cinematic Hero followed by normal document flow: About, Selected Works, Technical Expertise, Experience & Achievements and Contact. Scrolling must remain native and immediately available; the Hero must not pin, lock input, block content or require a skip action.
- Reuse the approved H3.1.1 opening composition, H3.1.2 ambient foundation, H3.1.3 restrained HUD treatment and H3.1.4-R1 assertive awakening where practical. The entrance is short, time-driven once per mount and independent of scroll. Do not load discontinued later-shot systems on the production Hero path.
- Keep the provisional GLB local and Git-ignored until public distribution and modification rights are confirmed. Production/public fallback content must remain complete without the model. Do not deploy or publish the provisional asset.
- The reference protocol remains mandatory when changing any retained reference-inspired Hero element, but do not start new MACACO research phases or pursue full-site recreation of the reference.

## Mandatory S01 Hero reference grounding
- For every S01 Hero task involving framing, camera, pose, material, aura, choreography, motion continuity, composition, effects, or typography/layout balance, visually inspect the relevant local MACACO recording, consecutive extracted frames, contact sheets, and current implementation evidence before changing code. Reading prompts, filenames, documentation, or numeric diagnostics alone does not count.
- Identify the exact reference frames and timestamps used. Compare them directly with the current rendered implementation and separate direct observations from hypotheses or implementation inferences.
- After implementation, capture the actual result, create a side-by-side comparison with the corresponding reference, and refine material in-scope discrepancies before reporting completion. Passing TypeScript, ESLint, runtime, or performance checks does not prove visual fidelity.
- Every S01 visual review document must include: `Reference directories inspected`, `Exact reference frames and timestamps`, `Direct visual observations`, `Observed differences vs current implementation`, `Before/after comparison against the reference`, `Remaining visual differences`, and `Intentional deviations and reasons`.
- If local reference assets cannot be opened and visually inspected, stop visual implementation and report the blocker. Never invent observations.
- Keep reference media, GLB files, recordings, screenshots, comparison sheets, and generated evidence out of Git. Commit only approved source code, scripts, and review documentation.

## Owner-approved palette (v1.1)
Use Black Basalt #0B1013, Bone #E8F3F6 and Glacier Blue #1BA6CD as the fixed core palette. Follow docs/DESIGN_SYSTEM.md for supporting tokens; override imported component demo colors. Do not revert to the previous Muted Amethyst palette.
