"use client";

import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";

import type { CinematicInspection, CinematicSceneController } from "@/lib/glacier/cinematic-scene";
import type { S01PoseVariant } from "@/lib/glacier/cinematic-animation";
import type { S01AtmosphereVariant } from "@/lib/glacier/cinematic-s01-atmosphere";
import type { S01LookVariant } from "@/lib/glacier/cinematic-s01-look";
import type { S01StripeVariant } from "@/lib/glacier/cinematic-s01-stripes";
import { createS01HudAmbientController } from "@/lib/glacier/cinematic-s01-hud-motion";
import {
  createS01TransitionController,
  getS01TransitionBeat,
  S01_TRANSITION_TRAVEL_DESKTOP,
  S01_TRANSITION_TRAVEL_MOBILE,
  type S01TransitionBeat,
} from "@/lib/glacier/cinematic-s01-transition";
import { clamp01, ramp } from "@/lib/glacier/cinematic-shot-plan";
import { ABOUT_PROGRESS, CHAPTER_WINDOWS, CINEMATIC_TRAVEL, REVIEW_SHOTS } from "@/lib/glacier/cinematic-timing";

import { S01Wordmark } from "./s01-wordmark";
import { S01Hud } from "./s01-hud";

type Props = {
  children: ReactNode;
  label: string;
  skipLabel: string;
  scrollLabel: string;
  ghostWords: readonly string[];
  previewIdentity: { label: string; name: string; career: string };
};

function parseS01AtmosphereVariant(value: string | null): S01AtmosphereVariant {
  return value === "restrained" || value === "rich" || value === "corrected" || value === "dense"
    ? value
    : "off";
}

function parseS01StripeVariant(value: string | null): S01StripeVariant {
  return value === "precision" || value === "bold" ? value : "off";
}

function parseS01IdentityVariant(value: string | null) {
  return value === "precision" || value === "signature" ? value : null;
}

function parseS01HudVariant(value: string | null) {
  return value === "precision" || value === "rich" ? value : null;
}

function parseS01HudState(value: string | null) {
  return value === "initialization" ? "initialization" : "standby";
}

function parseS01PoseVariant(value: string | null): S01PoseVariant {
  return value === "subtle-bow" || value === "dormant" ? value : "neutral";
}

function parseS01TransitionTravel(value: string | null, mobile: boolean) {
  const fallback = mobile ? S01_TRANSITION_TRAVEL_MOBILE : S01_TRANSITION_TRAVEL_DESKTOP;
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(mobile ? .8 : 1.5, Math.min(mobile ? 2 : 4, parsed));
}

export function GlacialCinematicStage({ children, label, skipLabel, scrollLabel, ghostWords, previewIdentity }: Props) {
  const t = useTranslations("GlacialCinematic");
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<CinematicSceneController | null>(null);
  const progressRef = useRef(0);
  const transitionProgressRef = useRef(0);
  const visibleRef = useRef(true);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const inspectorRef = useRef<HTMLDetailsElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLOutputElement>(null);
  const fallbackRef = useRef<(() => void) | null>(null);
  const ambientPlayRef = useRef<HTMLButtonElement>(null);
  const ambientPauseRef = useRef<HTMLButtonElement>(null);
  const ambientRangeRef = useRef<HTMLInputElement>(null);
  const ambientOutputRef = useRef<HTMLOutputElement>(null);
  const transitionRangeRef = useRef<HTMLInputElement>(null);
  const transitionOutputRef = useRef<HTMLOutputElement>(null);
  const transitionBeatRef = useRef<HTMLSpanElement>(null);
  const transitionAmbientRef = useRef<HTMLSpanElement>(null);
  const transitionTravelRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const params = new URLSearchParams(window.location.search);
    const s01Preview = params.has("cinematicS01");
    const s01Diagnostic = params.get("cinematicS01") === "diagnostic";
    const s01Stripe = s01Preview ? parseS01StripeVariant(params.get("s01Stripe")) : "off";
    const requestedAtmosphere = parseS01AtmosphereVariant(params.get("s01Background"));
    const s01Atmosphere = s01Stripe === "off" ? requestedAtmosphere : "dense";
    const hasS01Atmosphere = s01Atmosphere !== "off";
    const backgroundOnly = s01Preview && hasS01Atmosphere && params.has("s01BackgroundOnly");
    const s01Identity = s01Preview ? parseS01IdentityVariant(params.get("s01Identity")) : null;
    const identityDiagnostic = s01Identity !== null && params.get("s01Wordmark") === "diagnostic";
    const s01Hud = s01Preview ? parseS01HudVariant(params.get("s01Hud")) : null;
    const s01HudState = parseS01HudState(params.get("s01HudState"));
    const s01Motion = params.get("s01Motion");
    const s01TransitionRequested = s01Preview && s01Motion === "transition";
    const s01TransitionDebug = s01TransitionRequested && params.has("s01TransitionDebug");
    const s01AmbientRequested = s01Preview && (s01Motion === "ambient" || s01TransitionRequested);
    const s01ReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hudOnly = s01Hud !== null && params.has("s01HudOnly");
    stage.classList.toggle("is-s01-preview", s01Preview);
    stage.classList.toggle("is-s01-diagnostic", s01Diagnostic);
    stage.classList.toggle("has-s01-guides", s01Preview && params.has("s01Guides") && !s01Diagnostic);
    stage.classList.toggle("has-s01-atmosphere", s01Preview && hasS01Atmosphere);
    stage.classList.toggle("is-s01-background-only", backgroundOnly);
    stage.classList.toggle("has-s01-identity", s01Identity !== null);
    stage.classList.toggle("is-s01-identity-precision", s01Identity === "precision");
    stage.classList.toggle("is-s01-identity-signature", s01Identity === "signature");
    stage.classList.toggle("has-s01-wordmark-diagnostic", identityDiagnostic);
    stage.classList.toggle("has-s01-hud", s01Hud !== null);
    stage.classList.toggle("is-s01-hud-precision", s01Hud === "precision");
    stage.classList.toggle("is-s01-hud-rich", s01Hud === "rich");
    stage.classList.toggle("is-s01-hud-standby", s01Hud !== null && s01HudState === "standby" && !s01TransitionRequested);
    stage.classList.toggle("is-s01-hud-initialization", s01Hud !== null && s01HudState === "initialization" && !s01TransitionRequested);
    stage.classList.toggle("is-s01-hud-only", hudOnly);
    stage.classList.toggle("has-s01-ambient", s01AmbientRequested && !s01ReducedMotion);
    stage.classList.toggle("is-s01-motion-reduced", s01AmbientRequested && s01ReducedMotion);
    stage.classList.toggle("is-s01-transition", s01TransitionRequested);
    stage.classList.toggle("is-s01-transition-debug", s01TransitionDebug && !s01ReducedMotion);
    stage.dataset.s01Transition = String(s01TransitionRequested);
    stage.dataset.s01Motion = s01TransitionRequested
      ? s01ReducedMotion ? "transition-static-reduced" : "transition"
      : s01AmbientRequested
        ? s01ReducedMotion ? "static-reduced" : "ambient"
      : "static";
    document.documentElement.classList.toggle("has-s01-background-only", backgroundOnly);
    document.documentElement.classList.toggle("has-s01-transition-preview", s01TransitionRequested);
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    fallbackRef.current = () => {
      media.revert();
      stage.classList.remove("is-enhanced");
      if (inspectorRef.current) inspectorRef.current.hidden = true;
      if (window.location.hash === "#about") requestAnimationFrame(() => document.getElementById("about")?.scrollIntoView({ behavior: "instant" }));
    };
    const panels = Array.from(stage.querySelectorAll<HTMLElement>(".cinematic-chapter"));
    const beams = stage.querySelector<HTMLElement>(".cinematic-beams");
    const phaseAwakening = stage.querySelector<HTMLElement>(".cinematic-phase-awakening");
    const phaseTransformation = stage.querySelector<HTMLElement>(".cinematic-phase-transformation");
    const phaseDigital = stage.querySelector<HTMLElement>(".cinematic-phase-digital");
    const graphicBands = stage.querySelector<HTMLElement>(".cinematic-graphic-bands");
    const pixelField = stage.querySelector<HTMLElement>(".cinematic-pixel-field");
    const ditherOverlay = stage.querySelector<HTMLElement>(".cinematic-dither");
    const scrollCue = stage.querySelector<HTMLElement>(".cinematic-scroll-cue");
    const skipControl = stage.querySelector<HTMLElement>(".cinematic-skip");
    let lastProgress = Number.NaN;
    let lastDesktop: boolean | undefined;

    const update = (value: number, desktop: boolean) => {
      const progress = clamp01(value);
      if (lastDesktop === desktop && Math.abs(progress - lastProgress) < .00005) return;
      lastProgress = progress;
      lastDesktop = desktop;
      progressRef.current = progress;
      if (rangeRef.current) rangeRef.current.value = progress.toFixed(4);
      if (outputRef.current) outputRef.current.value = progress.toFixed(4);
      stage.dataset.progress = progress.toFixed(4);
      controllerRef.current?.setProgress(progress);
      if (!desktop) return;
      panels.forEach((panel, index) => {
        const [enter, full, leave, gone] = CHAPTER_WINDOWS[index];
        const incoming = index === 0 ? 1 : ramp(progress, enter, full);
        const outgoing = 1 - ramp(progress, leave, gone);
        const opacity = incoming * outgoing;
        panel.style.opacity = opacity.toFixed(3);
        panel.style.visibility = opacity > 0.005 ? "visible" : "hidden";
        panel.style.transform = `translate3d(${((1 - incoming) * (index % 2 ? -34 : 34) - (1 - outgoing) * (index % 2 ? 28 : -28)).toFixed(1)}px, 0, 0)`;
        const accessible = opacity > 0.15;
        panel.inert = !accessible;
        panel.setAttribute("aria-hidden", String(!accessible));
      });
      if (phaseAwakening) phaseAwakening.style.opacity = (ramp(progress, 0.1, 0.2) * (1 - ramp(progress, 0.28, 0.4))).toFixed(3);
      if (phaseTransformation) phaseTransformation.style.opacity = (ramp(progress, 0.21, 0.3) * (1 - ramp(progress, 0.55, 0.67))).toFixed(3);
      if (phaseDigital) phaseDigital.style.opacity = (ramp(progress, 0.47, 0.58) * (1 - ramp(progress, 0.92, 1))).toFixed(3);
      if (graphicBands) {
        graphicBands.style.opacity = (0.42 + ramp(progress, 0.18, 0.28) * 0.25 - ramp(progress, 0.76, 0.87) * 0.5).toFixed(3);
        graphicBands.style.transform = `translate3d(${(progress * 19).toFixed(1)}%, 0, 0) rotate(-16deg)`;
      }
      if (pixelField) pixelField.style.opacity = "0";
      if (ditherOverlay) ditherOverlay.style.opacity = (.15 * (1 - ramp(progress, .1, .15))).toFixed(3);
      if (beams) beams.style.transform = `translate3d(${(progress * 12).toFixed(1)}%, 0, 0) rotate(-16deg)`;
      if (scrollCue) scrollCue.style.opacity = (1 - ramp(progress, 0.03, 0.13)).toFixed(3);
      if (skipControl) {
        skipControl.style.opacity = (1 - ramp(progress, .73, .755)).toFixed(3);
        skipControl.inert = progress > .755;
      }
      canvas.style.opacity = (1 - ramp(progress, 0.985, 1) * 0.6).toFixed(3);
    };

    if (s01Preview) {
      panels.forEach((panel, index) => {
        const active = index === 0 && !s01Diagnostic;
        panel.style.opacity = active ? "1" : "0";
        panel.style.visibility = active ? "visible" : "hidden";
        panel.style.transform = "none";
        panel.inert = !active;
        panel.setAttribute("aria-hidden", String(!active));
      });
      if (inspectorRef.current) inspectorRef.current.hidden = true;
      const cleanupPreview = () => {
        fallbackRef.current = null;
        media.revert();
        stage.classList.remove("is-s01-preview", "is-s01-diagnostic", "has-s01-guides", "has-s01-atmosphere", "is-s01-background-only", "has-s01-identity", "is-s01-identity-precision", "is-s01-identity-signature", "has-s01-wordmark-diagnostic", "has-s01-hud", "is-s01-hud-precision", "is-s01-hud-rich", "is-s01-hud-standby", "is-s01-hud-initialization", "is-s01-hud-only", "has-s01-ambient", "is-s01-motion-reduced", "is-s01-transition", "is-s01-transition-debug", "is-pinned");
        delete stage.dataset.s01Motion;
        delete stage.dataset.s01Transition;
        delete stage.dataset.s01TransitionTravel;
        delete stage.dataset.s01TransitionStart;
        delete stage.dataset.s01TransitionEnd;
        document.documentElement.classList.remove("has-s01-background-only", "has-s01-transition-preview");
        panels.forEach((panel) => {
          panel.inert = false;
          panel.removeAttribute("aria-hidden");
          panel.style.removeProperty("opacity");
          panel.style.removeProperty("visibility");
          panel.style.removeProperty("transform");
        });
      };

      if (s01TransitionRequested) {
        const transitionController = createS01TransitionController(stage);
        let lastTransitionProgress = Number.NaN;
        const beatLabel = (beat: S01TransitionBeat) => beat === "opening"
          ? t("transitionBeatOpening")
          : beat === "withdrawal"
            ? t("transitionBeatWithdrawal")
            : beat === "initialization"
              ? t("transitionBeatInitialization")
              : t("transitionBeatHold");
        const currentTravel = () => parseS01TransitionTravel(params.get("s01Travel"), window.innerWidth < 768);
        const updateTransition = (value: number) => {
          const progress = clamp01(value);
          if (Math.abs(progress - lastTransitionProgress) < .00005) return;
          lastTransitionProgress = progress;
          transitionProgressRef.current = progress;
          transitionController.setProgress(progress);
          controllerRef.current?.setS01TransitionProgress(progress);
          const beat = getS01TransitionBeat(progress);
          if (transitionRangeRef.current) transitionRangeRef.current.value = progress.toFixed(4);
          if (transitionOutputRef.current) transitionOutputRef.current.value = progress.toFixed(4);
          if (transitionBeatRef.current) transitionBeatRef.current.textContent = beatLabel(beat);
        };

        const travel = currentTravel();
        stage.dataset.s01TransitionTravel = `${Math.round(travel * 100)}vh`;
        if (transitionTravelRef.current) transitionTravelRef.current.textContent = `${Math.round(travel * 100)}vh`;

        if (s01ReducedMotion) {
          updateTransition(1);
          return () => {
            transitionController.dispose();
            cleanupPreview();
          };
        }

        updateTransition(0);
        const header = document.querySelector<HTMLElement>(".identity-bar");
        const pinOffset = () => Math.round(header?.getBoundingClientRect().height ?? 0);
        const trigger = ScrollTrigger.create({
          trigger: stage,
          start: () => `top ${pinOffset()}px`,
          end: () => `+=${Math.round(window.innerHeight * currentTravel())}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: self => updateTransition(self.progress),
          onLeaveBack: () => updateTransition(0),
          onLeave: () => updateTransition(1),
          onRefresh: self => {
            const refreshedTravel = currentTravel();
            stage.dataset.s01TransitionTravel = `${Math.round(refreshedTravel * 100)}vh`;
            stage.dataset.s01TransitionStart = self.start.toFixed(2);
            stage.dataset.s01TransitionEnd = self.end.toFixed(2);
            if (transitionTravelRef.current) transitionTravelRef.current.textContent = `${Math.round(refreshedTravel * 100)}vh`;
            updateTransition(self.progress);
          },
        });
        triggerRef.current = trigger;
        stage.classList.add("is-pinned");
        requestAnimationFrame(() => ScrollTrigger.refresh());
        updateTransition(trigger.progress);
        return () => {
          triggerRef.current = null;
          trigger.kill();
          transitionController.dispose();
          cleanupPreview();
        };
      }

      update(0, window.innerWidth >= 768);
      return () => {
        cleanupPreview();
      };
    }

    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      update(0, true);
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * CINEMATIC_TRAVEL)}`,
        pin: true,
        pinSpacing: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress, true),
        onLeaveBack: () => update(0, true),
        onLeave: () => update(1, true),
      });
      triggerRef.current = trigger;
      stage.classList.add("is-pinned");
      requestAnimationFrame(() => ScrollTrigger.refresh());
      update(trigger.progress, true);
      // Sample the absolute document scroll position too. Fast reversals can
      // coalesce ScrollTrigger's callback after pin translation has changed.
      const onScrollPosition = () => update((window.scrollY - trigger.start) / (trigger.end - trigger.start), true);
      window.addEventListener("scroll", onScrollPosition, { passive: true });
      // A direct /en/#about or /vi/#work URL should land at its actual destination
      // after ScrollTrigger inserts the pin spacer.
      const routeToHash = () => {
        if (window.location.hash === "#about") window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * ABOUT_PROGRESS, behavior: "instant" });
        else if (window.location.hash === "#work") document.getElementById("work")?.scrollIntoView({ behavior: "instant" });
      };
      window.addEventListener("hashchange", routeToHash);
      if (window.location.hash) requestAnimationFrame(routeToHash);
      return () => { window.removeEventListener("scroll", onScrollPosition); window.removeEventListener("hashchange", routeToHash); triggerRef.current = null; stage.classList.remove("is-pinned"); trigger.kill(); panels.forEach((panel) => { panel.inert = false; panel.removeAttribute("aria-hidden"); panel.style.removeProperty("opacity"); panel.style.removeProperty("visibility"); panel.style.removeProperty("transform"); }); };
    });
    media.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      panels.forEach((panel) => { panel.inert = false; panel.removeAttribute("aria-hidden"); });
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => update(self.progress, false),
      });
      update(trigger.progress, false);
      return () => trigger.kill();
    });
    return () => { fallbackRef.current = null; media.revert(); };
  }, [t]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || process.env.NODE_ENV !== "development") return;
    const params = new URLSearchParams(window.location.search);
    const s01Value = params.get("cinematicS01");
    const requestedLook = params.get("s01Material");
    const requestedS01Stripe = s01Value !== null ? parseS01StripeVariant(params.get("s01Stripe")) : "off";
    const s01Hud = s01Value !== null ? parseS01HudVariant(params.get("s01Hud")) : null;
    const s01HudState = parseS01HudState(params.get("s01HudState"));
    const s01Motion = params.get("s01Motion");
    const transitionRequested = s01Value !== null && s01Motion === "transition";
    const ambientRequested = s01Value !== null && (s01Motion === "ambient" || transitionRequested);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ambientEnabled = ambientRequested && !reduced.matches;
    const s01Pose = ambientRequested ? "dormant" : parseS01PoseVariant(params.get("s01Pose"));
    const requestedAmbientTime = Number(params.get("s01Time") ?? 0);
    const initialAmbientTime = Number.isFinite(requestedAmbientTime) ? Math.max(0, Math.min(30, requestedAmbientTime)) : 0;
    const initialAmbientPlaying = params.get("s01MotionState") !== "paused";
    const ambientIntensity = window.innerWidth < 768 ? .55 : navigator.hardwareConcurrency < 6 ? .68 : 1;
    const s01Stripe = !transitionRequested && s01Hud !== null && s01HudState === "initialization" ? "off" : requestedS01Stripe;
    const requestedAtmosphere = parseS01AtmosphereVariant(params.get("s01Background"));
    const s01Atmosphere = requestedS01Stripe === "off" ? requestedAtmosphere : "dense";
    const requestedS01Look: S01LookVariant = requestedLook === "cyan" || requestedLook === "balanced" || requestedLook === "contrast" || requestedLook === "spectral" || requestedLook === "acid" || requestedLook === "emerald" || requestedLook === "toxic"
      ? requestedLook
      : "neutral";
    // R4 background reviews are locked to the owner-selected R2 Variant C.
    const s01Look: S01LookVariant = s01Atmosphere === "off" ? requestedS01Look : "spectral";
    const s01BackgroundOnly = s01Value !== null && s01Atmosphere !== "off" && params.has("s01BackgroundOnly");
    const inspection: CinematicInspection = params.has("cinematicSource") ? "source"
      : s01Value === "diagnostic" ? "s01-diagnostic"
      : s01Value !== null ? "s01"
      : params.has("cinematicNeutral") ? "neutral"
      : "off";
    stage.classList.toggle("is-neutral-inspection", inspection === "neutral" || inspection === "source");
    if (inspectorRef.current) inspectorRef.current.hidden = !new URLSearchParams(window.location.search).has("cinematicDebug") || reduced.matches || window.innerWidth < 768;
    if (reduced.matches && s01Value === null) return;
    let disposed = false;
    let idleId = 0;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const hudAmbient = ambientEnabled ? createS01HudAmbientController(stage) : null;
    let lastAmbientUiSample = Number.NEGATIVE_INFINITY;
    const loadStartedAt = performance.now();
    let longTaskObserver: PerformanceObserver | null = null;
    let longTaskCount = 0;
    let longTaskTotal = 0;
    let longTaskMax = 0;
    if (transitionRequested && "PerformanceObserver" in window) {
      const supportsLongTasks = PerformanceObserver.supportedEntryTypes?.includes("longtask");
      if (supportsLongTasks) {
        longTaskObserver = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            longTaskCount++;
            longTaskTotal += entry.duration;
            longTaskMax = Math.max(longTaskMax, entry.duration);
          }
          stage.dataset.s01LongTasks = String(longTaskCount);
          stage.dataset.s01LongTaskTotalMs = longTaskTotal.toFixed(2);
          stage.dataset.s01LongTaskMaxMs = longTaskMax.toFixed(2);
        });
        longTaskObserver.observe({ entryTypes: ["longtask"] });
      }
    }
    const load = async () => {
      try {
        const { createCinematicScene } = await import("@/lib/glacier/cinematic-scene");
        if (disposed) return;
        const controller = await createCinematicScene(canvas, ghostWords, inspection, s01Look, {
          atmosphere: s01Atmosphere,
          stripe: s01Stripe,
          backgroundOnly: s01BackgroundOnly,
          pose: s01Pose,
          transition: {
            enabled: transitionRequested,
            initialProgress: transitionProgressRef.current,
          },
          ambient: {
            enabled: ambientEnabled,
            playing: initialAmbientPlaying,
            initialTime: initialAmbientTime,
            intensity: ambientIntensity,
            onFrame: (elapsedSeconds, playing) => {
              hudAmbient?.setTime(elapsedSeconds, ambientIntensity);
              if (elapsedSeconds - lastAmbientUiSample >= .1 || elapsedSeconds < lastAmbientUiSample) {
                if (ambientRangeRef.current) ambientRangeRef.current.value = (elapsedSeconds % 30).toFixed(3);
                if (ambientOutputRef.current) ambientOutputRef.current.value = `${elapsedSeconds.toFixed(2)}s`;
                if (transitionAmbientRef.current) transitionAmbientRef.current.textContent = `${elapsedSeconds.toFixed(2)}s`;
                if (ambientPlayRef.current) ambientPlayRef.current.disabled = playing;
                if (ambientPauseRef.current) ambientPauseRef.current.disabled = !playing;
                stage.dataset.s01AmbientTime = elapsedSeconds.toFixed(3);
                lastAmbientUiSample = elapsedSeconds;
              }
            },
          },
        });
        if (disposed) { controller.dispose(); return; }
        controllerRef.current = controller;
        controller.setProgress(progressRef.current);
        controller.setS01TransitionProgress(transitionProgressRef.current);
        controller.setVisible(visibleRef.current && !document.hidden);
        canvas.classList.add("is-ready");
        stage.dataset.s01AssetReadyMs = (performance.now() - loadStartedAt).toFixed(2);
      } catch (error) {
        console.warn("[Glacial Awakening] Optional 3D scene unavailable", error);
        fallbackRef.current?.();
      }
    };
    if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(load, { timeout: 650 });
    else timerId = setTimeout(load, 100);

    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      controllerRef.current?.setVisible(entry.isIntersecting && !document.hidden);
    }, { threshold: 0.01 });
    observer.observe(stage);
    const resize = new ResizeObserver(() => controllerRef.current?.resize());
    resize.observe(canvas);
    const onVisibility = () => controllerRef.current?.setVisible(visibleRef.current && !document.hidden);
    const onContextLost = (event: Event) => {
      event.preventDefault();
      canvas.classList.remove("is-ready");
      controllerRef.current?.setVisible(false);
      fallbackRef.current?.();
    };
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
      disposed = true;
      if (idleId) window.cancelIdleCallback(idleId);
      if (timerId) clearTimeout(timerId);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      controllerRef.current?.dispose();
      controllerRef.current = null;
      hudAmbient?.dispose();
      longTaskObserver?.disconnect();
      delete stage.dataset.s01AmbientTime;
      delete stage.dataset.s01AssetReadyMs;
      delete stage.dataset.s01LongTasks;
      delete stage.dataset.s01LongTaskTotalMs;
      delete stage.dataset.s01LongTaskMaxMs;
      stage.classList.remove("is-neutral-inspection");
    };
  }, [ghostWords]);

  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("about");
    if (!target) return;
    event.preventDefault();
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const trigger = triggerRef.current;
    if (trigger && stageRef.current?.dataset.s01Transition === "true") {
      window.scrollTo({ top: trigger.end, behavior: "instant" });
      requestAnimationFrame(() => { root.style.scrollBehavior = previous; });
      return;
    }
    if (trigger) window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * ABOUT_PROGRESS, behavior: "instant" });
    else target.scrollIntoView({ behavior: "instant", block: "start" });
    window.history.replaceState(null, "", "#about");
    requestAnimationFrame(() => { root.style.scrollBehavior = previous; });
  };

  const seek = (value: number) => {
    const trigger = triggerRef.current;
    if (trigger) window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * clamp01(value), behavior: "instant" });
  };

  const setAmbientPlaying = (playing: boolean) => {
    controllerRef.current?.setAmbientPlaying(playing);
    if (ambientPlayRef.current) ambientPlayRef.current.disabled = playing;
    if (ambientPauseRef.current) ambientPauseRef.current.disabled = !playing;
  };

  const setAmbientTime = (value: number) => controllerRef.current?.setAmbientTime(value);

  return (
    <section className={process.env.NODE_ENV === "development" ? "cinematic-opening is-enhanced" : "cinematic-opening"} id="home" aria-label={label} ref={stageRef}>
      <div className="awakening-atmosphere cinematic-atmosphere" aria-hidden="true" />
      <div className="cinematic-phase-field cinematic-phase-awakening" aria-hidden="true" />
      <div className="cinematic-phase-field cinematic-phase-transformation" aria-hidden="true" />
      <div className="cinematic-phase-field cinematic-phase-digital" aria-hidden="true" />
      <div className="cinematic-beams" aria-hidden="true" />
      <div className="cinematic-graphic-bands" aria-hidden="true" />
      <div className="cinematic-pixel-field" aria-hidden="true" />
      <div className="awakening-dither cinematic-dither" aria-hidden="true" />
      {process.env.NODE_ENV === "development" && <div className="s01-stripe-guide" aria-hidden="true"><span>INDUSTRIAL STRIPE BAND · BEHIND CHARACTER</span></div>}
      <div className="awakening-render cinematic-render" aria-hidden="true"><canvas ref={canvasRef} /></div>
      {process.env.NODE_ENV === "development" && <S01Hud />}
      {process.env.NODE_ENV === "development" && (
        <div className="s01-motion-controls" role="group" aria-label={t("ambientControls")}>
          <button ref={ambientPlayRef} type="button" onClick={() => setAmbientPlaying(true)}>{t("ambientPlay")}</button>
          <button ref={ambientPauseRef} type="button" onClick={() => setAmbientPlaying(false)}>{t("ambientPause")}</button>
          <button type="button" onClick={() => setAmbientTime(0)}>{t("ambientReset")}</button>
          <label>{t("ambientTime")}<input ref={ambientRangeRef} type="range" min="0" max="30" step=".01" defaultValue="0" onChange={event => setAmbientTime(Number(event.currentTarget.value))} /></label>
          <output ref={ambientOutputRef}>0.00s</output>
        </div>
      )}
      {process.env.NODE_ENV === "development" && (
        <div className="s01-transition-diagnostic" role="group" aria-label={t("transitionDiagnostic")}>
          <label>{t("transitionProgress")}<input ref={transitionRangeRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => seek(Number(event.currentTarget.value))} /></label>
          <output ref={transitionOutputRef}>0.0000</output>
          <span>{t("transitionBeat")} <b ref={transitionBeatRef}>{t("transitionBeatOpening")}</b></span>
          <span>{t("transitionAmbient")} <b ref={transitionAmbientRef}>0.00s</b></span>
          <span>{t("transitionTravel")} <b ref={transitionTravelRef}>{Math.round(S01_TRANSITION_TRAVEL_DESKTOP * 100)}vh</b></span>
        </div>
      )}
      {children}
      {process.env.NODE_ENV === "development" && (
        <div className="s01-preview-identity">
          <p className="s01-preview-label">{previewIdentity.label}</p>
          <p className="s01-preview-name">
            <span className="s01-wordmark-semantic">{previewIdentity.name}</span>
            <span aria-hidden="true" className="s01-wordmark-baseline">{previewIdentity.name}</span>
            <S01Wordmark className="s01-wordmark s01-wordmark-precision" name={previewIdentity.name} variant="precision" />
            <S01Wordmark className="s01-wordmark s01-wordmark-signature" name={previewIdentity.name} variant="signature" />
          </p>
          <p className="s01-preview-career">{previewIdentity.career}</p>
        </div>
      )}
      {process.env.NODE_ENV === "development" && (
        <div aria-hidden="true" className="s01-wordmark-diagnostic">
          <div className="s01-wordmark-diagnostic-row s01-diagnostic-solid">
            <span>SOLID / SPECULAR WHITE</span>
            <S01Wordmark className="s01-wordmark s01-wordmark-precision" name={previewIdentity.name} variant="precision" />
            <S01Wordmark className="s01-wordmark s01-wordmark-signature" name={previewIdentity.name} variant="signature" />
          </div>
          <div className="s01-wordmark-diagnostic-row s01-diagnostic-outline">
            <span>OUTLINE / ACID GREEN</span>
            <S01Wordmark className="s01-wordmark s01-wordmark-precision" name={previewIdentity.name} treatment="outline" variant="precision" />
            <S01Wordmark className="s01-wordmark s01-wordmark-signature" name={previewIdentity.name} treatment="outline" variant="signature" />
          </div>
        </div>
      )}
      {process.env.NODE_ENV === "development" && (
        <div className="s01-composition-guides" aria-hidden="true">
          <span className="s01-guide s01-guide-nav">PORTFOLIO NAVIGATION</span>
          <span className="s01-guide s01-guide-identity">PORTFOLIO · LUONG KHUONG DUY · CAREER · SCROLL</span>
          <span className="s01-guide s01-guide-hud-upper-left">SYSTEM INITIALIZATION</span>
          <span className="s01-guide s01-guide-hud-upper-right">SIGNAL / STATUS</span>
          <span className="s01-guide s01-guide-hud-middle-left">TECHNICAL GRAPHICS</span>
          <span className="s01-guide s01-guide-hud-middle-right">UNIT IDENTIFIER</span>
          <span className="s01-guide s01-guide-hud-lower-left">SECONDARY INFO</span>
          <span className="s01-guide s01-guide-hud-lower-right">SECONDARY INFO</span>
        </div>
      )}
      <a className="cinematic-skip" href="#about" onClick={skip}>{skipLabel}<span aria-hidden="true">↘</span></a>
      <div className="cinematic-scroll-cue" aria-hidden="true">{scrollLabel}<span>↓</span></div>
      {process.env.NODE_ENV === "development" && (
        <details className="cinematic-inspector" ref={inspectorRef} hidden>
          <summary>{t("inspect")}</summary>
          <label>{t("inspectProgress")}<input ref={rangeRef} type="range" min="0" max="1" step="0.0005" defaultValue="0" onChange={event => seek(Number(event.currentTarget.value))} /></label>
          <output ref={outputRef}>0.0000</output>
          <label>{t("inspectShot")}<select defaultValue="" onChange={event => seek(Number(event.currentTarget.value))}>
            <option value="" disabled>—</option>
            {REVIEW_SHOTS.map((p, i) => <option value={p} key={p}>{String(i + 1).padStart(2, "0")} · {p.toFixed(3)}</option>)}
          </select></label>
        </details>
      )}
    </section>
  );
}
