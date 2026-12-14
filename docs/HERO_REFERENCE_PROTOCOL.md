# Hero Visual Reference Protocol

## Purpose

This protocol is mandatory for every visual or cinematic task affecting the S01 Hero. It exists to prevent prompt-led visual drift and applies to framing, camera, character scale, cropping, pose, lighting, materials, aura, background, effects, choreography, motion continuity, typography, and layout balance.

Written prompts define scope and constraints. The local visual references define the observable quality target. A successful technical check is not evidence that the visual objective has been met.

## Active direction boundary (2026-12-14)

The owner has discontinued the extended MACACO-style cinematic roadmap. This protocol remains mandatory when changing retained reference-inspired Hero elements such as the close-up camera, character scale, pose, graphite/acid-green/violet material hierarchy, atmosphere, industrial stripe, restrained HUD, typography balance or short awakening motion.

The protocol no longer defines a roadmap for recreating the complete reference sequence. Do not start new MACACO research, pullback, ascent, transformation, hard-cut, landing or cinematic-About phases unless the owner explicitly reverses the direction change. Historical extracted frames, contact sheets, recordings, phase evidence and review documents remain preserved and Git-ignored. For the simplified Hero, select only the frame interval relevant to the one-screen opening and compare it against the current production Hero.

## Local reference and evidence inventory

The following paths were discovered in the workspace on 2026-12-07. They are local review assets and are intentionally excluded from Git.

### Original MACACO recording

- `docs/reference/Screen Recording 2026-11-27 232138.mp4`
  - 2558×1416, 30 fps, 35.3 seconds, 1,059 frames.

### Extracted individual MACACO frames

- `artifacts/h3-master-storyboard/opening-native/` — `frame-000.jpg` through `frame-030.jpg`.
- `artifacts/h3-master-storyboard/general/` — `frame-000.jpg` through `frame-046.jpg`.
- `artifacts/h3-master-storyboard/hard-cut/` — `frame-282.jpg` through `frame-294.jpg`.
- `artifacts/h3-master-storyboard/descent/` — `frame-522.jpg` through `frame-579.jpg`.
- `artifacts/h3-master-storyboard/exit-native/` — `frame-001.jpg` through `frame-121.jpg`.

At 30 fps, a zero-based frame timestamp is `frame number / 30`. For example, the first verified hard cut occurs between `frame-286.jpg` at approximately `00:09.533` and `frame-287.jpg` at approximately `00:09.567`.

### Reference contact sheets

- `artifacts/h3-master-storyboard/contact-sheets/`
  - `opening-000-056.jpg`
  - `opening-native-000-030.jpg`
  - `general-00-06.jpg`, `general-06-12.jpg`, `general-12-18.jpg`, `general-18-235.jpg`
  - `holographic-055-096.jpg`
  - `hard-cut-native-282-294.jpg`
  - `closeup-gesture-095-155.jpg`
  - `architecture-154-177.jpg`
  - `descent-173-194.jpg`
  - `recovery-185-235.jpg`
  - `exit-230-262.jpg`, `exit-native-230-245.jpg`, `exit-native-245-262.jpg`
  - `exit-timestamped-230-262.jpg`, `exit-timestamped-10fps-230-262.jpg`
- Phase-specific reference extractions also exist under `artifacts/h3-1-*/reference/` and `artifacts/h3-1-*/reference-analysis/`. Use these when they cover the active phase, but cross-check them against the master extraction and original recording.

### Previous implementation screenshots and recordings

The current implementation evidence is stored in the following existing phase roots:

```text
artifacts/h3-1-1/
artifacts/h3-1-1-r2/
artifacts/h3-1-1-r3-green-push/
artifacts/h3-1-1-r4/
artifacts/h3-1-1-r4-1/
artifacts/h3-1-1-r5/
artifacts/h3-1-1-r6/
artifacts/h3-1-1-r7/
artifacts/h3-1-1-r7-1/
artifacts/h3-1-1-r8/
artifacts/h3-1-2/
artifacts/h3-1-3/
artifacts/h3-1-4/
artifacts/h3-1-4-r1/
artifacts/h3-1-5/
artifacts/h3-1-5-r1/
artifacts/h3-1-6-a/
artifacts/h3-1-6-b/
artifacts/h3-1-6-b-r1/
artifacts/h3-1-6-c/
artifacts/h3-1-6-d/
artifacts/h3-1-6-e/
```

Common subdirectories include `landmarks/`, `recordings/`, `responsive/`, `diagnostic-views/`, `inspection/`, `reference/`, and `reference-analysis/`. Inspect the captured output for the exact checkpoint being continued; do not compare only against an older phase if newer evidence exists.

### Visual comparison evidence

- Phase comparison sheets are stored within the phase roots above, commonly named `comparison-*.png`, `*-comparison-*.png`, or `*-contact.*`.
- Current examples include:
  - `artifacts/h3-1-6-c/comparison-baseline-editorial-integrated.png`
  - `artifacts/h3-1-6-d/comparison-baseline-controlled-iridescent.png`
  - `artifacts/h3-1-6-d/comparison-full-body.png`
  - `artifacts/h3-1-6-d/comparison-helmet.png`
  - `artifacts/h3-1-6-d/comparison-shoulder-chest.png`
  - `artifacts/h3-1-6-e/comparison-off-controlled-cinematic.png`
  - `artifacts/h3-1-6-e/comparison-full-body.png`
  - `artifacts/h3-1-6-e/comparison-helmet-shoulder.png`
- Machine-readable measurements and browser/runtime captures live beside the visual evidence. They support the review but never replace image inspection.

## Mandatory workflow before implementation

### 1. Establish the checkpoint and task boundary

1. Inspect Git branch, HEAD, and status.
2. Read the active phase prompt, the latest approved review document, and relevant master storyboard section.
3. Record which production routes, earlier shots, assets, and parameters must remain unchanged.
4. Do not begin implementation while unrelated or unexplained changes are present.

### 2. Select the reference interval

1. Map the requested shot or behavior to the original recording.
2. Open the relevant master contact sheet to understand the larger sequence.
3. Open the individual frame sequence, including several frames before and after the target moment.
4. Inspect the original recording at normal speed and frame-by-frame when motion, a cut, or continuity is involved.
5. Record exact filenames, frame numbers, and timestamps. Do not cite an approximate scene without identifying the actual frames used.

Reading filenames, review prose, or transform values is not visual inspection. The images or video must actually be opened and viewed.

### 3. Inspect the current implementation

1. Locate the newest screenshots and recordings for the checkpoint being continued.
2. Open matching progress landmarks and the clean, diagnostic, desktop, mobile, and reduced-motion captures that are relevant to the task.
3. If existing evidence does not show the current state at the required moment, run the current implementation without modifying it and capture a baseline first.
4. Use the same viewport, locale, progress, ambient time, and deterministic query parameters for before/after comparisons whenever possible.

### 4. Write a reference-grounded visual diagnosis

Compare the reference and current implementation directly across the dimensions relevant to the task:

- camera position, target, FOV, angle, and edit semantics;
- subject scale, screen coverage, crop, silhouette, and negative space;
- head, neck, shoulders, torso, limbs, and authored pose;
- lighting direction, shadow depth, reflections, exposure, and material hierarchy;
- aura placement, occlusion, depth, density, color, and relationship to the body;
- background structure, atmosphere, dither, particles, and spatial layering;
- typography scale, placement, overlap, hierarchy, and protected reading areas;
- motion timing, anticipation, acceleration, settling, holds, cuts, and reverse behavior;
- desktop, mobile, touch, keyboard, and reduced-motion behavior when in scope.

For each finding, label it as one of:

- **Observed in reference:** directly visible in an opened frame or recording.
- **Observed in current implementation:** directly visible in an opened local capture.
- **Inference:** a proposed explanation or implementation approach that the pixels do not prove.

Do not present shader type, camera coordinates, proprietary source structure, or animation technique as fact unless the evidence actually establishes it.

### 5. Define variants from mismatches, not from taste alone

Every proposed framing or visual variant must state:

1. the observed mismatch it addresses;
2. the exact reference frame that grounds it;
3. what remains intentionally different because of brand, asset, accessibility, licensing, or scope constraints;
4. the measurable or visible acceptance criterion.

When changing camera framing, include character scale, crop, three-quarter angle, shoulder/helmet placement, and negative-space targets derived from the selected frames. Do not substitute an arbitrary rear/front camera label for the observed composition.

## Implementation rules

- Keep the reference visible during implementation and re-open it at key review points.
- Preserve approved upstream shots and use original code and properly licensed assets.
- Do not copy proprietary source code, branding, textures, shaders, or media into the application.
- Prefer deterministic, reversible state derived from normalized progress. Do not use extra effects to conceal a framing, pose, or continuity mismatch.
- Keep visual evidence separate from tracked source. Reference media and generated evidence are review inputs, not application assets.
- If the local reference cannot be decoded or opened, stop visual work and report the blocker. Do not approximate from memory or prompt prose.

## Mandatory workflow after implementation

### 1. Capture the implemented result

Capture at least the exact task landmarks, plus one frame before and after every cut or ownership boundary. For motion tasks, capture forward, reverse, paused-midway, and rapid direction-change behavior when relevant. Include desktop and any required mobile/reduced-motion state.

### 2. Build a direct comparison

Create a side-by-side sheet using:

- the selected MACACO reference frame or frame pair;
- the unmodified local baseline at the same narrative moment;
- the new rendered result.

Label the source, timestamp/frame number, viewport, variant, and normalized progress. Do not crop comparisons in a way that hides framing or negative-space differences.

### 3. Perform the visual review

Re-evaluate the same dimensions used in the pre-implementation diagnosis. Significant in-scope discrepancies must be refined before completion. Record residual differences explicitly; do not call a pass visually complete because diagnostics are green.

### 4. Run technical validation

Run the required lightweight checks and phase-specific diagnostics after the visual review. TypeScript, ESLint, runtime, hydration, performance, and deterministic-sampling checks validate implementation quality, not reference fidelity. Playwright remains deferred until P11 under the project workflow.

## Required visual review document sections

Every future S01 visual review document must contain these exact sections:

1. `Reference directories inspected`
2. `Exact reference frames and timestamps`
3. `Direct visual observations`
4. `Observed differences vs current implementation`
5. `Before/after comparison against the reference`
6. `Remaining visual differences`
7. `Intentional deviations and reasons`

The document must also state the current checkpoint, preview URLs, changed files, validation results, evidence paths, and review-gate status when applicable.

## Asset handling and Git safety

Current exclusions were verified on 2026-12-07:

- `/artifacts/` excludes extracted frames, screenshots, recordings, contact sheets, comparisons, and generated diagnostics.
- `/docs/reference/*.mp4` excludes the original local recording.
- `/public/assets/provisional/` excludes the provisional `mecha-full.glb` character asset.

Before every Hero commit:

1. inspect `git status` and `git diff`;
2. run `git check-ignore -v` on newly created reference/evidence/media paths;
3. inspect `git ls-files` for `.glb`, `.gltf`, `.mp4`, `.mov`, `.webm`, reference media, and generated artifacts;
4. commit only approved source, scripts, and review documentation;
5. stop and report before pushing if restricted media has become tracked or entered the proposed commit.

Do not move ignored reference assets into tracked directories merely to make them easier to access.

## Protocol baseline inspection

While establishing this protocol, the following files were opened and visually inspected:

- `artifacts/h3-master-storyboard/hard-cut/frame-286.jpg` (`00:09.533`): full-body iridescent character, centered/slightly left, with large cross-frame typography and graphic anchors.
- `artifacts/h3-master-storyboard/hard-cut/frame-287.jpg` (`00:09.567`): immediate extreme close-up; helmet and chest occupy the left, the large near shoulder projects toward center, and substantial right-side negative space remains.
- `artifacts/h3-1-6-e/reference-analysis/contact-sheet.png`: consecutive full-body hold into the one-frame close-up cut.
- `artifacts/h3-1-6-e/comparison-off-controlled-cinematic.png`: current H3.1.6-E variants, showing a much smaller central full-body subject, persistent `EXPLORER.` typography, a flatter green atmospheric field, and a different camera/scale relationship than the MACACO hold.

These observations document the protocol baseline only. They do not authorize or implement H3.1.7 camera or cinematic changes.
