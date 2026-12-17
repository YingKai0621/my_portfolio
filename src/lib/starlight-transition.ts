export type StarlightBranch = "midnight" | "morning";

export type StarlightSample = {
  progress: number;
  sourceZoom: number;
  sourceOpacity: number;
  targetZoom: number;
  targetOpacity: number;
  glintOpacity: number;
  handoffOpacity: number;
};

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function smoothstep(start: number, end: number, value: number) {
  const normalized = clamp((value - start) / (end - start));
  return normalized * normalized * (3 - 2 * normalized);
}

function exponentialLerp(from: number, to: number, amount: number) {
  return from * Math.pow(to / from, amount);
}

export function sampleStarlightProgress(
  rawProgress: number,
  branch: StarlightBranch,
): StarlightSample {
  const progress = clamp(rawProgress);
  const sourceMaximum = branch === "midnight" ? 11.5 : 9.5;
  const targetMaximum = branch === "midnight" ? 10.75 : 8.75;
  const sourceApproach = smoothstep(0.04, 0.43, progress);
  const targetRetreat = smoothstep(0.45, 0.92, progress);
  const overlapIn = smoothstep(0.39, 0.53, progress);
  const overlapOut = smoothstep(0.44, 0.58, progress);
  const glintIn = smoothstep(0.36, 0.47, progress);
  const glintOut = 1 - smoothstep(0.5, 0.64, progress);

  return {
    progress,
    sourceZoom: exponentialLerp(1, sourceMaximum, sourceApproach),
    sourceOpacity: 1 - overlapOut,
    targetZoom: exponentialLerp(targetMaximum, 1, targetRetreat),
    targetOpacity: overlapIn,
    glintOpacity: glintIn * glintOut,
    handoffOpacity: 1 - smoothstep(0.965, 1, progress),
  };
}
