import { clamp01 } from "./cinematic-shot-plan";

export const S01_ASCENT_TRAVEL_DESKTOP = 2.6;
export const S01_ASCENT_TRAVEL_MOBILE = 1.65;
export const S01_ASCENT_BOUNDARY_TOLERANCE_PX = .5;

export type S01AscentVariant = "restrained" | "cinematic";
export type S01AirborneCompositionVariant = "baseline" | "editorial" | "integrated";
export type S01AscentBeat = "preparation" | "lift-off" | "ascension" | "airborne-hold";
export type S01AscentDiagnosticView = "approved" | "front" | "side";

export type S01AscentSample = {
  progress: number;
  beat: S01AscentBeat;
  sourceIdleMix: number;
  transitionProgress: number;
  travelProgress: number;
  cameraProgress: number;
  cinematicDisplacement: number;
  cameraLift: number;
  cameraRetreat: number;
};

function smootherstep(value: number) {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function parseS01AscentVariant(value: string | null): S01AscentVariant {
  return value === "restrained" ? "restrained" : "cinematic";
}

export function parseS01AirborneCompositionVariant(value: string | null): S01AirborneCompositionVariant {
  return value === "editorial" || value === "integrated" ? value : "baseline";
}

/**
 * Convert the intended sub-pixel boundary guard into the same viewport-travel
 * units used by the sequence mapper. `scrollRangePx` is the actual rounded
 * ScrollTrigger range, not an assumed viewport height.
 */
export function getS01AscentBoundaryToleranceTravel(
  totalTravel: number,
  scrollRangePx: number,
  tolerancePx = S01_ASCENT_BOUNDARY_TOLERANCE_PX,
) {
  const safeTravel = Math.max(Number.EPSILON, Math.abs(totalTravel));
  const safeRange = Math.max(1, Math.abs(scrollRangePx));
  return Math.max(0, tolerancePx) / (safeRange / safeTravel);
}

export function hasReachedS01AscentSegment(
  ascentDistance: number,
  totalTravel: number,
  scrollRangePx: number,
  tolerancePx = S01_ASCENT_BOUNDARY_TOLERANCE_PX,
) {
  return ascentDistance > getS01AscentBoundaryToleranceTravel(totalTravel, scrollRangePx, tolerancePx);
}

export function parseS01AscentDiagnosticView(value: string | null): S01AscentDiagnosticView {
  return value === "front" || value === "side" ? value : "approved";
}

export function getS01AscentTravel(mobile: boolean) {
  return mobile ? S01_ASCENT_TRAVEL_MOBILE : S01_ASCENT_TRAVEL_DESKTOP;
}

export function getS01AscentBeat(progress: number): S01AscentBeat {
  const a = clamp01(progress);
  if (a < .15) return "preparation";
  if (a < .4) return "lift-off";
  if (a < .85) return "ascension";
  return "airborne-hold";
}

/**
 * Deterministic H3.1.6-B blocking. Distances are expressed in normalized
 * Three.js scene units after the source GLB has been scaled to characterHeight.
 * Skeletal root-motion extraction is applied separately in cinematic-scene.
 */
export function sampleS01Ascent(
  progress: number,
  variant: S01AscentVariant,
  characterHeight: number,
  mobile: boolean,
): S01AscentSample {
  const a = clamp01(progress);
  const sourceIdleMix = smootherstep(a / .15);
  const transitionProgress = clamp01((a - .15) / .7);
  const travelProgress = smootherstep((a - .15) / .7);
  const cameraProgress = smootherstep((a - .36) / .49);
  const mobileScale = mobile ? .82 : 1;
  const distanceRatio = variant === "restrained" ? .22 : .34;
  const cameraRatio = variant === "restrained" ? .72 : .78;
  const retreatRatio = variant === "restrained" ? .58 : .64;
  const cinematicDisplacement = characterHeight * distanceRatio * mobileScale * travelProgress;
  const cameraLift = characterHeight * distanceRatio * mobileScale * cameraRatio * cameraProgress;
  const cameraRetreat = characterHeight * retreatRatio * mobileScale * travelProgress;

  return {
    progress: a,
    beat: getS01AscentBeat(a),
    sourceIdleMix,
    transitionProgress,
    travelProgress,
    cameraProgress,
    cinematicDisplacement,
    cameraLift,
    cameraRetreat,
  };
}
