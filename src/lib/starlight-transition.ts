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

export type StarlightZoomProfile = {
  sourceMaximum: number;
  targetMaximum: number;
};

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function smoothstep(start: number, end: number, value: number) {
  const normalized = clamp((value - start) / (end - start));
  return normalized * normalized * (3 - 2 * normalized);
}

function smootherstep(start: number, end: number, value: number) {
  const normalized = clamp((value - start) / (end - start));
  return normalized * normalized * normalized * (normalized * (normalized * 6 - 15) + 10);
}

function roundedLinear(start: number, end: number, value: number, softness = 0.035) {
  const normalized = clamp((value - start) / (end - start));
  const denominator = Math.sqrt(1 + softness * softness) - softness;
  return (Math.sqrt(normalized * normalized + softness * softness) - softness) / denominator;
}

function exponentialLerp(from: number, to: number, amount: number) {
  return from * Math.pow(to / from, amount);
}

export function sampleStarlightProgress(
  rawProgress: number,
  branch: StarlightBranch,
  zoomProfile?: StarlightZoomProfile,
): StarlightSample {
  const progress = clamp(rawProgress);
  const sourceMaximum = zoomProfile?.sourceMaximum ?? (branch === "midnight" ? 46 : 35);
  const targetMaximum = zoomProfile?.targetMaximum ?? (branch === "midnight" ? 41 : 28);
  const matchPoint = 0.49;
  const sourceApproach = 1 - roundedLinear(0.015, matchPoint, matchPoint - progress + 0.015);
  const targetRetreat = roundedLinear(matchPoint, 0.955, progress);
  const blend = smootherstep(0.462, 0.518, progress);
  const glint = Math.sin(Math.PI * blend) * 0.2;

  return {
    progress,
    sourceZoom: exponentialLerp(1, sourceMaximum, sourceApproach),
    sourceOpacity: Math.sqrt(1 - blend),
    targetZoom: exponentialLerp(targetMaximum, 1, targetRetreat),
    targetOpacity: Math.sqrt(blend),
    glintOpacity: glint,
    handoffOpacity: 1 - smoothstep(0.975, 1, progress),
  };
}
