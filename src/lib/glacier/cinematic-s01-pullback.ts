import { Box3, MathUtils, QuadraticBezierCurve3, Vector3 } from "three";

import { clamp01, ramp } from "./cinematic-shot-plan";
import type { S01AirborneCompositionVariant, S01AirborneFramingVariant } from "./cinematic-s01-ascent";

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

function setGraphic(layer: HTMLElement | null, opacity: number, x = 0, y = 0, scaleX = 1) {
  if (!layer) return;
  const bounded = clamp01(opacity);
  layer.style.opacity = bounded.toFixed(4);
  layer.style.visibility = bounded > .002 ? "visible" : "hidden";
  layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scaleX(${scaleX.toFixed(4)})`;
}

/** One deterministic HUD-withdrawal and narrative-reveal sampler. */
export function createS01PullbackDomController(
  stage: HTMLElement,
  airborneComposition: S01AirborneCompositionVariant = "baseline",
  airborneFraming: S01AirborneFramingVariant = "baseline",
) {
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
  const storyTitle = story?.querySelector<HTMLElement>("p") ?? null;
  const graphics = stage.querySelector<HTMLElement>(".s01-pullback-graphics");
  const airborne = stage.querySelector<HTMLElement>(".s01-airborne-graphics");
  const horizon = stage.querySelector<HTMLElement>(".s01-airborne-horizon");
  const riseRail = stage.querySelector<HTMLElement>(".s01-airborne-rise-rail");
  const registerLeft = stage.querySelector<HTMLElement>(".s01-airborne-register-left");
  const registerRight = stage.querySelector<HTMLElement>(".s01-airborne-register-right");
  const constellation = stage.querySelector<HTMLElement>(".s01-airborne-constellation");
  const fragmentsLeft = stage.querySelector<HTMLElement>(".s01-airborne-fragments-left");
  const fragmentsRight = stage.querySelector<HTMLElement>(".s01-airborne-fragments-right");
  const touched = [
    diagnostics, activity, initialization, signal, system, unit, core, registration, fragments, story, storyTitle, graphics,
    airborne, horizon, riseRail, registerLeft, registerRight, constellation, fragmentsLeft, fragmentsRight,
  ]
    .filter((layer): layer is HTMLElement => Boolean(layer));
  const initialStyles = new Map(touched.map(layer => [layer, layer.getAttribute("style")]));
  let ascentActive = false;
  let pullbackProgress = 0;
  let ascentProgress = 0;
  let ascentSegmentReached = false;

  const resetAirborneLayers = () => {
    setGraphic(airborne, 0);
    setGraphic(horizon, 0, -18, 0, .18);
    setGraphic(riseRail, 0, 0, 20, 1);
    setGraphic(registerLeft, 0, -12);
    setGraphic(registerRight, 0, 12);
    setGraphic(constellation, 0, 0, 12);
    setGraphic(fragmentsLeft, 0, -10, 8);
    setGraphic(fragmentsRight, 0, 10, -8);
    if (story) story.style.zIndex = "6";
    if (storyTitle) {
      storyTitle.style.color = "";
      storyTitle.style.webkitTextStroke = "";
    }
  };

  const renderComposition = () => {
    const r = pullbackProgress;
    const storyReveal = ramp(r, .68, .84);
    const graphicReveal = ramp(r, .72, .87);
    ascentActive = ascentSegmentReached && airborneComposition !== "baseline";

    if (!ascentActive) {
      setLayer(story, storyReveal, (1 - storyReveal) * -24, (1 - storyReveal) * 10);
      setLayer(graphics, graphicReveal, (1 - graphicReveal) * 18, 0);
      if (story) {
        story.inert = storyReveal < .5;
        story.setAttribute("aria-hidden", String(storyReveal < .02));
        story.style.zIndex = "6";
      }
      if (storyTitle) {
        storyTitle.style.color = "";
        storyTitle.style.webkitTextStroke = "";
      }
      resetAirborneLayers();
      return;
    }

    const a = ascentProgress;
    const lift = ramp(a, .15, .4);
    const ascend = ramp(a, .4, .85);
    const resolve = ramp(a, .85, 1);
    const isIntegrated = airborneComposition === "integrated";
    const mobile = window.innerWidth < 768;
    const framingOffset = airborneFraming === "immersive" ? .045 : airborneFraming === "monumental" ? .075 : 0;
    const framingScale = airborneFraming === "immersive" ? .035 : airborneFraming === "monumental" ? .06 : 0;
    const integratedOffset = mobile ? 0 : window.innerWidth * ((.12 - framingOffset * .55) * lift + (.08 - framingOffset * .45) * ascend);
    const storyX = isIntegrated ? integratedOffset : -lift * 12 - ascend * 8;
    const storyY = isIntegrated ? -lift * (mobile ? 18 : 74) - ascend * (mobile ? 16 : 42) : -lift * 30 - ascend * 48;
    const storyScale = isIntegrated
      ? 1 + lift * (mobile ? .015 : .08 - framingScale * .55) + ascend * (mobile ? .015 : .08 - framingScale * .45)
      : 1 - lift * .035;
    if (story) {
      story.inert = false;
      story.setAttribute("aria-hidden", "false");
      story.style.opacity = "1";
      story.style.visibility = "visible";
      story.style.zIndex = isIntegrated && !mobile && a >= .4 ? "3" : "6";
      story.style.transform = `translate3d(${storyX.toFixed(2)}px, ${storyY.toFixed(2)}px, 0) scale(${storyScale.toFixed(4)})`;
    }
    if (storyTitle) {
      const outline = isIntegrated && !mobile ? ramp(a, .36, .58) : 0;
      storyTitle.style.color = `rgb(242 245 239 / ${(1 - outline * .78).toFixed(4)})`;
      storyTitle.style.webkitTextStroke = outline > .001
        ? `${(outline * 1.15).toFixed(3)}px rgb(242 245 239 / ${(outline * .9).toFixed(4)})`
        : "";
    }
    if (graphics) {
      const oldGraphicOpacity = 1 - ascend * (isIntegrated ? .72 : .46);
      graphics.style.opacity = oldGraphicOpacity.toFixed(4);
      graphics.style.visibility = oldGraphicOpacity > .002 ? "visible" : "hidden";
      graphics.style.transform = `translate3d(0, ${(-ascend * 9).toFixed(2)}px, 0)`;
    }

    const compositionReveal = ramp(a, .15, .28);
    setGraphic(airborne, compositionReveal);
    setGraphic(horizon, ramp(a, .17, .4), -18 * (1 - lift), 0, .18 + lift * .82);
    setGraphic(riseRail, ramp(a, .22, .48), 0, 22 * (1 - lift), 1);
    setGraphic(registerLeft, ramp(a, .28, .5), -14 * (1 - ascend), 0);
    setGraphic(registerRight, ramp(a, .36, .62), 14 * (1 - ascend), 0);
    setGraphic(constellation, ramp(a, .44, .72), 0, 14 * (1 - ascend));
    setGraphic(fragmentsLeft, ramp(a, .5, .78), -10 * (1 - ascend), 8 * (1 - ascend));
    setGraphic(fragmentsRight, ramp(a, .58, .84), 10 * (1 - ascend), -8 * (1 - ascend));
    if (resolve > 0 && airborne) airborne.style.opacity = (compositionReveal * (1 - resolve * .08)).toFixed(4);
  };

  return {
    setProgress(value: number) {
      const r = clamp01(value);
      pullbackProgress = r;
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

      renderComposition();
      stage.dataset.s01PullbackProgress = r.toFixed(4);
      stage.dataset.s01PullbackBeat = getS01PullbackBeat(r);
      stage.dataset.s01PullbackHudVisibility = [
        diagnostics, activity, initialization, signal, system, unit, core, registration, fragments,
      ].map(layer => layer?.style.opacity ?? "0").join(",");
      stage.dataset.s01PullbackTypeVisibility = ramp(r, .68, .84).toFixed(4);
    },
    setAscentProgress(value: number, segmentReached: boolean) {
      const a = clamp01(value);
      ascentProgress = a;
      ascentSegmentReached = segmentReached;
      stage.dataset.s01AirborneComposition = airborneComposition;
      stage.dataset.s01AirborneFraming = airborneFraming;
      stage.dataset.s01AirborneProgress = a.toFixed(4);
      renderComposition();
      stage.dataset.s01AirborneActive = String(ascentActive);
      stage.dataset.s01AirborneGraphicVisibility = [
        horizon, riseRail, registerLeft, registerRight, constellation, fragmentsLeft, fragmentsRight,
      ].map(layer => layer?.style.opacity ?? "0").join(",");
    },
    setAmbientTime(elapsedSeconds: number) {
      if (!ascentActive) return;
      const driftX = Math.sin(elapsedSeconds * .31) * 3.2;
      const driftY = Math.cos(elapsedSeconds * .23) * 2.4;
      if (constellation) constellation.style.translate = `${driftX.toFixed(2)}px ${driftY.toFixed(2)}px`;
      if (fragmentsLeft) fragmentsLeft.style.translate = `0 ${(-driftY * .6).toFixed(2)}px`;
      if (fragmentsRight) fragmentsRight.style.translate = `0 ${(driftY * .75).toFixed(2)}px`;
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
      delete stage.dataset.s01AirborneComposition;
      delete stage.dataset.s01AirborneFraming;
      delete stage.dataset.s01AirborneProgress;
      delete stage.dataset.s01AirborneActive;
      delete stage.dataset.s01AirborneGraphicVisibility;
    },
  };
}
