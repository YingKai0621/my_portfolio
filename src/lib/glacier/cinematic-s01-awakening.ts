import { clamp01 } from "./cinematic-shot-plan";

export const S01_AWAKENING_TRAVEL_DESKTOP = 1.8;
export const S01_AWAKENING_TRAVEL_MOBILE = 1.15;
export const S01_DORMANT_HEAD_PITCH = -.1571;
export const S01_AWAKE_HEAD_PITCH = 0;

export type S01AwakeningBeat = "dormant" | "power" | "head-raise" | "awake";

export type S01AwakeningSample = {
  progress: number;
  beat: S01AwakeningBeat;
  power: number;
  headMix: number;
  headPitch: number;
};

function smootherstep(value: number) {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function interval(value: number, start: number, end: number) {
  return smootherstep((value - start) / (end - start));
}

export function getS01AwakeningBeat(progress: number): S01AwakeningBeat {
  const q = clamp01(progress);
  if (q < .2) return "dormant";
  if (q < .4) return "power";
  if (q < .85) return "head-raise";
  return "awake";
}

/**
 * Pure, reversible H3.1.4 choreography. The head returns from the verified R8
 * dormant offset to the authored neutral pose without overshoot; camera, neck,
 * torso, shoulders and root remain outside this sampler.
 */
export function sampleS01Awakening(progress: number): S01AwakeningSample {
  const q = clamp01(progress);
  const power = interval(q, .2, .4);
  const headMix = interval(q, .4, .85);
  return {
    progress: q,
    beat: getS01AwakeningBeat(q),
    power,
    headMix,
    headPitch: S01_DORMANT_HEAD_PITCH + (S01_AWAKE_HEAD_PITCH - S01_DORMANT_HEAD_PITCH) * headMix,
  };
}
