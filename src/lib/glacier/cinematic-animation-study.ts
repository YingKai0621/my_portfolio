import type { CharacterClip } from "./manifest";

export type AnimationStudyCandidateId = "A" | "B" | "C";
export type AnimationStudyCameraView = "approved" | "front" | "side" | "three-quarter" | "rear";
export type AnimationStudyMode = "clip" | "candidate";

export type AnimationStudyCandidate = {
  id: AnimationStudyCandidateId;
  clip: CharacterClip;
  startTime: number;
  endTime: number;
  label: string;
};

/**
 * H3.1.6-A review candidates. These are authored GLB intervals selected from
 * rendered contact sheets; they are not production choreography decisions.
 */
export const ANIMATION_STUDY_CANDIDATES: Record<AnimationStudyCandidateId, AnimationStudyCandidate> = {
  A: {
    id: "A",
    clip: "power_on",
    startTime: 1.6,
    endTime: 2.13,
    label: "Authored continuity",
  },
  B: {
    id: "B",
    clip: "build",
    startTime: 0,
    endTime: 1.47,
    label: "Alternative authored interval",
  },
  C: {
    id: "C",
    clip: "power_on",
    startTime: .8,
    endTime: 1.33,
    label: "Reference-oriented silhouette",
  },
};

export const ANIMATION_STUDY_CLIP_DURATIONS: Record<CharacterClip, number> = {
  power_on: 2.666666746,
  build: 7.333333492,
  descent: 4.400000095,
  idle: 1.833333373,
};

export function parseAnimationStudyCandidate(value: string | null): AnimationStudyCandidateId {
  return value === "B" || value === "C" ? value : "A";
}

export function parseAnimationStudyCamera(value: string | null): AnimationStudyCameraView {
  return value === "front" || value === "side" || value === "three-quarter" || value === "rear"
    ? value
    : "approved";
}
