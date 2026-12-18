"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import {
  sampleStarlightProgress,
  type StarlightBranch,
  type StarlightZoomProfile,
} from "@/lib/starlight-transition";
import {
  LIVING_COSMOS_MIDNIGHT_TARGET,
  livingCosmosFallbackPath,
  selectLivingCosmosTier,
  type LivingCosmosTier,
} from "@/lib/living-cosmos-assets";

const SOURCE_SIZE = { width: 1671, height: 941 } as const;
const TARGET_SIZE = { width: 1670, height: 941 } as const;
const SOURCE_LANDMARK = {
  midnight: { x: 341.05, y: 200.55 },
  morning: { x: 351, y: 440 },
} as const;
const TARGET_LANDMARK = {
  midnight: { x: 1352.85, y: 90.85 },
  morning: { x: 1264, y: 655 },
} as const;
const FOCUS = {
  midnight: { x: 0.5, y: 0.46 },
  morning: { x: 0.52, y: 0.53 },
} as const;
const SOURCE_CLEAR_RADIUS = {
  midnight: 18.5,
  morning: 23.5,
} as const;
const SOURCE_ZOOM_LIMITS = {
  midnight: { minimum: 42, maximum: 56 },
  morning: { minimum: 34, maximum: 44 },
} as const;
const TARGET_ZOOM_RATIO = {
  midnight: 1,
  morning: 0.9,
} as const;

type StarlightTransitionProps = {
  playground: ReactNode;
  contact: ReactNode;
  livingCosmosPreview?: boolean;
};

type Measurements = {
  start: number;
  end: number;
  sourceLeft: number;
  sourceTop: number;
  sourceWidth: number;
  sourceHeight: number;
  viewportWidth: number;
  viewportHeight: number;
};

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function smoothstep(start: number, end: number, value: number) {
  const normalized = clamp((value - start) / (end - start));
  return normalized * normalized * (3 - 2 * normalized);
}

function deriveZoomProfile(
  branch: StarlightBranch,
  measurements: Measurements,
  focusX: number,
): StarlightZoomProfile {
  const sourcePixelsPerCssPixel = measurements.sourceWidth / SOURCE_SIZE.width;
  const clearRadius = SOURCE_CLEAR_RADIUS[branch] * sourcePixelsPerCssPixel;
  const farthestHorizontalEdge = Math.max(focusX, measurements.viewportWidth - focusX) + 48;
  const geometryMinimum = farthestHorizontalEdge / Math.max(clearRadius, 1);
  const limits = SOURCE_ZOOM_LIMITS[branch];
  const sourceMaximum = clamp(geometryMinimum, limits.minimum, limits.maximum);

  return {
    sourceMaximum,
    targetMaximum: sourceMaximum * TARGET_ZOOM_RATIO[branch],
  };
}

function getCoverPlacement(
  viewportWidth: number,
  viewportHeight: number,
  imageWidth: number,
  imageHeight: number,
) {
  const scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight);
  return {
    scale,
    left: (viewportWidth - imageWidth * scale) / 2,
    top: (viewportHeight - imageHeight * scale) / 2,
  };
}

function setTransform(
  element: HTMLElement,
  left: number,
  top: number,
  scale: number,
) {
  element.style.transform = `translate3d(${left.toFixed(3)}px, ${top.toFixed(3)}px, 0) scale(${scale.toFixed(6)})`;
}

export function StarlightTransition({
  playground,
  contact,
  livingCosmosPreview = false,
}: StarlightTransitionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLImageElement>(null);
  const [cosmosTier, setCosmosTier] = useState<LivingCosmosTier>("4096");

  useEffect(() => {
    if (!livingCosmosPreview) return;
    const update = () => setCosmosTier(selectLivingCosmosTier());
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, [livingCosmosPreview]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const target = targetRef.current;
    const workspace = root?.querySelector<HTMLElement>(".midnight-workspace");
    const source = root?.querySelector<HTMLElement>(".midnight-scene");
    const contactSection = root?.querySelector<HTMLElement>(".beyond-horizon");
    if (!root || !track || !stage || !target || !workspace || !source || !contactSection) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 1101px)");
    const initialSourceStyle = source.getAttribute("style");
    let measurements: Measurements | null = null;
    let branch: StarlightBranch | null = null;
    let frame = 0;
    let measureFrame = 0;
    let dirty = true;
    let enabled = false;
    let active = false;
    let settled = false;
    let directBypass = window.location.hash === "#contact";

    const dispatchSettled = (value: boolean, force = false) => {
      if (!force && settled === value) return;
      settled = value;
      window.dispatchEvent(new CustomEvent("starlight:settled", { detail: value }));
    };

    const restoreSource = () => {
      if (initialSourceStyle === null) source.removeAttribute("style");
      else source.setAttribute("style", initialSourceStyle);
      workspace.removeAttribute("data-starlight-fixed");
      workspace.removeAttribute("data-starlight-locked");
      workspace.style.removeProperty("--starlight-source-height");
      workspace.style.removeProperty("--starlight-locked-progress");
    };

    const deactivate = () => {
      if (!active) return;
      active = false;
      root.dataset.active = "false";
      stage.style.opacity = "0";
      stage.style.pointerEvents = "none";
      restoreSource();
    };

    const measure = () => {
      deactivate();
      const trackRect = track.getBoundingClientRect();
      const sourceRect = source.getBoundingClientRect();
      const contactRect = contactSection.getBoundingClientRect();
      const scrollTop = window.scrollY;
      const start = trackRect.top + scrollTop - window.innerHeight;
      const end = contactRect.top + scrollTop;

      measurements = {
        start,
        end: Math.max(start + 1, end),
        sourceLeft: sourceRect.left,
        sourceTop: sourceRect.top + scrollTop - start,
        sourceWidth: sourceRect.width,
        sourceHeight: sourceRect.height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };
      dirty = true;
    };

    const lockBranch = () => {
      if (branch) return branch;
      const progressValue = Number.parseFloat(
        getComputedStyle(workspace).getPropertyValue("--morning-progress"),
      );
      const snapshot = Number.isFinite(progressValue) ? clamp(progressValue) : 0;
      branch = snapshot >= 0.5 ? "morning" : "midnight";
      root.dataset.branch = branch;
      workspace.dataset.starlightLocked = "true";
      workspace.style.setProperty("--starlight-locked-progress", String(snapshot));
      return branch;
    };

    const render = () => {
      frame = 0;
      if (!dirty || !enabled || !measurements || document.visibilityState !== "visible") return;
      dirty = false;

      const focusedElement = document.activeElement;
      const protectedFocus = focusedElement instanceof Element
        && contactSection.contains(focusedElement);
      const calculatedProgress = clamp(
        (window.scrollY - measurements.start) / (measurements.end - measurements.start),
      );
      const rawProgress = calculatedProgress >= 0.999
        ? 1
        : calculatedProgress <= 0.001
          ? 0
          : calculatedProgress;

      if (directBypass || protectedFocus || rawProgress <= 0 || rawProgress >= 1) {
        deactivate();
        if (rawProgress <= 0) {
          branch = null;
          root.dataset.branch = "unlocked";
          dispatchSettled(false);
        } else if (rawProgress >= 1 || directBypass) {
          dispatchSettled(true);
        }
        root.dataset.progress = rawProgress.toFixed(3);
        return;
      }

      const selectedBranch = lockBranch();
      const focus = FOCUS[selectedBranch];
      const focusX = measurements.viewportWidth * focus.x;
      const focusY = measurements.viewportHeight * focus.y;
      const zoomProfile = deriveZoomProfile(selectedBranch, measurements, focusX);
      const sample = sampleStarlightProgress(rawProgress, selectedBranch, zoomProfile);
      const sourceLandmark = SOURCE_LANDMARK[selectedBranch];
      const targetLandmark = livingCosmosPreview && selectedBranch === "midnight"
        ? LIVING_COSMOS_MIDNIGHT_TARGET[cosmosTier]
        : TARGET_LANDMARK[selectedBranch];
      const sourceAnchorX = measurements.sourceWidth * sourceLandmark.x / SOURCE_SIZE.width;
      const sourceAnchorY = measurements.sourceHeight * sourceLandmark.y / SOURCE_SIZE.height;
      const targetCover = getCoverPlacement(
        measurements.viewportWidth,
        measurements.viewportHeight,
        TARGET_SIZE.width,
        TARGET_SIZE.height,
      );
      const targetAnchorFinalX = targetCover.left + targetLandmark.x * targetCover.scale;
      const targetAnchorFinalY = targetCover.top + targetLandmark.y * targetCover.scale;
      const sourceFocusAmount = smoothstep(0.04, 0.43, rawProgress);
      const targetReleaseAmount = smoothstep(0.518, 0.955, rawProgress);
      const sourceAnchorScreenX = mix(
        measurements.sourceLeft + sourceAnchorX,
        focusX,
        sourceFocusAmount,
      );
      const sourceAnchorScreenY = mix(
        measurements.sourceTop + sourceAnchorY,
        focusY,
        sourceFocusAmount,
      );
      const targetAnchorScreenX = mix(focusX, targetAnchorFinalX, targetReleaseAmount);
      const targetAnchorScreenY = mix(focusY, targetAnchorFinalY, targetReleaseAmount);
      const sourceLeft = sourceAnchorScreenX - sourceAnchorX * sample.sourceZoom;
      const sourceTop = sourceAnchorScreenY - sourceAnchorY * sample.sourceZoom;
      const targetScale = targetCover.scale * sample.targetZoom;
      const targetLeft = targetAnchorScreenX - targetLandmark.x * targetScale;
      const targetTop = targetAnchorScreenY - targetLandmark.y * targetScale;

      if (!active) {
        active = true;
        root.dataset.active = "true";
        workspace.dataset.starlightFixed = "true";
        workspace.style.setProperty("--starlight-source-height", `${measurements.sourceHeight}px`);
        source.style.position = "fixed";
        source.style.inset = "auto";
        source.style.width = `${measurements.sourceWidth}px`;
        source.style.height = `${measurements.sourceHeight}px`;
        source.style.margin = "0";
        source.style.zIndex = "91";
        source.style.pointerEvents = "none";
        source.style.transformOrigin = "0 0";
        stage.style.pointerEvents = "none";
      }

      source.style.left = "0";
      source.style.top = "0";
      source.style.opacity = sample.sourceOpacity.toFixed(4);
      setTransform(source, sourceLeft, sourceTop, sample.sourceZoom);
      target.style.opacity = sample.targetOpacity.toFixed(4);
      setTransform(target, targetLeft, targetTop, targetScale);
      stage.style.opacity = sample.handoffOpacity.toFixed(4);
      root.style.setProperty("--starlight-glint-opacity", sample.glintOpacity.toFixed(4));
      root.style.setProperty("--starlight-focus-x", `${focusX.toFixed(2)}px`);
      root.style.setProperty("--starlight-focus-y", `${focusY.toFixed(2)}px`);

      root.dataset.progress = rawProgress.toFixed(3);
      root.dataset.sourceAnchor = `${sourceAnchorScreenX.toFixed(2)},${sourceAnchorScreenY.toFixed(2)}`;
      root.dataset.targetAnchor = `${targetAnchorScreenX.toFixed(2)},${targetAnchorScreenY.toFixed(2)}`;
      root.dataset.sourceMaximum = zoomProfile.sourceMaximum.toFixed(3);
      root.dataset.targetMaximum = zoomProfile.targetMaximum.toFixed(3);
      dispatchSettled(false);
    };

    const requestRender = () => {
      dirty = true;
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const requestMeasure = () => {
      if (measureFrame) window.cancelAnimationFrame(measureFrame);
      measureFrame = window.requestAnimationFrame(() => {
        measureFrame = 0;
        measure();
        requestRender();
      });
    };

    const configure = () => {
      directBypass = window.location.hash === "#contact";
      enabled = desktopQuery.matches && !motionQuery.matches && !directBypass;
      root.dataset.enabled = enabled ? "true" : "false";
      if (!enabled) {
        deactivate();
        dispatchSettled(true);
        return;
      }
      dispatchSettled(false, true);
      requestMeasure();
    };

    const handleHashChange = () => {
      directBypass = window.location.hash === "#contact";
      configure();
    };
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") deactivate();
      else requestRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (enabled) requestMeasure();
    });
    resizeObserver.observe(root);
    resizeObserver.observe(source);
    resizeObserver.observe(contactSection);
    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestMeasure, { passive: true });
    window.addEventListener("hashchange", handleHashChange);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", configure);
    desktopQuery.addEventListener("change", configure);
    configure();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (measureFrame) window.cancelAnimationFrame(measureFrame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", requestRender);
      window.removeEventListener("resize", requestMeasure);
      window.removeEventListener("hashchange", handleHashChange);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", configure);
      desktopQuery.removeEventListener("change", configure);
      deactivate();
      window.dispatchEvent(new CustomEvent("starlight:settled", { detail: true }));
    };
  }, [cosmosTier, livingCosmosPreview]);

  return (
    <div
      className="starlight-preview"
      data-active="false"
      data-branch="unlocked"
      data-enabled="false"
      data-living-cosmos={livingCosmosPreview ? cosmosTier : "off"}
      data-progress="0.000"
      data-starlight-transition
      ref={rootRef}
    >
      {playground}
      <div className="starlight-track" ref={trackRef}>
        <div className="starlight-stage" aria-hidden="true" ref={stageRef}>
          <Image
            alt=""
            className="starlight-target-plate"
            height={TARGET_SIZE.height}
            ref={targetRef}
            src={livingCosmosPreview
              ? livingCosmosFallbackPath(cosmosTier)
              : "/assets/contact/beyond-the-horizon/static-fallback.webp"}
            unoptimized
            width={TARGET_SIZE.width}
          />
        </div>
        <span className="starlight-glint" aria-hidden="true" />
      </div>
      {contact}
    </div>
  );
}
