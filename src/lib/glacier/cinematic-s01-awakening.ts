import { clamp01 } from "./cinematic-shot-plan";

export const S01_AWAKENING_TRAVEL_DESKTOP = 1.8;
export const S01_AWAKENING_TRAVEL_MOBILE = 1.15;
export const S01_DORMANT_HEAD_PITCH = -.1571;

export type S01AwakeningPolishVariant = "baseline" | "assertive" | "cinematic";

export type S01AwakeningBeat = "dormant" | "power" | "head-raise" | "awake";

export type S01AwakeningSample = {
  progress: number;
  beat: S01AwakeningBeat;
  power: number;
  emphasis: number;
  settled: number;
  headMix: number;
  headPitch: number;
  visorBoost: number;
  reflectionBoost: number;
  hudResponse: number;
  coreOffsetDegrees: number;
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

export function parseS01AwakeningPolishVariant(value: string | null): S01AwakeningPolishVariant {
  return value === "assertive" || value === "cinematic" ? value : "baseline";
}

function awakeHeadPitch(variant: S01AwakeningPolishVariant) {
  if (variant === "assertive") return 3 * Math.PI / 180;
  if (variant === "cinematic") return 5 * Math.PI / 180;
  return 0;
}

/**
 * Pure, reversible H3.1.4 choreography. The head returns from the verified R8
 * dormant offset to the authored neutral pose without overshoot; camera, neck,
 * torso, shoulders and root remain outside this sampler.
 */
export function sampleS01Awakening(
  progress: number,
  variant: S01AwakeningPolishVariant = "baseline",
): S01AwakeningSample {
  const q = clamp01(progress);
  const power = interval(q, .2, .4);
  const emphasis = interval(q, .4, .62) * (1 - interval(q, .72, .9));
  const settled = interval(q, .72, .9);
  const headMix = interval(q, .4, .85);
  const polished = variant !== "baseline";
  const visorBoost = polished
    ? Math.max(0, .13 * power + .15 * emphasis - .01 * settled)
    : .38 * power;
  const reflectionBoost = polished
    ? Math.max(0, .025 * power + .035 * emphasis + .005 * settled)
    : 0;
  const hudResponse = polished
    ? Math.max(0, Math.min(1, .6 * power + .4 * emphasis - .25 * settled))
    : power;
  const coreOffsetDegrees = polished ? 10 * power + 12 * emphasis - 4 * settled : 0;
  const finalPitch = awakeHeadPitch(variant);
  return {
    progress: q,
    beat: getS01AwakeningBeat(q),
    power,
    emphasis,
    settled,
    headMix,
    headPitch: S01_DORMANT_HEAD_PITCH + (finalPitch - S01_DORMANT_HEAD_PITCH) * headMix,
    visorBoost,
    reflectionBoost,
    hudResponse,
    coreOffsetDegrees,
  };
}
