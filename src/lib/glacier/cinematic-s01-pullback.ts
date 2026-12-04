import { Box3, MathUtils, QuadraticBezierCurve3, Vector3 } from "three";

import { clamp01, ramp } from "./cinematic-shot-plan";

export const S01_PULLBACK_TRAVEL_DESKTOP = 2;
export const S01_PULLBACK_TRAVEL_MOBILE = 1.3;
export const S01_PULLBACK_DELIBERATE_TRAVEL_DESKTOP = 2.7;
export const S01_PULLBACK_DELIBERATE_TRAVEL_MOBILE = 1.65;

export type S01PullbackPacing = "current" | "deliberate";

export type S01PullbackBeat = "awake-hold" | "upper-body" | "full-body" | "wide-hold";

export type S01PullbackCameraPath = {
  sample(progress: number, position: Vector3, target: Vector3): S01PullbackBeat;
  bounds: Box3;
  startPosition: Vector3;
  startTarget: Vector3;
  upperPosition: Vector3;
  upperTarget: Vector3;
  widePosition: Vector3;
  wideTarget: Vector3;
  fov: number;
};

type Layer = HTMLElement | SVGElement;

function smootherstep(value: number) {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function getS01PullbackTravel(pacing: S01PullbackPacing, mobile: boolean) {
  if (pacing === "current") return mobile ? S01_PULLBACK_TRAVEL_MOBILE : S01_PULLBACK_TRAVEL_DESKTOP;
  return mobile ? S01_PULLBACK_DELIBERATE_TRAVEL_MOBILE : S01_PULLBACK_DELIBERATE_TRAVEL_DESKTOP;
}

export function getS01PullbackBeat(progress: number): S01PullbackBeat {
  const r = clamp01(progress);
  if (r < .15) return "awake-hold";
  if (r < .5) return "upper-body";
  if (r < .85) return "full-body";
  return "wide-hold";
}

/**
 * One authored perspective-camera path. The start values are the exact settled
 * H3.1.4-R1 camera; the end distance is calibrated once from the posed rig
 * bounds and current aspect ratio. No root scale, canvas scale or orbit is used.
 */
export function createS01PullbackCameraPath({
  startPosition,
  startTarget,
  fov,
  aspect,
  bounds,
}: {
  startPosition: Vector3;
  startTarget: Vector3;
  fov: number;
  aspect: number;
  bounds: Box3;
}): S01PullbackCameraPath {
  const safeAspect = Math.max(.35, aspect);
  const mobile = safeAspect < .78;
  const stableBounds = bounds.clone();
  const size = stableBounds.getSize(new Vector3());
  const center = stableBounds.getCenter(new Vector3());
  const direction = startPosition.clone().sub(startTarget).normalize();
  const startDistance = startPosition.distanceTo(startTarget);
  const verticalFov = MathUtils.degToRad(fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * safeAspect);
  const heightOccupancy = mobile ? .84 : .84;
  // The posed rig's axis-aligned bounds are conservative on portrait screens;
  // this calibrated allowance keeps the actual silhouette prominent without
  // clipping the head or feet in the approved 390px composition.
  const widthOccupancy = mobile ? 1 : .72;
  const heightDistance = size.y / (2 * Math.tan(verticalFov / 2) * heightOccupancy);
  const widthDistance = size.x / (2 * Math.tan(horizontalFov / 2) * widthOccupancy);
  const wideDistance = Math.max(heightDistance, widthDistance) + size.z * (mobile ? .08 : .16);
  const screenOffset = mobile ? 0 : size.x * .13;

  const wideTarget = center.clone();
  wideTarget.x -= screenOffset;
  wideTarget.y = stableBounds.min.y + size.y * (mobile ? .5 : .48);
  const widePosition = wideTarget.clone().addScaledVector(direction, wideDistance);

  const upperTarget = startTarget.clone().lerp(
    new Vector3(center.x - screenOffset * .38, stableBounds.min.y + size.y * .64, center.z),
    .72,
  );
  const upperDistance = MathUtils.lerp(startDistance, wideDistance, mobile ? .48 : .52);
  const upperPosition = upperTarget.clone().addScaledVector(direction, upperDistance);
  // One quadratic trajectory is C1 throughout and is solved to pass through
  // the upper-body keyframe at t=.5. The global smootherstep envelope supplies
  // the intended gentle start/end without forcing velocity to zero at r=.50.
  const positionControl = upperPosition.clone().multiplyScalar(2)
    .addScaledVector(startPosition, -.5)
    .addScaledVector(widePosition, -.5);
  const targetControl = upperTarget.clone().multiplyScalar(2)
    .addScaledVector(startTarget, -.5)
    .addScaledVector(wideTarget, -.5);
  const positionCurve = new QuadraticBezierCurve3(startPosition.clone(), positionControl, widePosition.clone());
  const targetCurve = new QuadraticBezierCurve3(startTarget.clone(), targetControl, wideTarget.clone());

  return {
    bounds: stableBounds,
    startPosition: startPosition.clone(),
    startTarget: startTarget.clone(),
    upperPosition,
    upperTarget,
    widePosition,
    wideTarget,
    fov,
    sample(progress, position, target) {
      const r = clamp01(progress);
      if (r <= .15) {
        position.copy(startPosition);
        target.copy(startTarget);
      } else if (r < .85) {
        const mix = smootherstep((r - .15) / .7);
        positionCurve.getPoint(mix, position);
        targetCurve.getPoint(mix, target);
      } else {
        position.copy(widePosition);
        target.copy(wideTarget);
      }
      return getS01PullbackBeat(r);
    },
  };
}

function setLayer(layer: Layer | null, opacity: number, x = 0, y = 0) {
  if (!layer) return;
  const bounded = clamp01(opacity);
  layer.style.opacity = bounded.toFixed(4);
  layer.style.visibility = bounded > .002 ? "visible" : "hidden";
  layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
}

/** One deterministic HUD-withdrawal and narrative-reveal sampler. */
export function createS01PullbackDomController(stage: HTMLElement) {
  const diagnostics = stage.querySelector<HTMLElement>(".s01-hud-diagnostic");
  const activity = stage.querySelector<HTMLElement>(".s01-hud-activity");
  const initialization = stage.querySelector<HTMLElement>(".s01-hud-init");
  const signal = stage.querySelector<HTMLElement>(".s01-hud-signal");
  const system = stage.querySelector<HTMLElement>(".s01-hud-system");
  const unit = stage.querySelector<HTMLElement>(".s01-hud-unit");
  const core = stage.querySelector<HTMLElement>(".s01-hud-core");
  const registration = stage.querySelector<HTMLElement>(".s01-hud-registration");
  const fragments = stage.querySelector<HTMLElement>(".s01-hud-fragments");
  const story = stage.querySelector<HTMLElement>(".s01-pullback-story");
  const graphics = stage.querySelector<HTMLElement>(".s01-pullback-graphics");
  const touched = [diagnostics, activity, initialization, signal, system, unit, core, registration, fragments, story, graphics]
    .filter((layer): layer is HTMLElement => Boolean(layer));
  const initialStyles = new Map(touched.map(layer => [layer, layer.getAttribute("style")]));

  return {
    setProgress(value: number) {
      const r = clamp01(value);
      const withdraw = (start: number, end: number) => 1 - ramp(r, start, end);
      setLayer(diagnostics, withdraw(.18, .4), -ramp(r, .18, .4) * 12, 5);
      setLayer(activity, withdraw(.18, .4), ramp(r, .18, .4) * 12, 5);
      setLayer(initialization, withdraw(.28, .55), -ramp(r, .28, .55) * 15, 0);
      setLayer(signal, withdraw(.28, .55), ramp(r, .28, .55) * 15, 0);
      setLayer(system, withdraw(.4, .7), -ramp(r, .4, .7) * 10, 0);
      setLayer(unit, withdraw(.4, .7), ramp(r, .4, .7) * 10, 0);
      setLayer(core, withdraw(.4, .7), ramp(r, .4, .7) * 9, 0);
      setLayer(registration, withdraw(.6, .85));
      setLayer(fragments, withdraw(.6, .85));

      const storyReveal = ramp(r, .68, .84);
      setLayer(story, storyReveal, (1 - storyReveal) * -24, (1 - storyReveal) * 10);
      setLayer(graphics, ramp(r, .72, .87), (1 - ramp(r, .72, .87)) * 18, 0);
      if (story) {
        story.inert = storyReveal < .5;
        story.setAttribute("aria-hidden", String(storyReveal < .02));
      }
      stage.dataset.s01PullbackProgress = r.toFixed(4);
      stage.dataset.s01PullbackBeat = getS01PullbackBeat(r);
      stage.dataset.s01PullbackHudVisibility = [
        diagnostics, activity, initialization, signal, system, unit, core, registration, fragments,
      ].map(layer => layer?.style.opacity ?? "0").join(",");
      stage.dataset.s01PullbackTypeVisibility = storyReveal.toFixed(4);
    },
    dispose() {
      for (const [layer, style] of initialStyles) {
        if (style === null) layer.removeAttribute("style");
        else layer.setAttribute("style", style);
      }
      if (story) {
        story.inert = false;
        story.removeAttribute("aria-hidden");
      }
      delete stage.dataset.s01PullbackProgress;
      delete stage.dataset.s01PullbackBeat;
      delete stage.dataset.s01PullbackHudVisibility;
      delete stage.dataset.s01PullbackTypeVisibility;
    },
  };
}
