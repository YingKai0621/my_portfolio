# P7 — LKD Engineering Lab master specification

Status: **REJECTED / SUPERSEDED on 2026-12-15.** This document is retained as historical context only. The owner-approved active direction is The Midnight Workspace in `P7_MIDNIGHT_WORKSPACE_SPEC.md`; do not resume this dashboard without an explicit reversal.

## Product concept

`THE PLAYGROUND.` becomes one unified engineering workstation: **LKD Engineering Lab — v1.0**. It combines a terminal-inspired command surface with an illustrative backend request visualizer. The experience communicates curiosity about software systems without claiming to execute a real shell, backend, database or owner project architecture.

The workstation uses the existing Glacial Precision system: Black Basalt, Bone and Glacier Blue; Space Grotesk for editorial hierarchy; JetBrains Mono for terminal and system metadata; Be Vietnam Pro for readable localized copy. Semantic green, amber and red are limited to request states.

## P7.1 — Visual Design & Workspace

P7.1 establishes the complete responsive visual foundation only:

- compact `THE PLAYGROUND.` introduction;
- restrained workstation top bar with product identity, version, simulation disclosure and state;
- 40:60 desktop terminal/architecture composition;
- a readable terminal shell with welcome copy, sample output, command input and suggestions;
- an original SVG-based request architecture with selectable HTML node controls;
- direct scenario controls and three deterministic design-review fixtures: READY, PROCESSING and COMPLETED;
- integrated node explanation and bottom status bar;
- stacked tablet/mobile composition with no horizontal overflow;
- complete English and Vietnamese copy.

The P7.1 state controls are static visual fixtures. They are not a request lifecycle, parser or simulation engine.

## P7.2 — Terminal & Simulation Engine (reserved)

P7.2 may begin only after owner approval of P7.1. Its approved functional scope is:

- client-side simulated terminal with an explicit command allowlist;
- command history, autocomplete and clickable suggestions;
- interactive backend architecture visualization;
- five scenarios: success, unauthorized, forbidden, cache hit and server error;
- selectable nodes with concise technical explanations;
- one shared simulation state for terminal logs, active nodes, request paths and illustrative JSON responses;
- direct scenario controls for visitors who do not use terminal commands;
- English and Vietnamese support.

### Final command inventory

- `help`
- `whoami`
- `skills`
- `ls projects`
- `cd bookstreet`
- `cd mooncake`
- `research`
- `run backend`
- `run backend --unauthorized`
- `run backend --forbidden`
- `run backend --cache-hit`
- `run backend --error`
- `history`
- `contact`
- `sudo`
- `sudo hire duy`
- `clear`

The parser must reject anything outside this inventory without evaluating code, invoking a shell or sending user input to a service.

## P7.3 — Motion, Polish & Final Validation (reserved)

P7.3 may begin only after the P7.2 interaction model is accepted. It owns:

- synchronized data-packet movement and terminal logs;
- meaningful active-node transitions;
- short, user-controlled request animations;
- reduced-motion behavior;
- keyboard and touch accessibility;
- offscreen animation suspension;
- reliable reset, replay and cleanup;
- final responsive, localization and visual validation.

Persistent motion must not run without an appropriate pause mechanism. Reduced motion must retain the final readable state rather than hiding information.

## Architecture vocabulary

The visual model contains HTTP Client, Spring Security Filter Chain, DispatcherServlet / REST Controller, Service Layer, Repository / Data Access, PostgreSQL, Redis and HTTP Response. Connections distinguish the primary request/response path, persistence and cache/session responsibilities.

This is a conceptual learning model. It must remain visibly labeled as illustrative and must never be presented as the verified architecture of Book Street or MoonCake.

## Technical constraints

- Reuse existing React, TypeScript, SVG, CSS, Motion and next-intl capabilities.
- Add no dependency for P7.
- Do not add Three.js, WebGL, a GLB asset, a second animation engine or pinned scrolling.
- Do not execute a real shell or connect to backend services, databases or AI services.
- All request execution remains an illustrative client-side simulation.
- Keep locale-independent state and command identifiers separate from localized presentation strings.
- Use server-rendered localized structure with a bounded client island for interaction.
- Preserve native page scrolling, semantic HTML, visible focus, touch targets and readable static fallbacks.

## Historical boundary

The rejected Matrix Field, Generative Geometry and Kinetic Typography version remains documented in `docs/P7_PLAYGROUND_REVIEW.md` and recoverable from Git checkpoint `9cc6762c5048b0a0d1c3a316b7c7813f557ca1d6`; it is no longer rendered. PROJECT GLACIER remains a separate archived cinematic experiment and is not part of this product direction.
