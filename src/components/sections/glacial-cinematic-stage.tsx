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
  getS01AwakeningBeat,
  parseS01AwakeningPolishVariant,
  sampleS01Awakening,
  S01_AWAKENING_TRAVEL_DESKTOP,
  S01_AWAKENING_TRAVEL_MOBILE,
  type S01AwakeningBeat,
  type S01AwakeningPolishVariant,
} from "@/lib/glacier/cinematic-s01-awakening";
import {
  createS01TransitionController,
  getS01TransitionBeat,
  S01_TRANSITION_TRAVEL_DESKTOP,
  S01_TRANSITION_TRAVEL_MOBILE,
  type S01TransitionBeat,
} from "@/lib/glacier/cinematic-s01-transition";
import {
  createS01PullbackDomController,
  getS01PullbackBeat,
  getS01PullbackTravel,
  S01_PULLBACK_DELIBERATE_TRAVEL_DESKTOP,
  type S01PullbackBeat,
  type S01PullbackPacing,
} from "@/lib/glacier/cinematic-s01-pullback";
import {
  getS01AscentBoundaryToleranceTravel,
  getS01AscentBeat,
  getS01AscentTravel,
  hasReachedS01AscentSegment,
  parseS01AirborneCompositionVariant,
  parseS01AirborneFramingVariant,
  parseS01AscentDiagnosticView,
  parseS01AscentVariant,
  S01_ASCENT_TRAVEL_DESKTOP,
  type S01AscentBeat,
} from "@/lib/glacier/cinematic-s01-ascent";
import { parseS01SpectralMaterialVariant } from "@/lib/glacier/cinematic-s01-spectral-materials";
import { parseS01AuraVariant } from "@/lib/glacier/cinematic-s01-aura";
import type { CharacterClip } from "@/lib/glacier/manifest";
import {
  ANIMATION_STUDY_CANDIDATES,
  ANIMATION_STUDY_CLIP_DURATIONS,
  parseAnimationStudyCamera,
  parseAnimationStudyCandidate,
  type AnimationStudyCameraView,
  type AnimationStudyCandidateId,
  type AnimationStudyMode,
} from "@/lib/glacier/cinematic-animation-study";
import type { AnimationStudyState } from "@/lib/glacier/cinematic-scene";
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

function parseS01AwakeningTravel(value: string | null, mobile: boolean) {
  const fallback = mobile ? S01_AWAKENING_TRAVEL_MOBILE : S01_AWAKENING_TRAVEL_DESKTOP;
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(mobile ? .8 : 1.2, Math.min(mobile ? 1.8 : 3, parsed));
}

function parseS01PullbackPacing(value: string | null): S01PullbackPacing {
  return value === "current" ? "current" : "deliberate";
}

function parseS01PullbackTravel(value: string | null, pacing: S01PullbackPacing, mobile: boolean) {
  const fallback = getS01PullbackTravel(pacing, mobile);
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(mobile ? .9 : 1.4, Math.min(mobile ? 2 : 3.2, parsed));
}

function parseS01AscentTravel(value: string | null, mobile: boolean) {
  const fallback = getS01AscentTravel(mobile);
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(mobile ? 1.2 : 2, Math.min(mobile ? 2.1 : 3.2, parsed));
}

function parseS01PoseAudit(value: string | null) {
  if (!value) return undefined;
  const [clipValue, timeValue] = value.split(":");
  if (!["idle", "power_on", "build", "descent"].includes(clipValue)) return undefined;
  const time = Number(timeValue);
  if (!Number.isFinite(time) || time < 0) return undefined;
  return { clip: clipValue as CharacterClip, time };
}

function parseAnimationStudyClip(value: string | null): CharacterClip {
  return value === "idle" || value === "build" || value === "descent" ? value : "power_on";
}

function parseFinite(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function GlacialCinematicStage({ children, label, skipLabel, scrollLabel, ghostWords, previewIdentity }: Props) {
  const t = useTranslations("GlacialCinematic");
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<CinematicSceneController | null>(null);
  const pullbackDomControllerRef = useRef<ReturnType<typeof createS01PullbackDomController> | null>(null);
  const progressRef = useRef(0);
  const transitionProgressRef = useRef(0);
  const awakeningProgressRef = useRef(0);
  const pullbackProgressRef = useRef(0);
  const ascentProgressRef = useRef(0);
  const ascentSegmentReachedRef = useRef(false);
  const transitionTravelRatioRef = useRef(1);
  const awakeningTravelRatioRef = useRef(0);
  const pullbackTravelRatioRef = useRef(0);
  const ascentTravelRatioRef = useRef(0);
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
  const awakeningRangeRef = useRef<HTMLInputElement>(null);
  const awakeningOutputRef = useRef<HTMLOutputElement>(null);
  const awakeningBeatRef = useRef<HTMLSpanElement>(null);
  const awakeningPitchRef = useRef<HTMLSpanElement>(null);
  const awakeningQuaternionRef = useRef<HTMLSpanElement>(null);
  const awakeningTravelRef = useRef<HTMLSpanElement>(null);
  const awakeningPowerRef = useRef<HTMLSpanElement>(null);
  const awakeningEmphasisRef = useRef<HTMLSpanElement>(null);
  const awakeningVisorRef = useRef<HTMLSpanElement>(null);
  const awakeningHudRef = useRef<HTMLSpanElement>(null);
  const awakeningCoreRef = useRef<HTMLSpanElement>(null);
  const pullbackRangeRef = useRef<HTMLInputElement>(null);
  const pullbackOutputRef = useRef<HTMLOutputElement>(null);
  const pullbackBeatRef = useRef<HTMLSpanElement>(null);
  const pullbackTravelRef = useRef<HTMLSpanElement>(null);
  const pullbackGlobalRef = useRef<HTMLSpanElement>(null);
  const pullbackCameraRef = useRef<HTMLSpanElement>(null);
  const pullbackTargetRef = useRef<HTMLSpanElement>(null);
  const pullbackFovRef = useRef<HTMLSpanElement>(null);
  const pullbackBoundsRef = useRef<HTMLSpanElement>(null);
  const pullbackProjectedRef = useRef<HTMLSpanElement>(null);
  const pullbackHudRef = useRef<HTMLSpanElement>(null);
  const pullbackTypeRef = useRef<HTMLSpanElement>(null);
  const ascentRangeRef = useRef<HTMLInputElement>(null);
  const ascentOutputRef = useRef<HTMLOutputElement>(null);
  const ascentBeatRef = useRef<HTMLSpanElement>(null);
  const ascentTravelRef = useRef<HTMLSpanElement>(null);
  const ascentSegmentRef = useRef<HTMLSpanElement>(null);
  const ascentWeightsRef = useRef<HTMLSpanElement>(null);
  const ascentHeadRef = useRef<HTMLSpanElement>(null);
  const ascentRawHipsRef = useRef<HTMLSpanElement>(null);
  const ascentCompensationRef = useRef<HTMLSpanElement>(null);
  const ascentDisplacementRef = useRef<HTMLSpanElement>(null);
  const ascentRootRef = useRef<HTMLSpanElement>(null);
  const ascentCameraRef = useRef<HTMLSpanElement>(null);
  const ascentBoundsRef = useRef<HTMLSpanElement>(null);
  const spectralVariantRef = useRef<HTMLSpanElement>(null);
  const spectralProgressRef = useRef<HTMLSpanElement>(null);
  const spectralResponseRef = useRef<HTMLSpanElement>(null);
  const spectralPropertiesRef = useRef<HTMLSpanElement>(null);
  const spectralRuntimeRef = useRef<HTMLSpanElement>(null);
  const auraVariantRef = useRef<HTMLSpanElement>(null);
  const auraProgressRef = useRef<HTMLSpanElement>(null);
  const auraGeometryRef = useRef<HTMLSpanElement>(null);
  const auraRuntimeRef = useRef<HTMLSpanElement>(null);
  const animationStudyStateRef = useRef<AnimationStudyState>({
    mode: "candidate",
    clip: "power_on",
    clipTime: 2.13,
    candidate: "A",
    transitionProgress: 0,
    camera: "approved",
    normalizeRoot: false,
  });
  const animationStudyFrameRef = useRef(0);
  const animationStudyProgressRef = useRef<HTMLInputElement>(null);
  const animationStudyProgressOutputRef = useRef<HTMLOutputElement>(null);
  const animationStudyClipTimeRef = useRef<HTMLInputElement>(null);
  const animationStudyClipNormalizedRef = useRef<HTMLInputElement>(null);
  const animationStudyClipOutputRef = useRef<HTMLOutputElement>(null);
  const animationStudyActiveRef = useRef<HTMLSpanElement>(null);
  const animationStudyWeightsRef = useRef<HTMLSpanElement>(null);
  const animationStudyRootRef = useRef<HTMLSpanElement>(null);
  const animationStudyHipsRef = useRef<HTMLSpanElement>(null);
  const animationStudyHeadRef = useRef<HTMLSpanElement>(null);
  const animationStudyBoundsRef = useRef<HTMLSpanElement>(null);
  const animationStudyModeRef = useRef<HTMLSelectElement>(null);
  const animationStudyClipRef = useRef<HTMLSelectElement>(null);
  const animationStudyCandidateRef = useRef<HTMLSelectElement>(null);
  const animationStudyCameraRef = useRef<HTMLSelectElement>(null);
  const animationStudyNormalizeRef = useRef<HTMLInputElement>(null);
  const animationStudyStampRef = useRef<HTMLDivElement>(null);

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
    const s01AnimationStudyRequested = s01Preview && params.has("s01AnimationStudy");
    const s01AscentRequested = s01Preview && s01Motion === "ascent";
    const s01AscentVariant = parseS01AscentVariant(params.get("s01AscentVariant"));
    const s01AirborneComposition = parseS01AirborneCompositionVariant(params.get("s01AirborneComposition"));
    const s01AirborneFraming = parseS01AirborneFramingVariant(params.get("s01AirborneFraming"));
    const s01SpectralMaterial = parseS01SpectralMaterialVariant(params.get("s01SpectralMaterial"));
    const s01SpectralDebug = s01AscentRequested && params.has("s01SpectralDebug");
    const s01Aura = parseS01AuraVariant(params.get("s01Aura"));
    const s01AuraDebug = s01AscentRequested && params.has("s01AuraDebug");
    const s01PullbackRequested = s01Preview && (s01Motion === "pullback" || s01AscentRequested);
    const s01PullbackPacing = parseS01PullbackPacing(params.get("s01PullbackPacing"));
    const s01AwakeningRequested = s01Preview && (s01Motion === "awakening" || s01PullbackRequested);
    const s01AwakeningPolish = s01PullbackRequested
      ? "assertive"
      : parseS01AwakeningPolishVariant(params.get("s01AwakeningPolish"));
    const s01TransitionRequested = s01Preview && (s01Motion === "transition" || s01AwakeningRequested);
    const s01TransitionDebug = s01TransitionRequested && (params.has("s01TransitionDebug") || params.has("s01AwakeningDebug") || params.has("s01PullbackDebug") || params.has("s01AscentDebug") || s01SpectralDebug || s01AuraDebug);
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
    stage.classList.toggle("is-s01-awakening", s01AwakeningRequested);
    stage.classList.toggle("is-s01-pullback", s01PullbackRequested);
    stage.classList.toggle("is-s01-ascent", s01AscentRequested);
    stage.classList.toggle("is-s01-airborne-editorial", s01AscentRequested && s01AirborneComposition === "editorial");
    stage.classList.toggle("is-s01-airborne-integrated", s01AscentRequested && s01AirborneComposition === "integrated");
    stage.classList.toggle("is-s01-animation-study", s01AnimationStudyRequested);
    stage.classList.toggle("is-s01-animation-study-clean", s01AnimationStudyRequested && params.has("s01StudyClean"));
    stage.classList.toggle("is-s01-pullback-debug", s01PullbackRequested && params.has("s01PullbackDebug") && !s01ReducedMotion);
    stage.classList.toggle("is-s01-ascent-debug", s01AscentRequested && params.has("s01AscentDebug") && !s01ReducedMotion);
    stage.classList.toggle("is-s01-spectral-debug", s01SpectralDebug && !s01ReducedMotion);
    stage.classList.toggle("is-s01-aura-debug", s01AuraDebug && !s01ReducedMotion);
    stage.classList.toggle("is-s01-transition-debug", s01TransitionDebug && !s01ReducedMotion);
    stage.dataset.s01Transition = String(s01TransitionRequested);
    stage.dataset.s01Awakening = String(s01AwakeningRequested);
    stage.dataset.s01Pullback = String(s01PullbackRequested);
    stage.dataset.s01Ascent = String(s01AscentRequested);
    stage.dataset.s01AscentVariant = s01AscentVariant;
    stage.dataset.s01AirborneComposition = s01AirborneComposition;
    stage.dataset.s01AirborneFraming = s01AirborneFraming;
    stage.dataset.s01SpectralMaterial = s01SpectralMaterial;
    stage.dataset.s01Aura = s01Aura;
    stage.dataset.s01PullbackPacing = s01PullbackPacing;
    stage.dataset.s01AwakeningPolish = s01AwakeningPolish;
    stage.dataset.s01Motion = s01AscentRequested
      ? s01ReducedMotion ? "ascent-static-reduced" : "ascent"
      : s01PullbackRequested
      ? s01ReducedMotion ? "pullback-static-reduced" : "pullback"
      : s01AwakeningRequested
      ? s01ReducedMotion ? "awakening-static-reduced" : "awakening"
      : s01TransitionRequested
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
        stage.classList.remove("is-s01-preview", "is-s01-diagnostic", "has-s01-guides", "has-s01-atmosphere", "is-s01-background-only", "has-s01-identity", "is-s01-identity-precision", "is-s01-identity-signature", "has-s01-wordmark-diagnostic", "has-s01-hud", "is-s01-hud-precision", "is-s01-hud-rich", "is-s01-hud-standby", "is-s01-hud-initialization", "is-s01-hud-only", "has-s01-ambient", "is-s01-motion-reduced", "is-s01-transition", "is-s01-awakening", "is-s01-pullback", "is-s01-ascent", "is-s01-airborne-editorial", "is-s01-airborne-integrated", "is-s01-pullback-debug", "is-s01-ascent-debug", "is-s01-spectral-debug", "is-s01-aura-debug", "is-s01-transition-debug", "is-s01-animation-study", "is-s01-animation-study-clean", "is-pinned");
        delete stage.dataset.s01Motion;
        delete stage.dataset.s01Transition;
        delete stage.dataset.s01Awakening;
        delete stage.dataset.s01Pullback;
        delete stage.dataset.s01Ascent;
        delete stage.dataset.s01AscentVariant;
        delete stage.dataset.s01AirborneComposition;
        delete stage.dataset.s01AirborneFraming;
        delete stage.dataset.s01SpectralMaterial;
        delete stage.dataset.s01Aura;
        delete stage.dataset.s01PullbackPacing;
        delete stage.dataset.s01AwakeningPolish;
        delete stage.dataset.s01TransitionTravel;
        delete stage.dataset.s01TransitionStart;
        delete stage.dataset.s01TransitionEnd;
        delete stage.dataset.s01AwakeningTravel;
        delete stage.dataset.s01AwakeningProgress;
        delete stage.dataset.s01AwakeningBeat;
        delete stage.dataset.s01AwakeningPitch;
        delete stage.dataset.s01AwakeningPower;
        delete stage.dataset.s01AwakeningEmphasis;
        delete stage.dataset.s01PullbackTravel;
        delete stage.dataset.s01PullbackProgress;
        delete stage.dataset.s01PullbackBeat;
        delete stage.dataset.s01PullbackGlobal;
        delete stage.dataset.s01PullbackHudVisibility;
        delete stage.dataset.s01PullbackTypeVisibility;
        delete stage.dataset.s01AscentTravel;
        delete stage.dataset.s01AscentProgress;
        delete stage.dataset.s01AscentBeat;
        delete stage.dataset.s01AscentBoundaryTolerancePx;
        delete stage.dataset.s01AscentBoundaryToleranceTravel;
        delete stage.dataset.s01SequenceScrollRangePx;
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
        const pullbackController = s01PullbackRequested
          ? createS01PullbackDomController(stage, s01AirborneComposition, s01AirborneFraming)
          : null;
        pullbackDomControllerRef.current = pullbackController;
        let lastTransitionProgress = Number.NaN;
        const beatLabel = (beat: S01TransitionBeat) => beat === "opening"
          ? t("transitionBeatOpening")
          : beat === "withdrawal"
            ? t("transitionBeatWithdrawal")
            : beat === "initialization"
              ? t("transitionBeatInitialization")
              : t("transitionBeatHold");
        const currentTravel = () => parseS01TransitionTravel(params.get("s01Travel"), window.innerWidth < 768);
        const currentAwakeningTravel = () => s01AwakeningRequested
          ? parseS01AwakeningTravel(params.get("s01AwakeningTravel"), window.innerWidth < 768)
          : 0;
        const currentPullbackTravel = () => s01PullbackRequested
          ? parseS01PullbackTravel(params.get("s01PullbackTravel"), s01PullbackPacing, window.innerWidth < 768)
          : 0;
        const currentAscentTravel = () => s01AscentRequested
          ? parseS01AscentTravel(params.get("s01AscentTravel"), window.innerWidth < 768)
          : 0;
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

        let lastAwakeningProgress = Number.NaN;
        const awakeningBeatLabel = (beat: S01AwakeningBeat) => beat === "dormant"
          ? t("awakeningBeatDormant")
          : beat === "power"
            ? t("awakeningBeatPower")
            : beat === "head-raise"
              ? t("awakeningBeatHeadRaise")
              : t("awakeningBeatAwake");
        const updateAwakening = (value: number) => {
          const progress = clamp01(value);
          if (Math.abs(progress - lastAwakeningProgress) < .00005) return;
          lastAwakeningProgress = progress;
          awakeningProgressRef.current = progress;
          controllerRef.current?.setS01AwakeningProgress(progress);
          const sample = sampleS01Awakening(progress, s01AwakeningPolish);
          stage.dataset.s01AwakeningProgress = progress.toFixed(4);
          stage.dataset.s01AwakeningBeat = sample.beat;
          stage.dataset.s01AwakeningPitch = sample.headPitch.toFixed(6);
          stage.dataset.s01AwakeningPower = sample.power.toFixed(4);
          stage.dataset.s01AwakeningEmphasis = sample.emphasis.toFixed(4);
          if (awakeningRangeRef.current) awakeningRangeRef.current.value = progress.toFixed(4);
          if (awakeningOutputRef.current) awakeningOutputRef.current.value = progress.toFixed(4);
          if (awakeningBeatRef.current) awakeningBeatRef.current.textContent = awakeningBeatLabel(getS01AwakeningBeat(progress));
          if (awakeningPitchRef.current) awakeningPitchRef.current.textContent = `${(sample.headPitch * 180 / Math.PI).toFixed(2)}°`;
          if (awakeningPowerRef.current) awakeningPowerRef.current.textContent = sample.power.toFixed(3);
          if (awakeningEmphasisRef.current) awakeningEmphasisRef.current.textContent = sample.emphasis.toFixed(3);
        };

        let lastPullbackProgress = Number.NaN;
        const pullbackBeatLabel = (beat: S01PullbackBeat) => beat === "awake-hold"
          ? t("pullbackBeatAwakeHold")
          : beat === "upper-body"
            ? t("pullbackBeatUpperBody")
            : beat === "full-body"
              ? t("pullbackBeatFullBody")
              : t("pullbackBeatWideHold");
        const updatePullback = (value: number) => {
          const progress = clamp01(value);
          if (Math.abs(progress - lastPullbackProgress) < .00005) return;
          lastPullbackProgress = progress;
          pullbackProgressRef.current = progress;
          pullbackController?.setProgress(progress);
          controllerRef.current?.setS01PullbackProgress(progress);
          stage.dataset.s01PullbackProgress = progress.toFixed(4);
          stage.dataset.s01PullbackBeat = getS01PullbackBeat(progress);
          if (pullbackRangeRef.current) pullbackRangeRef.current.value = progress.toFixed(4);
          if (pullbackOutputRef.current) pullbackOutputRef.current.value = progress.toFixed(4);
          if (pullbackBeatRef.current) pullbackBeatRef.current.textContent = pullbackBeatLabel(getS01PullbackBeat(progress));
        };

        let lastAscentProgress = Number.NaN;
        let lastAscentSegmentReached = false;
        const ascentBeatLabel = (beat: S01AscentBeat) => beat === "preparation"
          ? t("ascentBeatPreparation")
          : beat === "lift-off"
            ? t("ascentBeatLiftOff")
            : beat === "ascension"
              ? t("ascentBeatAscension")
              : t("ascentBeatHold");
        const updateAscent = (value: number, segmentReached = value > 0) => {
          const progress = clamp01(value);
          if (Math.abs(progress - lastAscentProgress) < .00005 && segmentReached === lastAscentSegmentReached) return;
          lastAscentProgress = progress;
          lastAscentSegmentReached = segmentReached;
          ascentProgressRef.current = progress;
          ascentSegmentReachedRef.current = segmentReached;
          controllerRef.current?.setS01AscentProgress(progress, segmentReached);
          pullbackController?.setAscentProgress(progress, segmentReached);
          stage.dataset.s01AscentProgress = progress.toFixed(4);
          stage.dataset.s01AscentBeat = getS01AscentBeat(progress);
          if (ascentRangeRef.current) ascentRangeRef.current.value = progress.toFixed(4);
          if (ascentOutputRef.current) ascentOutputRef.current.value = progress.toFixed(4);
          if (ascentBeatRef.current) ascentBeatRef.current.textContent = ascentBeatLabel(getS01AscentBeat(progress));
        };

        let sequenceScrollRangePx = 0;
        const updateSequence = (value: number) => {
          const global = clamp01(value);
          const transitionTravel = currentTravel();
          const awakeningTravel = currentAwakeningTravel();
          const pullbackTravel = currentPullbackTravel();
          const ascentTravel = currentAscentTravel();
          const totalTravel = transitionTravel + awakeningTravel + pullbackTravel + ascentTravel;
          const distance = global * totalTravel;
          const transitionRatio = transitionTravel / totalTravel;
          transitionTravelRatioRef.current = transitionRatio;
          awakeningTravelRatioRef.current = awakeningTravel / totalTravel;
          pullbackTravelRatioRef.current = pullbackTravel / totalTravel;
          ascentTravelRatioRef.current = ascentTravel / totalTravel;
          updateTransition(distance / transitionTravel);
          updateAwakening(awakeningTravel > 0 ? (distance - transitionTravel) / awakeningTravel : 0);
          updatePullback(pullbackTravel > 0 ? (distance - transitionTravel - awakeningTravel) / pullbackTravel : 0);
          const ascentDistance = distance - transitionTravel - awakeningTravel - pullbackTravel;
          const effectiveScrollRangePx = sequenceScrollRangePx > 0
            ? sequenceScrollRangePx
            : Math.round(window.innerHeight * totalTravel);
          const ascentBoundaryToleranceTravel = getS01AscentBoundaryToleranceTravel(totalTravel, effectiveScrollRangePx);
          updateAscent(
            ascentTravel > 0 ? ascentDistance / ascentTravel : 0,
            hasReachedS01AscentSegment(ascentDistance, totalTravel, effectiveScrollRangePx),
          );
          stage.dataset.s01AscentBoundaryTolerancePx = ".5";
          stage.dataset.s01AscentBoundaryToleranceTravel = ascentBoundaryToleranceTravel.toFixed(8);
          stage.dataset.s01SequenceScrollRangePx = effectiveScrollRangePx.toFixed(2);
          stage.dataset.s01PullbackGlobal = global.toFixed(4);
          if (pullbackGlobalRef.current) pullbackGlobalRef.current.textContent = global.toFixed(4);
        };

        const travel = currentTravel();
        stage.dataset.s01TransitionTravel = `${Math.round(travel * 100)}vh`;
        const awakeningTravel = currentAwakeningTravel();
        stage.dataset.s01AwakeningTravel = `${Math.round(awakeningTravel * 100)}vh`;
        const pullbackTravel = currentPullbackTravel();
        stage.dataset.s01PullbackTravel = `${Math.round(pullbackTravel * 100)}vh`;
        const ascentTravel = currentAscentTravel();
        stage.dataset.s01AscentTravel = `${Math.round(ascentTravel * 100)}vh`;
        if (transitionTravelRef.current) transitionTravelRef.current.textContent = `${Math.round(travel * 100)}vh`;
        if (awakeningTravelRef.current) awakeningTravelRef.current.textContent = `${Math.round(awakeningTravel * 100)}vh`;
        if (pullbackTravelRef.current) pullbackTravelRef.current.textContent = `${Math.round(pullbackTravel * 100)}vh`;
        if (ascentTravelRef.current) ascentTravelRef.current.textContent = `${Math.round(ascentTravel * 100)}vh`;

        if (s01ReducedMotion) {
          updateTransition(1);
          updateAwakening(s01AwakeningRequested ? 1 : 0);
          updatePullback(s01PullbackRequested ? 1 : 0);
          updateAscent(s01AscentRequested ? 1 : 0);
          return () => {
            if (pullbackDomControllerRef.current === pullbackController) pullbackDomControllerRef.current = null;
            pullbackController?.dispose();
            transitionController.dispose();
            cleanupPreview();
          };
        }

        updateSequence(0);
        const header = document.querySelector<HTMLElement>(".identity-bar");
        const pinOffset = () => Math.round(header?.getBoundingClientRect().height ?? 0);
        const trigger = ScrollTrigger.create({
          trigger: stage,
          start: () => `top ${pinOffset()}px`,
          end: () => `+=${Math.round(window.innerHeight * (currentTravel() + currentAwakeningTravel() + currentPullbackTravel() + currentAscentTravel()))}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: self => updateSequence(self.progress),
          onLeaveBack: () => updateSequence(0),
          onLeave: () => updateSequence(1),
          onRefresh: self => {
            sequenceScrollRangePx = Math.max(1, self.end - self.start);
            const refreshedTravel = currentTravel();
            const refreshedAwakeningTravel = currentAwakeningTravel();
            const refreshedPullbackTravel = currentPullbackTravel();
            const refreshedAscentTravel = currentAscentTravel();
            stage.dataset.s01TransitionTravel = `${Math.round(refreshedTravel * 100)}vh`;
            stage.dataset.s01TransitionStart = self.start.toFixed(2);
            stage.dataset.s01TransitionEnd = self.end.toFixed(2);
            stage.dataset.s01AwakeningTravel = `${Math.round(refreshedAwakeningTravel * 100)}vh`;
            stage.dataset.s01PullbackTravel = `${Math.round(refreshedPullbackTravel * 100)}vh`;
            stage.dataset.s01AscentTravel = `${Math.round(refreshedAscentTravel * 100)}vh`;
            if (transitionTravelRef.current) transitionTravelRef.current.textContent = `${Math.round(refreshedTravel * 100)}vh`;
            if (awakeningTravelRef.current) awakeningTravelRef.current.textContent = `${Math.round(refreshedAwakeningTravel * 100)}vh`;
            if (pullbackTravelRef.current) pullbackTravelRef.current.textContent = `${Math.round(refreshedPullbackTravel * 100)}vh`;
            if (ascentTravelRef.current) ascentTravelRef.current.textContent = `${Math.round(refreshedAscentTravel * 100)}vh`;
            updateSequence(self.progress);
          },
        });
        triggerRef.current = trigger;
        sequenceScrollRangePx = Math.max(1, trigger.end - trigger.start);
        stage.classList.add("is-pinned");
        requestAnimationFrame(() => ScrollTrigger.refresh());
        updateSequence(trigger.progress);
        return () => {
          triggerRef.current = null;
          trigger.kill();
          if (pullbackDomControllerRef.current === pullbackController) pullbackDomControllerRef.current = null;
          pullbackController?.dispose();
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
    const diagnosticsRequested = [
      "s01TransitionDebug", "s01AwakeningDebug", "s01PullbackDebug", "s01AscentDebug", "s01SpectralDebug", "s01AuraDebug", "s01RuntimeAudit",
      "s01AnimationStudy", "s01PoseAudit", "cinematicDebug",
    ].some(key => params.has(key));
    const s01Value = params.get("cinematicS01");
    const requestedLook = params.get("s01Material");
    const requestedS01Stripe = s01Value !== null ? parseS01StripeVariant(params.get("s01Stripe")) : "off";
    const s01Hud = s01Value !== null ? parseS01HudVariant(params.get("s01Hud")) : null;
    const s01HudState = parseS01HudState(params.get("s01HudState"));
    const s01Motion = params.get("s01Motion");
    const animationStudyRequested = s01Value !== null && params.has("s01AnimationStudy");
    const ascentRequested = s01Value !== null && s01Motion === "ascent";
    const ascentVariant = parseS01AscentVariant(params.get("s01AscentVariant"));
    const airborneFraming = parseS01AirborneFramingVariant(params.get("s01AirborneFraming"));
    const ascentDiagnosticView = parseS01AscentDiagnosticView(params.get("s01AscentView"));
    const spectralMaterial = parseS01SpectralMaterialVariant(params.get("s01SpectralMaterial"));
    const spectralDebug = ascentRequested && params.has("s01SpectralDebug");
    const aura = parseS01AuraVariant(params.get("s01Aura"));
    const auraDebug = ascentRequested && params.has("s01AuraDebug");
    const animationStudyState: AnimationStudyState = {
      mode: params.get("s01StudyMode") === "clip" ? "clip" : "candidate",
      clip: parseAnimationStudyClip(params.get("s01StudyClip")),
      clipTime: Math.max(0, parseFinite(params.get("s01StudyTime"), 2.13)),
      candidate: parseAnimationStudyCandidate(params.get("s01StudyCandidate")),
      transitionProgress: clamp01(parseFinite(params.get("s01StudyProgress"), 0)),
      camera: parseAnimationStudyCamera(params.get("s01StudyView")),
      normalizeRoot: params.get("s01StudyRoot") === "normalized",
    };
    animationStudyStateRef.current = animationStudyState;
    const pullbackRequested = s01Value !== null && (s01Motion === "pullback" || ascentRequested);
    const poseAudit = parseS01PoseAudit(params.get("s01PoseAudit"));
    const awakeningRequested = s01Value !== null && (s01Motion === "awakening" || pullbackRequested);
    const awakeningPolish: S01AwakeningPolishVariant = pullbackRequested
      ? "assertive"
      : parseS01AwakeningPolishVariant(params.get("s01AwakeningPolish"));
    const transitionRequested = s01Value !== null && (s01Motion === "transition" || awakeningRequested);
    const ambientRequested = s01Value !== null && !animationStudyRequested && (s01Motion === "ambient" || transitionRequested);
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
    let lastDiagnosticUiSampleAt = Number.NEGATIVE_INFINITY;
    const loadStartedAt = performance.now();
    let longTaskObserver: PerformanceObserver | null = null;
    let longTaskCount = 0;
    let longTaskTotal = 0;
    let longTaskMax = 0;
    if (transitionRequested && diagnosticsRequested && "PerformanceObserver" in window) {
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
          diagnostics: diagnosticsRequested,
          atmosphere: s01Atmosphere,
          stripe: s01Stripe,
          backgroundOnly: s01BackgroundOnly,
          pose: s01Pose,
          transition: {
            enabled: transitionRequested,
            initialProgress: transitionProgressRef.current,
          },
          awakening: {
            enabled: awakeningRequested,
            initialProgress: awakeningProgressRef.current,
            variant: awakeningPolish,
          },
          pullback: {
            enabled: pullbackRequested,
            initialProgress: pullbackProgressRef.current,
            debug: pullbackRequested && params.has("s01PullbackDebug"),
          },
          ascent: {
            enabled: ascentRequested,
            initialProgress: ascentProgressRef.current,
            initialSegmentReached: ascentSegmentReachedRef.current,
            variant: ascentVariant,
            framing: airborneFraming,
            debug: ascentRequested && (params.has("s01AscentDebug") || spectralDebug || auraDebug),
            diagnosticView: ascentDiagnosticView,
            spectralMaterial,
            spectralDebug,
            aura,
            auraDebug,
          },
          poseAudit,
          animationStudy: {
            enabled: animationStudyRequested,
            ...animationStudyState,
          },
          ambient: {
            enabled: ambientEnabled,
            playing: initialAmbientPlaying,
            initialTime: initialAmbientTime,
            intensity: ambientIntensity,
            onFrame: (elapsedSeconds, playing) => {
              pullbackDomControllerRef.current?.setAmbientTime(elapsedSeconds);
              const awakening = sampleS01Awakening(awakeningProgressRef.current, awakeningPolish);
              const hudSample = hudAmbient?.setTime(elapsedSeconds, ambientIntensity, awakeningRequested
                ? {
                    power: awakening.power,
                    emphasis: awakening.emphasis,
                    response: awakening.hudResponse,
                    coreOffsetDegrees: awakening.coreOffsetDegrees,
                    polished: awakeningPolish !== "baseline",
                  }
                : undefined);
              const diagnosticNow = performance.now();
              const diagnosticUiDue = diagnosticsRequested
                && (diagnosticNow - lastDiagnosticUiSampleAt >= 100 || elapsedSeconds < lastAmbientUiSample);
              if (diagnosticUiDue) {
                if (ambientRangeRef.current) ambientRangeRef.current.value = (elapsedSeconds % 30).toFixed(3);
                if (ambientOutputRef.current) ambientOutputRef.current.value = `${elapsedSeconds.toFixed(2)}s`;
                if (transitionAmbientRef.current) transitionAmbientRef.current.textContent = `${elapsedSeconds.toFixed(2)}s`;
                if (ambientPlayRef.current) ambientPlayRef.current.disabled = playing;
                if (ambientPauseRef.current) ambientPauseRef.current.disabled = !playing;
                stage.dataset.s01AmbientTime = elapsedSeconds.toFixed(3);
                if (awakeningQuaternionRef.current) {
                  awakeningQuaternionRef.current.textContent = canvas.dataset.s01HeadQuaternion ?? "—";
                }
                if (awakeningVisorRef.current) awakeningVisorRef.current.textContent = canvas.dataset.s01VisorIntensity ?? "0.0000";
                if (awakeningHudRef.current) awakeningHudRef.current.textContent = (hudSample?.response ?? 0).toFixed(3);
                if (awakeningCoreRef.current) awakeningCoreRef.current.textContent = `${(hudSample?.corePhaseDegrees ?? -90).toFixed(2)}°`;
                if (pullbackCameraRef.current) pullbackCameraRef.current.textContent = canvas.dataset.s01Camera ?? "—";
                if (pullbackTargetRef.current) pullbackTargetRef.current.textContent = canvas.dataset.s01Target ?? "—";
                if (pullbackFovRef.current) pullbackFovRef.current.textContent = canvas.dataset.s01Fov ?? "—";
                if (pullbackBoundsRef.current) pullbackBoundsRef.current.textContent = canvas.dataset.s01PullbackBoundsSize ?? "—";
                if (pullbackProjectedRef.current) pullbackProjectedRef.current.textContent = `${canvas.dataset.s01PullbackProjectedBounds ?? "—"} · ${canvas.dataset.s01PullbackBodyHeight ?? "—"}`;
                if (pullbackHudRef.current) pullbackHudRef.current.textContent = stage.dataset.s01PullbackHudVisibility ?? "—";
                if (pullbackTypeRef.current) pullbackTypeRef.current.textContent = stage.dataset.s01PullbackTypeVisibility ?? "—";
                if (ascentSegmentRef.current) ascentSegmentRef.current.textContent = `${stage.dataset.s01PullbackGlobal ?? "—"} · ${canvas.dataset.s01AscentProgress ?? "—"}`;
                if (ascentWeightsRef.current) ascentWeightsRef.current.textContent = `${canvas.dataset.s01AscentClip ?? "—"}@${canvas.dataset.s01AscentClipTime ?? "—"} · ${canvas.dataset.s01AscentWeights ?? "—"}`;
                if (ascentHeadRef.current) ascentHeadRef.current.textContent = canvas.dataset.s01AscentHeadOffset ?? "—";
                if (ascentRawHipsRef.current) ascentRawHipsRef.current.textContent = canvas.dataset.s01AscentRawAuthoredDisplacement ?? "—";
                if (ascentCompensationRef.current) ascentCompensationRef.current.textContent = canvas.dataset.s01AscentCompensation ?? "—";
                if (ascentDisplacementRef.current) ascentDisplacementRef.current.textContent = `${canvas.dataset.s01AscentCinematicDisplacement ?? "—"} · ${canvas.dataset.s01AscentActualDisplacement ?? "—"}`;
                if (ascentRootRef.current) ascentRootRef.current.textContent = `${canvas.dataset.s01RootPosition ?? "—"} · ${canvas.dataset.s01RootRotation ?? "—"}`;
                if (ascentCameraRef.current) ascentCameraRef.current.textContent = `${canvas.dataset.s01Camera ?? "—"} · ${canvas.dataset.s01Target ?? "—"} · ${canvas.dataset.s01Fov ?? "—"}`;
                if (ascentBoundsRef.current) ascentBoundsRef.current.textContent = `${canvas.dataset.s01AscentBoundsSize ?? "—"} · ${canvas.dataset.s01AscentProjectedBounds ?? "—"}`;
                if (spectralVariantRef.current) spectralVariantRef.current.textContent = canvas.dataset.s01SpectralMaterial ?? "baseline";
                if (spectralProgressRef.current) spectralProgressRef.current.textContent = `${canvas.dataset.s01SpectralProgress ?? "0.000000"} · ${canvas.dataset.s01SpectralAmbientPhase ?? "0.000000"}`;
                if (spectralResponseRef.current) spectralResponseRef.current.textContent = canvas.dataset.s01SpectralResponses ?? "—";
                if (spectralPropertiesRef.current) spectralPropertiesRef.current.textContent = canvas.dataset.s01SpectralSurfaceProperties ?? "—";
                if (spectralRuntimeRef.current) spectralRuntimeRef.current.textContent = `${canvas.dataset.s01SpectralCompileMode ?? "baseline"} · ${canvas.dataset.s01SpectralCompileMs ?? "0.00"}ms · ${canvas.dataset.s01Renderer ?? "—"}`;
                if (auraVariantRef.current) auraVariantRef.current.textContent = canvas.dataset.s01AuraVariant ?? "off";
                if (auraProgressRef.current) auraProgressRef.current.textContent = `${canvas.dataset.s01AuraReveal ?? "0.000000"} · ${canvas.dataset.s01AuraPhase ?? "0.000000"}`;
                if (auraGeometryRef.current) auraGeometryRef.current.textContent = `${canvas.dataset.s01AuraRibbons ?? "0"}/${canvas.dataset.s01AuraFilaments ?? "0"}/${canvas.dataset.s01AuraParticles ?? "0"} · ${canvas.dataset.s01AuraAnchor ?? "inactive"}`;
                if (auraRuntimeRef.current) auraRuntimeRef.current.textContent = `${canvas.dataset.s01AuraCompileMode ?? "off"} · ${canvas.dataset.s01AuraCompileMs ?? "0.00"}ms · ${canvas.dataset.s01AuraDrawCalls ?? "—"} calls · ${canvas.dataset.s01AuraQuality ?? "—"}`;
                if (animationStudyActiveRef.current) animationStudyActiveRef.current.textContent = `${canvas.dataset.animationStudyClip ?? "—"} @ ${canvas.dataset.animationStudyClipTime ?? "—"}s`;
                if (animationStudyWeightsRef.current) animationStudyWeightsRef.current.textContent = canvas.dataset.animationStudyWeights ?? "—";
                if (animationStudyRootRef.current) animationStudyRootRef.current.textContent = `${canvas.dataset.animationStudyOuterRootPosition ?? "—"} · ${canvas.dataset.animationStudyOuterRootQuaternion ?? "—"}`;
                if (animationStudyHipsRef.current) animationStudyHipsRef.current.textContent = `${canvas.dataset.animationStudyHipsOffset ?? "—"} · ${canvas.dataset.animationStudyHipsLocalPosition ?? "—"}`;
                if (animationStudyHeadRef.current) animationStudyHeadRef.current.textContent = canvas.dataset.animationStudyHeadJtWorldQuaternion ?? "—";
                if (animationStudyBoundsRef.current) animationStudyBoundsRef.current.textContent = `${canvas.dataset.animationStudyBoundsSize ?? "—"} · ${canvas.dataset.animationStudyProjectedBounds ?? "—"}`;
                if (animationStudyStampRef.current) animationStudyStampRef.current.textContent = animationStudyStateRef.current.mode === "clip"
                  ? `NATIVE · ${canvas.dataset.animationStudyClip ?? "—"} · ${canvas.dataset.animationStudyClipTime ?? "—"}s · ${canvas.dataset.animationStudyCamera ?? "—"} · ${canvas.dataset.animationStudyRootNormalized === "true" ? "ROOT NORMALIZED" : "RAW ROOT"}`
                  : `CANDIDATE ${canvas.dataset.animationStudyCandidate ?? "—"} · ${(Number(canvas.dataset.animationStudyProgress ?? 0) * 100).toFixed(1)}% · ${canvas.dataset.animationStudyCamera ?? "—"} · ${canvas.dataset.animationStudyRootNormalized === "true" ? "ROOT NORMALIZED" : "RAW ROOT"}`;
                stage.dataset.s01HudResponse = (hudSample?.response ?? 0).toFixed(4);
                stage.dataset.s01CorePhase = (hudSample?.corePhaseDegrees ?? -90).toFixed(4);
                lastAmbientUiSample = elapsedSeconds;
                lastDiagnosticUiSampleAt = diagnosticNow;
              }
            },
          },
        });
        if (disposed) { controller.dispose(); return; }
        controllerRef.current = controller;
        controller.setProgress(progressRef.current);
        controller.setS01TransitionProgress(transitionProgressRef.current);
        controller.setS01AwakeningProgress(awakeningProgressRef.current);
        controller.setS01PullbackProgress(pullbackProgressRef.current);
        controller.setS01AscentProgress(ascentProgressRef.current, ascentSegmentReachedRef.current);
        if (animationStudyRequested) setAnimationStudyState(animationStudyStateRef.current);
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
      if (animationStudyFrameRef.current) cancelAnimationFrame(animationStudyFrameRef.current);
      delete stage.dataset.s01AmbientTime;
      delete stage.dataset.s01AssetReadyMs;
      delete stage.dataset.s01LongTasks;
      delete stage.dataset.s01LongTaskTotalMs;
      delete stage.dataset.s01LongTaskMaxMs;
      delete stage.dataset.s01AwakeningProgress;
      delete stage.dataset.s01AwakeningBeat;
      delete stage.dataset.s01AwakeningPitch;
      delete stage.dataset.s01HudResponse;
      delete stage.dataset.s01CorePhase;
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

  const seekTransition = (value: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const range = trigger.end - trigger.start;
    window.scrollTo({ top: trigger.start + range * transitionTravelRatioRef.current * clamp01(value), behavior: "instant" });
  };

  const seekAwakening = (value: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const ratio = transitionTravelRatioRef.current;
    const global = ratio + awakeningTravelRatioRef.current * clamp01(value);
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * global, behavior: "instant" });
  };

  const seekPullback = (value: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const global = transitionTravelRatioRef.current
      + awakeningTravelRatioRef.current
      + pullbackTravelRatioRef.current * clamp01(value);
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * global, behavior: "instant" });
  };

  const seekAscent = (value: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const global = transitionTravelRatioRef.current
      + awakeningTravelRatioRef.current
      + pullbackTravelRatioRef.current
      + ascentTravelRatioRef.current * clamp01(value);
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * global, behavior: "instant" });
  };

  const setAmbientPlaying = (playing: boolean) => {
    controllerRef.current?.setAmbientPlaying(playing);
    if (ambientPlayRef.current) ambientPlayRef.current.disabled = playing;
    if (ambientPauseRef.current) ambientPauseRef.current.disabled = !playing;
  };

  const setAmbientTime = (value: number) => controllerRef.current?.setAmbientTime(value);

  function setAnimationStudyState(value: Partial<AnimationStudyState>) {
    const current = animationStudyStateRef.current;
    const next = {
      ...current,
      ...value,
      clipTime: Math.max(0, value.clipTime ?? current.clipTime),
      transitionProgress: clamp01(value.transitionProgress ?? current.transitionProgress),
    };
    animationStudyStateRef.current = next;
    controllerRef.current?.setAnimationStudyState(next);
    if (animationStudyProgressRef.current) animationStudyProgressRef.current.value = next.transitionProgress.toFixed(4);
    if (animationStudyProgressOutputRef.current) animationStudyProgressOutputRef.current.value = next.transitionProgress.toFixed(4);
    const duration = ANIMATION_STUDY_CLIP_DURATIONS[next.clip];
    if (animationStudyClipTimeRef.current) {
      animationStudyClipTimeRef.current.max = duration.toString();
      animationStudyClipTimeRef.current.value = Math.min(duration, next.clipTime).toFixed(4);
    }
    if (animationStudyClipNormalizedRef.current) animationStudyClipNormalizedRef.current.value = clamp01(next.clipTime / duration).toFixed(4);
    if (animationStudyClipOutputRef.current) animationStudyClipOutputRef.current.value = `${Math.min(duration, next.clipTime).toFixed(3)}s`;
    if (animationStudyModeRef.current) animationStudyModeRef.current.value = next.mode;
    if (animationStudyClipRef.current) animationStudyClipRef.current.value = next.clip;
    if (animationStudyCandidateRef.current) animationStudyCandidateRef.current.value = next.candidate;
    if (animationStudyCameraRef.current) animationStudyCameraRef.current.value = next.camera;
    if (animationStudyNormalizeRef.current) animationStudyNormalizeRef.current.checked = next.normalizeRoot;
  }

  const stopAnimationStudyPlayback = () => {
    if (animationStudyFrameRef.current) cancelAnimationFrame(animationStudyFrameRef.current);
    animationStudyFrameRef.current = 0;
  };

  const playAnimationStudy = () => {
    stopAnimationStudyPlayback();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let previous = performance.now();
    const tick = (timestamp: number) => {
      const state = animationStudyStateRef.current;
      const elapsed = visibleRef.current && !document.hidden ? Math.min(.05, (timestamp - previous) / 1000) : 0;
      previous = timestamp;
      const duration = state.mode === "candidate" ? 5.5 : Math.max(1, ANIMATION_STUDY_CLIP_DURATIONS[state.clip]);
      const current = state.mode === "candidate"
        ? state.transitionProgress
        : state.clipTime / ANIMATION_STUDY_CLIP_DURATIONS[state.clip];
      const next = clamp01(current + elapsed / duration);
      if (state.mode === "candidate") setAnimationStudyState({ transitionProgress: next });
      else setAnimationStudyState({ clipTime: next * ANIMATION_STUDY_CLIP_DURATIONS[state.clip] });
      if (next < 1) animationStudyFrameRef.current = requestAnimationFrame(tick);
      else animationStudyFrameRef.current = 0;
    };
    animationStudyFrameRef.current = requestAnimationFrame(tick);
  };

  const resetAnimationStudy = () => {
    stopAnimationStudyPlayback();
    const state = animationStudyStateRef.current;
    setAnimationStudyState(state.mode === "candidate" ? { transitionProgress: 0 } : { clipTime: 0 });
  };

  const seekAnimationStudy = (delta: number) => {
    stopAnimationStudyPlayback();
    const state = animationStudyStateRef.current;
    if (state.mode === "candidate") setAnimationStudyState({ transitionProgress: state.transitionProgress + delta });
    else setAnimationStudyState({ clipTime: state.clipTime + delta * ANIMATION_STUDY_CLIP_DURATIONS[state.clip] });
  };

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
        <>
          <div className="s01-pullback-story" aria-hidden="true">
            <p>{t("pullbackTitle")}</p>
            <span>{t("pullbackDescription")}</span>
          </div>
          <div className="s01-pullback-graphics" aria-hidden="true">
            <span className="s01-pullback-rail s01-pullback-rail-a" />
            <span className="s01-pullback-rail s01-pullback-rail-b" />
            <span className="s01-pullback-cross s01-pullback-cross-a" />
            <span className="s01-pullback-cross s01-pullback-cross-b" />
            <span className="s01-pullback-optic" />
            <span className="s01-pullback-corner s01-pullback-corner-a" />
            <span className="s01-pullback-corner s01-pullback-corner-b" />
            <span className="s01-pullback-ticks" />
            <span className="s01-pullback-pixels s01-pullback-pixels-a"><i /><i /><i /><i /></span>
            <span className="s01-pullback-pixels s01-pullback-pixels-b"><i /><i /><i /></span>
          </div>
          <div className="s01-airborne-graphics" aria-hidden="true">
            <span className="s01-airborne-horizon"><i /><i /><i /></span>
            <span className="s01-airborne-rise-rail"><i /><i /><i /><i /><i /></span>
            <span className="s01-airborne-register s01-airborne-register-left" />
            <span className="s01-airborne-register s01-airborne-register-right" />
            <span className="s01-airborne-constellation"><i /><i /><i /><i /></span>
            <span className="s01-airborne-fragments s01-airborne-fragments-left"><i /><i /><i /><i /></span>
            <span className="s01-airborne-fragments s01-airborne-fragments-right"><i /><i /><i /></span>
          </div>
        </>
      )}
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
          <label>{t("transitionProgress")}<input data-transition-control="progress" ref={transitionRangeRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => seekTransition(Number(event.currentTarget.value))} /></label>
          <output ref={transitionOutputRef}>0.0000</output>
          <span>{t("transitionBeat")} <b ref={transitionBeatRef}>{t("transitionBeatOpening")}</b></span>
          <span>{t("transitionAmbient")} <b ref={transitionAmbientRef}>0.00s</b></span>
          <span>{t("transitionTravel")} <b ref={transitionTravelRef}>{Math.round(S01_TRANSITION_TRAVEL_DESKTOP * 100)}vh</b></span>
          <label className="s01-awakening-diagnostic-row">{t("awakeningProgress")}<input data-awakening-control="progress" ref={awakeningRangeRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => seekAwakening(Number(event.currentTarget.value))} /></label>
          <output className="s01-awakening-diagnostic-row" ref={awakeningOutputRef}>0.0000</output>
          <span className="s01-awakening-diagnostic-row">{t("awakeningBeat")} <b ref={awakeningBeatRef}>{t("awakeningBeatDormant")}</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningPitch")} <b ref={awakeningPitchRef}>-9.00°</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningQuaternion")} <b ref={awakeningQuaternionRef}>—</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningPower")} <b ref={awakeningPowerRef}>0.000</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningEmphasis")} <b ref={awakeningEmphasisRef}>0.000</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningVisor")} <b ref={awakeningVisorRef}>0.0000</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningHud")} <b ref={awakeningHudRef}>0.000</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningCore")} <b ref={awakeningCoreRef}>-90.00°</b></span>
          <span className="s01-awakening-diagnostic-row">{t("awakeningTravel")} <b ref={awakeningTravelRef}>{Math.round(S01_AWAKENING_TRAVEL_DESKTOP * 100)}vh</b></span>
          <label className="s01-pullback-diagnostic-row">{t("pullbackProgress")}<input data-pullback-control="progress" ref={pullbackRangeRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => seekPullback(Number(event.currentTarget.value))} /></label>
          <output className="s01-pullback-diagnostic-row" ref={pullbackOutputRef}>0.0000</output>
          <span className="s01-pullback-diagnostic-row">{t("pullbackBeat")} <b ref={pullbackBeatRef}>{t("pullbackBeatAwakeHold")}</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackGlobal")} <b ref={pullbackGlobalRef}>0.0000</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackCamera")} <b ref={pullbackCameraRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackTarget")} <b ref={pullbackTargetRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackFov")} <b ref={pullbackFovRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackBounds")} <b ref={pullbackBoundsRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackProjected")} <b ref={pullbackProjectedRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackHud")} <b ref={pullbackHudRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackType")} <b ref={pullbackTypeRef}>—</b></span>
          <span className="s01-pullback-diagnostic-row">{t("pullbackTravel")} <b ref={pullbackTravelRef}>{Math.round(S01_PULLBACK_DELIBERATE_TRAVEL_DESKTOP * 100)}vh</b></span>
          <label className="s01-ascent-diagnostic-row">{t("ascentProgress")}<input data-ascent-control="progress" ref={ascentRangeRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => seekAscent(Number(event.currentTarget.value))} /></label>
          <output className="s01-ascent-diagnostic-row" ref={ascentOutputRef}>0.0000</output>
          <span className="s01-ascent-diagnostic-row">{t("ascentBeat")} <b ref={ascentBeatRef}>{t("ascentBeatPreparation")}</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentSegment")} <b ref={ascentSegmentRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentWeights")} <b ref={ascentWeightsRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentHead")} <b ref={ascentHeadRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentRawHips")} <b ref={ascentRawHipsRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentCompensation")} <b ref={ascentCompensationRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentDisplacement")} <b ref={ascentDisplacementRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentRoot")} <b ref={ascentRootRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentCamera")} <b ref={ascentCameraRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentBounds")} <b ref={ascentBoundsRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("ascentTravel")} <b ref={ascentTravelRef}>{Math.round(S01_ASCENT_TRAVEL_DESKTOP * 100)}vh</b></span>
          <span className="s01-ascent-diagnostic-row">{t("spectralVariant")} <b ref={spectralVariantRef}>baseline</b></span>
          <span className="s01-ascent-diagnostic-row">{t("spectralProgress")} <b ref={spectralProgressRef}>0.000000 · 0.000000</b></span>
          <span className="s01-ascent-diagnostic-row">{t("spectralResponses")} <b ref={spectralResponseRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("spectralProperties")} <b ref={spectralPropertiesRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("spectralRuntime")} <b ref={spectralRuntimeRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("auraVariant")} <b ref={auraVariantRef}>off</b></span>
          <span className="s01-ascent-diagnostic-row">{t("auraProgress")} <b ref={auraProgressRef}>0.000000 · 0.000000</b></span>
          <span className="s01-ascent-diagnostic-row">{t("auraGeometry")} <b ref={auraGeometryRef}>—</b></span>
          <span className="s01-ascent-diagnostic-row">{t("auraRuntime")} <b ref={auraRuntimeRef}>—</b></span>
        </div>
      )}
      {process.env.NODE_ENV === "development" && (
        <aside className="s01-animation-study" aria-label="Authored animation study controls">
          <header>
            <strong>H3.1.6-A / AUTHORED MOTION</strong>
            <span>Development-only · production timeline isolated</span>
          </header>
          <div className="s01-animation-study-grid">
            <label>Study mode
              <select data-study-control="mode" ref={animationStudyModeRef} defaultValue="candidate" onChange={event => {
                stopAnimationStudyPlayback();
                setAnimationStudyState({ mode: event.currentTarget.value as AnimationStudyMode });
              }}>
                <option value="candidate">Candidate transition</option>
                <option value="clip">Native clip audit</option>
              </select>
            </label>
            <label>Candidate
              <select data-study-control="candidate" ref={animationStudyCandidateRef} defaultValue="A" onChange={event => {
                stopAnimationStudyPlayback();
                setAnimationStudyState({ mode: "candidate", candidate: event.currentTarget.value as AnimationStudyCandidateId });
              }}>
                {Object.values(ANIMATION_STUDY_CANDIDATES).map(candidate => (
                  <option key={candidate.id} value={candidate.id}>{candidate.id} · {candidate.label}</option>
                ))}
              </select>
            </label>
            <label>Native clip
              <select data-study-control="clip" ref={animationStudyClipRef} defaultValue="power_on" onChange={event => {
                stopAnimationStudyPlayback();
                const clip = event.currentTarget.value as CharacterClip;
                if (animationStudyClipTimeRef.current) animationStudyClipTimeRef.current.max = ANIMATION_STUDY_CLIP_DURATIONS[clip].toString();
                setAnimationStudyState({ mode: "clip", clip, clipTime: 0 });
              }}>
                {(["idle", "power_on", "build", "descent"] as const).map(clip => <option key={clip} value={clip}>{clip}</option>)}
              </select>
            </label>
            <label>Diagnostic camera
              <select data-study-control="camera" ref={animationStudyCameraRef} defaultValue="approved" onChange={event => setAnimationStudyState({ camera: event.currentTarget.value as AnimationStudyCameraView })}>
                <option value="approved">Approved H3.1.5-R1 wide</option>
                <option value="front">Front</option>
                <option value="side">Side</option>
                <option value="three-quarter">Three-quarter</option>
                <option value="rear">Rear</option>
              </select>
            </label>
          </div>
          <label className="s01-animation-study-range">Transition progress
            <input data-study-control="progress" ref={animationStudyProgressRef} type="range" min="0" max="1" step=".001" defaultValue="0" onChange={event => {
              stopAnimationStudyPlayback();
              setAnimationStudyState({ mode: "candidate", transitionProgress: Number(event.currentTarget.value) });
            }} />
            <output ref={animationStudyProgressOutputRef}>0.0000</output>
          </label>
          <label className="s01-animation-study-range">Exact clip time
            <input data-study-control="time" ref={animationStudyClipTimeRef} type="range" min="0" max={ANIMATION_STUDY_CLIP_DURATIONS.power_on} step=".001" defaultValue="2.13" onChange={event => {
              stopAnimationStudyPlayback();
              setAnimationStudyState({ mode: "clip", clipTime: Number(event.currentTarget.value) });
            }} />
            <output ref={animationStudyClipOutputRef}>2.130s</output>
          </label>
          <label className="s01-animation-study-range">Normalized clip progress
            <input data-study-control="normalized" ref={animationStudyClipNormalizedRef} type="range" min="0" max="1" step=".001" defaultValue=".7988" onChange={event => {
              stopAnimationStudyPlayback();
              const state = animationStudyStateRef.current;
              setAnimationStudyState({ mode: "clip", clipTime: Number(event.currentTarget.value) * ANIMATION_STUDY_CLIP_DURATIONS[state.clip] });
            }} />
          </label>
          <div className="s01-animation-study-actions">
            <button type="button" onClick={() => seekAnimationStudy(-.05)}>← Reverse seek</button>
            <button type="button" onClick={playAnimationStudy}>Play</button>
            <button type="button" onClick={stopAnimationStudyPlayback}>Pause</button>
            <button type="button" onClick={resetAnimationStudy}>Reset</button>
            <button type="button" onClick={() => seekAnimationStudy(.05)}>Forward seek →</button>
            <label><input data-study-control="root" ref={animationStudyNormalizeRef} type="checkbox" onChange={event => setAnimationStudyState({ normalizeRoot: event.currentTarget.checked })} /> Normalize root for diagnosis</label>
          </div>
          <dl className="s01-animation-study-values">
            <div><dt>Active sample</dt><dd ref={animationStudyActiveRef}>—</dd></div>
            <div><dt>Mixer weights</dt><dd ref={animationStudyWeightsRef}>—</dd></div>
            <div><dt>Outer root pos · quat</dt><dd ref={animationStudyRootRef}>—</dd></div>
            <div><dt>Hips offset · local</dt><dd ref={animationStudyHipsRef}>—</dd></div>
            <div><dt>Head world quaternion</dt><dd ref={animationStudyHeadRef}>—</dd></div>
            <div><dt>Bounds · projected</dt><dd ref={animationStudyBoundsRef}>—</dd></div>
          </dl>
        </aside>
      )}
      {process.env.NODE_ENV === "development" && <div ref={animationStudyStampRef} className="s01-animation-study-stamp" aria-hidden="true" />}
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
