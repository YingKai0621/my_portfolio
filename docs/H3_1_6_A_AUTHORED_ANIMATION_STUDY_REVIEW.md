# H3.1.6-A — Authored Full-Body Pose & Animation Study

## Review gate

**Status:** ready for owner review. No candidate has been integrated into the production cinematic timeline.

This study resumes from commit `0acb25884b1f69ae1d54b5b6c0386fd8faf8bd36`. The approved H3.1.5-R1 pullback camera, target, framing, `270vh` desktop / `165vh` mobile scroll distance, and S01 opening composition remain unchanged. The study is development-only and query-gated.

The older `H3_MASTER_STORYBOARD.md` uses H3.1.6 for the broader S04 full-body framing concept. The current owner-approved execution sequence subdivides that work: H3.1.6-A is only the authored animation study; ascent integration and production choreography belong to later gates.

## Reference inspection

### Verified observations

The supplied recording at `docs/reference/Screen Recording 2026-11-27 232138.mp4` was decoded locally with FFmpeg. The inspected interval is **recording time 00:03.300–00:09.533**, not normalized animation time.

- The reference evolves from mechanical-detail and partial-body framing into a readable full-body silhouette.
- The strongest full-body composition is allowed to breathe instead of immediately cutting away.
- Legs remain elongated and visually light; the feet point downward rather than settling into a grounded standing pose.
- Head, shoulders and arms continue small authored changes while the overall body composition remains stable.
- The apparent travel cannot be attributed to skeleton root motion, character transform or camera motion from video pixels alone.

Representative decoded evidence is stored locally under `artifacts/h3-1-6-a/reference/`. Those captures are review evidence only and remain ignored by Git.

### Technical hypothesis

The reference likely combines an authored full-body clip with independent camera/character travel. This is a hypothesis, not a verified implementation detail. H3.1.6-A therefore keeps clip pose selection separate from future world-space ascent orchestration.

## GLB animation audit

The ignored local model `public/assets/provisional/mecha-full.glb` was decoded without modifying or copying it. All four authored clips were sampled at 0–100% in 10% increments and at candidate landmarks.

| Clip | Exact duration | Channels | Animated bones | Translation | Rotation | Finger tracks | Study finding |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `power_on` | 2.666666746 s | 65 | 63 | 12 | 53 | 15 | Only clip with several readable upright/elongated intervals; late clip contains a large hips translation. |
| `build` | 7.333333492 s | 62 | 60 | 12 | 50 | 15 | Authored airborne gestures, but its hips position starts near the high root state inherited from `power_on`. |
| `descent` | 4.400000095 s | 65 | 63 | 15 | 50 | 15 | Large descending/folding motion; unsuitable as the primary ascent source. |
| `idle` | 1.833333373 s | 62 | 60 | 15 | 47 | 12 | Approved S01 source; remains crouched with one lifted knee. |

All clips animate `Hips_Jt` translation and rotation. Head, neck, spine and shoulder tracks are also authored, so production integration must not stack arbitrary manual rotations on them.

### Root-motion findings

- `idle` keeps hips Y near `79.67–80.49` in asset-local units.
- `power_on` stays near Y `157.95` early, descends through Y `140.48` and `93.34`, then ends at Y `511.54`.
- `build` remains near Y `506.46–511.62` for the entire clip.
- `descent` begins near Y `509.57`, falls toward Y `59.23`, then settles near Y `80.08`.
- The outer scene/model root remains unchanged in raw diagnostics. The motion above is authored on the skeleton hips track.

Raw and hips-normalized presentations are both available in the study. Normalization is a diagnostic view only; it is not a production decision.

## Candidate study

The transition source is always the approved authored `idle` pose at **0.48 s**. Candidate time and blend weight are sampled absolutely from review progress, making forward, reverse and repeated seeks deterministic.

| Candidate | Authored interval | Intent | Visual result | Root-motion risk |
| --- | --- | --- | --- | --- |
| **A — Authored continuity** | `power_on` 1.60–2.13 s | Preserve a physically active transition and reach an upright pose. | Energetic rise with clear head/torso/limb development; final silhouette is dynamic rather than neutral. | Moderate. The interval crosses a substantial hips-height change and requires separate framing/travel decisions. |
| **B — Alternative authored interval** | `build` 0.00–1.47 s | Test the long authored build clip. | The authored pose is usable in normalized diagnostic views, but raw root motion exits the approved frame almost immediately. | High. It starts around hips Y `511.62`, far from the approved idle root state. Rejected as a direct H3.1.6-B source. |
| **C — Reference-oriented silhouette** | `power_on` 0.80–1.33 s | Favor a clean, elongated, full-body silhouette resembling the reference rhythm. | Strongest neutral full-body read across front, side, three-quarter and rear diagnostics. It does not itself supply the required world-space ascent. | Low inside this interval; future ascent must remain an explicit independent transform/camera decision. |

### Transition behavior

- Blend curve: smootherstep from `idle@0.48` to the target authored interval.
- The approved S01 `+3°` head offset exists at progress 0 and is smoothly released by progress `0.65`, preventing it from stacking on authored target head motion.
- No manual root, torso, spine, shoulder or limb rotation was introduced.
- At progress `0`, `.25`, `.5`, `.75` and `1`, eight repeated samples and a reverse-then-return sample produced maximum pose deltas of approximately `0.00000241–0.00000342`; outer-root position and rotation deltas remained zero.
- Candidate B visibly leaves the raw approved camera frame. This is retained as evidence rather than hidden by an automatic camera correction.

## Recommendation

**Recommend Candidate C as the pose source to carry into H3.1.6-B review**, because it provides the cleanest full-body silhouette and the closest match to the reference's composed, elongated character read. This is not an automatic production selection.

Candidate A should remain the fallback if the owner prefers more authored bodily energy during the transition. Candidate B should not proceed as a direct source because its inherited high hips root creates an immediate framing discontinuity.

The owner must approve C, select A instead, or request another authored interval before ascent integration begins.

## Development-only review controls

The study defaults to a static frame. Playback starts only after the reviewer activates **Play**; it pauses when the document is hidden or the stage leaves the viewport. Reduced-motion mode keeps the study static.

Controls provide:

- raw clip / candidate mode;
- clip and candidate selection;
- exact time, normalized clip progress and transition progress;
- forward and reverse seeking;
- play, pause and reset;
- approved, front, side, three-quarter and rear cameras;
- raw and hips-normalized root presentation;
- live clip, weights, root, hips, bounds and camera diagnostics.

Preview URLs:

- [Study controls — Candidate C](http://localhost:3000/en?cinematicS01=diagnostic&s01AnimationStudy=1&s01StudyMode=candidate&s01StudyCandidate=C&s01StudyProgress=1&s01StudyView=three-quarter)
- [Candidate A — approved camera](http://localhost:3000/en?cinematicS01=diagnostic&s01AnimationStudy=1&s01StudyMode=candidate&s01StudyCandidate=A&s01StudyProgress=1&s01StudyView=approved)
- [Candidate B — raw root evidence](http://localhost:3000/en?cinematicS01=diagnostic&s01AnimationStudy=1&s01StudyMode=candidate&s01StudyCandidate=B&s01StudyProgress=1&s01StudyView=approved)
- [Full `power_on` clip](http://localhost:3000/en?cinematicS01=diagnostic&s01AnimationStudy=1&s01StudyMode=clip&s01StudyClip=power_on&s01StudyTime=1.33&s01StudyView=three-quarter&s01StudyRoot=normalized)

The query-gated review code is disabled in production builds. Normal `/en` behavior and the production timeline are untouched.

## Local evidence inventory

Generated evidence is intentionally ignored by Git:

- `artifacts/h3-1-6-a/reference/` — decoded MACACO reference interval and contact sheets.
- `artifacts/h3-1-6-a/clips/` — 0–100% contact sheets and exact sample frames for all four GLB clips.
- `artifacts/h3-1-6-a/comparisons/` — idle/A/B/C comparisons from approved, front, side, three-quarter and rear views.
- `artifacts/h3-1-6-a/transitions/` — forward and reverse candidate videos plus compact comparison.
- `artifacts/h3-1-6-a/native/` — normalized native clip playback.
- `artifacts/h3-1-6-a/root-motion/` — raw root-motion playback.
- `artifacts/h3-1-6-a/rig-animation-diagnostics.json` — track inventory, transforms and deterministic sampling results.
- `artifacts/h3-1-6-a/browser-evidence.json` — capture diagnostics and browser event log.

The browser log contains no React, hydration or Next.js runtime error. A pre-existing missing `/favicon.ico` request and expected headless SwiftShader/readback warnings were recorded; they are unrelated to this study.

## Validation

- TypeScript: **PASS** — `npm run typecheck`.
- ESLint: **PASS** — `npm run lint`.
- H3.1.6-A rig diagnostics: **PASS** — full clip inventory plus deterministic repeated/reverse sampling.
- Existing H2.8 rig diagnostics: **PASS** after extending its TypeScript resolver for the new development-only study module; the known lightweight diagnostic-hierarchy SSC binding warnings remain unchanged.
- Existing H3.1.5-R1 camera diagnostics: **PASS** — zero start and end-hold error, continuous midpoint path retained.
- Manual browser inspection: completed for all clips, A/B/C, five camera views, raw/normalized root and forward/reverse transitions.
- Playwright: **DEFERRED** per project workflow; not installed or executed.
- Production build: not run, per phase constraint.

## Scope confirmation

- No production Hero integration.
- No ascent choreography.
- No production camera, target, framing or timeline changes.
- No new dependency.
- No GLB, reference recording or generated evidence tracked by Git.
- Stop at H3.1.6-A review gate.
