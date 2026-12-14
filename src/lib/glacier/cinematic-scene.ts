import {
  ACESFilmicToneMapping, Box3, Color, PerspectiveCamera, Quaternion, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import { loadGlacierCharacter } from "./character";
import { applyS01HeadPitch, applyS01HeadPose, sampleAuthoredClip, sampleAuthoredTransition, sampleCinematicAnimation, sampleRootPosition, sampleS01AmbientAnimation, sampleS01AscentAnimation, sampleS01IdlePose, type S01PoseVariant } from "./cinematic-animation";
import { createCinematicAura } from "./cinematic-aura";
import { createCinematicAfterimages } from "./cinematic-afterimages";
import { CONTACT_PROGRESS } from "./cinematic-timing";
import { createCinematicBackdrop } from "./cinematic-backdrop";
import { createCinematicEnvironment } from "./cinematic-environment";
import { createCinematicMaterials } from "./cinematic-materials";
import { applyS01Look, createS01MaterialAmbient, getS01LightingProfile, type S01LookVariant } from "./cinematic-s01-look";
import { createS01Atmosphere, type S01AtmosphereVariant } from "./cinematic-s01-atmosphere";
import { getS01PreviewCamera } from "./cinematic-s01-preview";
import { createS01IndustrialStripes, type S01StripeVariant } from "./cinematic-s01-stripes";
import { sampleS01Awakening, type S01AwakeningPolishVariant } from "./cinematic-s01-awakening";
import { sampleS01Ascent, type S01AirborneFramingVariant, type S01AscentDiagnosticView, type S01AscentVariant } from "./cinematic-s01-ascent";
import { createS01SpectralMaterialController, type S01SpectralMaterialVariant } from "./cinematic-s01-spectral-materials";
import { createS01Aura, type S01AuraVariant } from "./cinematic-s01-aura";
import { createS01PullbackCameraPath, type S01PullbackCameraPath } from "./cinematic-s01-pullback";
import { createCinematicType } from "./cinematic-type";
import { sampleCinematicShot, sampleCinematicCameraArc, HARD_CUT_PROGRESS, clamp01, ramp } from "./cinematic-shot-plan";
import { createHeroLighting } from "./hero-lighting";
import { glacierPixelRatio } from "./quality-policy";
import type { CharacterClip } from "./manifest";
import type { AnimationStudyCameraView, AnimationStudyCandidateId, AnimationStudyMode } from "./cinematic-animation-study";

export type CinematicSceneController = {
  setProgress(progress: number): void;
  setS01TransitionProgress(progress: number): void;
  setS01AwakeningProgress(progress: number): void;
  setS01PullbackProgress(progress: number): void;
  setS01AscentProgress(progress: number, segmentReached?: boolean): void;
  setAnimationStudyState(state: Partial<AnimationStudyState>): void;
  setAmbientPlaying(playing: boolean): void;
  setAmbientTime(elapsedSeconds: number): void;
  setVisible(visible: boolean): void;
  resize(): void;
  dispose(): void;
};

export type AnimationStudyState = {
  mode: AnimationStudyMode;
  clip: CharacterClip;
  clipTime: number;
  candidate: AnimationStudyCandidateId;
  transitionProgress: number;
  camera: AnimationStudyCameraView;
  normalizeRoot: boolean;
};

export type CinematicInspection = "off" | "neutral" | "source" | "s01" | "s01-diagnostic";

export type S01SceneOptions = {
  diagnostics?: boolean;
  atmosphere?: S01AtmosphereVariant;
  stripe?: S01StripeVariant;
  backgroundOnly?: boolean;
  pose?: S01PoseVariant;
  transition?: {
    enabled: boolean;
    initialProgress?: number;
  };
  awakening?: {
    enabled: boolean;
    initialProgress?: number;
    variant?: S01AwakeningPolishVariant;
  };
  pullback?: {
    enabled: boolean;
    initialProgress?: number;
    debug?: boolean;
  };
  ascent?: {
    enabled: boolean;
    initialProgress?: number;
    initialSegmentReached?: boolean;
    variant?: S01AscentVariant;
    framing?: S01AirborneFramingVariant;
    debug?: boolean;
    diagnosticView?: S01AscentDiagnosticView;
    spectralMaterial?: S01SpectralMaterialVariant;
    spectralDebug?: boolean;
    aura?: S01AuraVariant;
    auraDebug?: boolean;
  };
  poseAudit?: {
    clip: CharacterClip;
    time: number;
  };
  animationStudy?: Partial<AnimationStudyState> & { enabled: boolean };
  ambient?: {
    enabled: boolean;
    playing?: boolean;
    initialTime?: number;
    intensity?: number;
    onFrame?: (elapsedSeconds: number, playing: boolean) => void;
  };
};

// One renderer, one provisional character and one absolute scroll coordinate.
// Production remains seek-only; the optional S01 review loop samples a separate,
// deterministic ambient clock without changing cinematic progress.
export async function createCinematicScene(canvas: HTMLCanvasElement, words: readonly string[], inspection: CinematicInspection = "off", s01Look: S01LookVariant = "neutral", s01Options: S01SceneOptions = {}): Promise<CinematicSceneController> {
  const neutral = inspection !== "off";
  const s01Preview = inspection === "s01" || inspection === "s01-diagnostic";
  const s01BackgroundOnly = s01Preview && Boolean(s01Options.backgroundOnly);
  const s01TransitionActive = s01Preview && Boolean(s01Options.transition?.enabled);
  const s01AwakeningActive = s01Preview && Boolean(s01Options.awakening?.enabled);
  const s01PullbackActive = s01Preview && Boolean(s01Options.pullback?.enabled);
  const s01AscentActive = s01Preview && Boolean(s01Options.ascent?.enabled);
  const s01DiagnosticsActive = s01Preview && Boolean(s01Options.diagnostics);
  const s01PullbackDebug = s01PullbackActive && Boolean(s01Options.pullback?.debug);
  const s01AscentDebug = s01AscentActive && Boolean(s01Options.ascent?.debug);
  const s01PoseAudit = s01Preview ? s01Options.poseAudit : undefined;
  const s01AnimationStudyActive = s01Preview && Boolean(s01Options.animationStudy?.enabled);
  const s01AwakeningVariant = s01Options.awakening?.variant ?? "baseline";
  const s01AmbientActive = s01Preview && !s01AnimationStudyActive && Boolean(s01Options.ambient?.enabled);
  const s01AmbientIntensity = Math.max(0, Math.min(1, s01Options.ambient?.intensity ?? 1));
  const s01AscentVariant = s01Options.ascent?.variant ?? "cinematic";
  const s01AirborneFraming = s01Options.ascent?.framing ?? "baseline";
  const s01SpectralMaterialVariant = s01Options.ascent?.spectralMaterial ?? "baseline";
  const s01SpectralDebug = s01AscentActive && Boolean(s01Options.ascent?.spectralDebug);
  const s01AuraVariant = s01Options.ascent?.aura ?? "off";
  const s01AuraDebug = s01AscentActive && Boolean(s01Options.ascent?.auraDebug);
  const s01AscentDiagnosticView = s01Options.ascent?.debug
    ? s01Options.ascent?.diagnosticView ?? "approved"
    : "approved";
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(new Color("#0B1013"), 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  if (s01DiagnosticsActive) {
    const context = renderer.getContext();
    const rendererInfo = context.getExtension("WEBGL_debug_renderer_info");
    const rendererName = rendererInfo
      ? String(context.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL))
      : String(context.getParameter(context.RENDERER));
    canvas.dataset.s01Renderer = rendererName;
    canvas.dataset.s01RendererHardware = String(!/swiftshader|software|llvmpipe/i.test(rendererName));
  }
  const scene = new Scene();
  const camera = new PerspectiveCamera(31, 1, 0.05, 100);
  scene.add(camera);
  const lighting = createHeroLighting(scene, renderer, s01Preview ? s01Look : true);
  let character: Awaited<ReturnType<typeof loadGlacierCharacter>>;
  try {
    character = await loadGlacierCharacter();
  } catch (error) {
    lighting.dispose();
    renderer.dispose();
    throw error;
  }
  scene.add(character.root);
  if (s01Preview) applyS01Look(character.materialSlots, s01Look);
  // Calibrate the actual skinned contact pose once, not per frame or from a
  // chapter boundary. 30% of descent gives the deepest compressed bounds;
  // feet stop translating at 27%, earlier: CONTACT_PROGRESS is .705, not .715.
  sampleCinematicAnimation(character, .715, inspection === "source");
  const groundCorrection = -new Box3().setFromObject(character.root, true).min.y;
  sampleCinematicAnimation(character, 0, inspection === "source");
  const s01BaseHipsOffset = character.getHipsOffset();
  const constrained = window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches || navigator.hardwareConcurrency < 6;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const aura = neutral ? null : createCinematicAura(scene);
  const afterimages = neutral || constrained ? null : createCinematicAfterimages(scene, character);
  const materials = neutral ? null : createCinematicMaterials(character.materialSlots);
  const backdrop = neutral ? null : createCinematicBackdrop(scene);
  const s01Atmosphere = s01Preview && s01Options.atmosphere && s01Options.atmosphere !== "off"
    ? createS01Atmosphere(scene, s01Options.atmosphere)
    : null;
  const s01Stripes = s01Preview && s01Options.stripe && s01Options.stripe !== "off"
    ? createS01IndustrialStripes(scene, s01Options.stripe)
    : null;
  const s01MaterialAmbient = s01AmbientActive ? createS01MaterialAmbient(character.materialSlots) : null;
  const s01SpectralMaterials = s01AscentActive
    ? createS01SpectralMaterialController(character.materialSlots, s01SpectralMaterialVariant)
    : null;
  const s01Aura = s01AscentActive && s01AuraVariant !== "off"
    ? createS01Aura(scene, s01AuraVariant, mobile)
    : null;
  const typography = neutral ? null : createCinematicType(camera, words);
  const environment = neutral ? null : createCinematicEnvironment(scene);
  const composer = neutral ? null : new EffectComposer(renderer);
  composer?.addPass(new RenderPass(scene, camera));
  const bloom = neutral ? null : new UnrealBloomPass(new Vector2(1, 1), 0.24, 0.26, 1.38);
  if (bloom) composer?.addPass(bloom);
  composer?.addPass(new OutputPass());

  const position = new Vector3();
  const target = new Vector3();
  const auraOrigin = new Vector3();
  const s01AuraAnchor = new Vector3();
  const palm = new Vector3();
  const pullbackBoundsSize = new Vector3();
  const pullbackProjectedMin = new Vector3();
  const pullbackProjectedMax = new Vector3();
  const pullbackProjectedCorner = new Vector3();
  const animationStudyBounds = new Box3();
  const animationStudyCenter = new Vector3();
  const animationStudyHipsWorld = new Vector3();
  const animationStudyBoneQuaternion = new Quaternion();
  const diagnosticBoneQuaternion = new Quaternion();
  const diagnosticBonePosition = new Vector3();
  const animationStudyZero = new Vector3();
  const ascentBoundaryHipsOffset = new Vector3();
  const ascentAuthoredDisplacement = new Vector3();
  const ascentCompensation = new Vector3();
  const ascentCinematicDisplacement = new Vector3();
  const ascentActualDisplacement = new Vector3();
  const ascentCameraDirection = new Vector3();
  const ascentCameraRight = new Vector3();
  const ascentCameraUp = new Vector3(0, 1, 0);
  const ascentBounds = new Box3();
  const palmJoint = character.root.getObjectByName("Right_Middle_1_Jt");
  let progress = 0;
  let s01TransitionProgress = clamp01(s01Options.transition?.initialProgress ?? 0);
  let s01AwakeningProgress = clamp01(s01Options.awakening?.initialProgress ?? 0);
  let s01PullbackProgress = clamp01(s01Options.pullback?.initialProgress ?? 0);
  let s01AscentProgress = clamp01(s01Options.ascent?.initialProgress ?? 0);
  let s01AscentSegmentReached = s01AscentActive && Boolean(s01Options.ascent?.initialSegmentReached);
  let s01PullbackPath: S01PullbackCameraPath | null = null;
  let s01PullbackPathAspect = Number.NaN;
  let animationStudyState: AnimationStudyState = {
    mode: s01Options.animationStudy?.mode ?? "candidate",
    clip: s01Options.animationStudy?.clip ?? "power_on",
    clipTime: Math.max(0, s01Options.animationStudy?.clipTime ?? 2.13),
    candidate: s01Options.animationStudy?.candidate ?? "A",
    transitionProgress: clamp01(s01Options.animationStudy?.transitionProgress ?? 0),
    camera: s01Options.animationStudy?.camera ?? "approved",
    normalizeRoot: Boolean(s01Options.animationStudy?.normalizeRoot),
  };
  let visible = false;
  let disposed = false;
  let frame = 0;
  let ambientTime = Math.max(0, s01Options.ambient?.initialTime ?? 0);
  let ambientPlaying = s01AmbientActive && (s01Options.ambient?.playing ?? true);
  let ambientPreviousTimestamp: number | null = null;
  let ambientFrameCount = 0;
  let ambientFrameDurationTotal = 0;

  const draw = (timestamp: number) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    if (s01AmbientActive && ambientPlaying) {
      if (ambientPreviousTimestamp !== null) {
        const frameDuration = Math.min(100, Math.max(0, timestamp - ambientPreviousTimestamp));
        ambientTime += frameDuration / 1000;
        if (s01DiagnosticsActive) {
          ambientFrameDurationTotal += frameDuration;
          ambientFrameCount++;
        }
      }
      ambientPreviousTimestamp = timestamp;
    } else {
      ambientPreviousTimestamp = null;
    }
    character.root.position.set(0, 0, 0);
    character.root.rotation.y = 0;
    character.root.visible = !s01BackgroundOnly;
    const s01AwakeningSample = sampleS01Awakening(s01AwakeningProgress, s01AwakeningVariant);
    let animationStudyClip: CharacterClip = animationStudyState.clip;
    let animationStudyClipTime = animationStudyState.clipTime;
    let animationStudyWeights = `${animationStudyState.clip}:1.0000`;
    let animationStudyHeadOffset = 0;
    const ascentSample = sampleS01Ascent(s01AscentProgress, s01AscentVariant, character.height, camera.aspect < .78, s01AirborneFraming);
    const ascentAnimationSampleRef: { current: ReturnType<typeof sampleS01AscentAnimation> | null } = { current: null };
    const sampleCurrentS01Pose = () => {
      if (s01AnimationStudyActive) {
        if (animationStudyState.mode === "clip") {
          sampleAuthoredClip(character, animationStudyState.clip, animationStudyState.clipTime);
        } else {
          const transitionSample = sampleAuthoredTransition(character, animationStudyState.candidate, animationStudyState.transitionProgress);
          animationStudyClip = transitionSample.candidate.clip;
          animationStudyClipTime = transitionSample.targetTime;
          animationStudyWeights = Object.entries(transitionSample.actionWeights).map(([name, weight]) => `${name}:${weight.toFixed(4)}`).join("|");
          // Preserve the approved +3° alert treatment at the exact start, then
          // release it before the target clip owns the head/neck relationship.
          const release = clamp01(animationStudyState.transitionProgress / .65);
          const smoothRelease = release * release * release * (release * (release * 6 - 15) + 10);
          animationStudyHeadOffset = Math.PI / 60 * (1 - smoothRelease);
          applyS01HeadPitch(character, animationStudyHeadOffset, 0);
        }
        return null;
      }
      if (s01AscentActive && s01AscentSegmentReached) {
        const boundarySample = sampleS01AmbientAnimation(
          character,
          ambientTime,
          s01Options.pose ?? "dormant",
          s01AmbientIntensity,
          sampleS01Awakening(1, "assertive").headPitch,
        );
        ascentBoundaryHipsOffset.copy(character.getHipsOffset());
        const ascentAnimationSample = sampleS01AscentAnimation(
          character,
          ascentSample.transitionProgress,
          boundarySample.idleTime,
          ascentSample.sourceIdleMix,
        );
        ascentAnimationSampleRef.current = ascentAnimationSample;
        return {
          idleTime: ascentAnimationSample.sourceTime,
          offsets: { headPitch: ascentAnimationSample.headPitch, neckPitch: 0 },
        };
      }
      if (s01PoseAudit) {
        sampleAuthoredClip(character, s01PoseAudit.clip, s01PoseAudit.time);
        return null;
      }
      return s01AmbientActive
        ? sampleS01AmbientAnimation(
          character,
          ambientTime,
          s01Options.pose ?? "dormant",
          s01AmbientIntensity,
          s01AwakeningActive ? s01AwakeningSample.headPitch : undefined,
        )
        : null;
    };
    let s01AmbientSample = sampleCurrentS01Pose();
    if (!s01AmbientActive && !s01PoseAudit && !s01AnimationStudyActive) sampleCinematicAnimation(character, progress, inspection === "source");
    let rawHipsOffset = character.getHipsOffset();
    if ((s01PullbackActive || s01AscentActive || s01AnimationStudyActive) && (!s01PullbackPath || Math.abs(s01PullbackPathAspect - camera.aspect) > .0001)) {
      // Camera fitting is always derived from one fixed authored pose, so the
      // path cannot change with ambient time, restored scroll or first-frame q.
      character.root.position.set(0, 0, 0);
      sampleS01IdlePose(character, .48, "dormant", sampleS01Awakening(1, "assertive").headPitch);
      character.root.updateMatrixWorld(true);
      const preview = getS01PreviewCamera(camera.aspect, inspection === "s01-diagnostic");
      const previewOffset = s01BaseHipsOffset;
      const pullbackBounds = new Box3().setFromObject(character.root, true);
      s01PullbackPath = createS01PullbackCameraPath({
        startPosition: preview.position.clone().add(previewOffset),
        startTarget: preview.target.clone().add(previewOffset),
        fov: preview.fov,
        aspect: camera.aspect,
        bounds: pullbackBounds,
      });
      s01PullbackPathAspect = camera.aspect;
      character.root.position.set(0, 0, 0);
      s01AmbientSample = sampleCurrentS01Pose();
      rawHipsOffset = character.getHipsOffset();
    }
    if (s01AnimationStudyActive && animationStudyState.normalizeRoot) {
      character.root.position.copy(rawHipsOffset).multiplyScalar(-1);
      character.root.updateMatrixWorld(true);
    }
    if (s01AscentActive && s01AscentSegmentReached) {
      ascentAuthoredDisplacement.copy(rawHipsOffset).sub(ascentBoundaryHipsOffset);
      ascentCompensation.copy(ascentAuthoredDisplacement).multiplyScalar(-1);
      ascentCinematicDisplacement.set(0, ascentSample.cinematicDisplacement, 0);
      ascentActualDisplacement.copy(ascentAuthoredDisplacement).add(ascentCompensation).add(ascentCinematicDisplacement);
    } else {
      ascentAuthoredDisplacement.set(0, 0, 0);
      ascentCompensation.set(0, 0, 0);
      ascentCinematicDisplacement.set(0, 0, 0);
      ascentActualDisplacement.set(0, 0, 0);
    }
    const hipsOffset = s01AnimationStudyActive ? rawHipsOffset : character.getHipsOffset();
    const s01PoseOffsets = s01AnimationStudyActive
      ? { headPitch: animationStudyHeadOffset, neckPitch: 0 }
      : s01AmbientSample?.offsets
      ?? (s01Preview && !s01PoseAudit
        ? s01AwakeningActive
          ? applyS01HeadPitch(character, s01AwakeningSample.headPitch, 0)
          : applyS01HeadPose(character, s01Options.pose ?? "neutral")
        : null);
    const materialResponse = s01MaterialAmbient?.setTime(
      ambientTime,
      s01AmbientIntensity,
      s01AwakeningActive ? s01AwakeningSample.visorBoost : 0,
      s01AwakeningActive ? s01AwakeningSample.reflectionBoost : 0,
    );
    const spectralResponse = s01SpectralMaterials?.setState(
      s01AscentProgress,
      s01AscentSegmentReached,
      ambientTime,
      s01AmbientActive ? s01AmbientIntensity : 0,
    );
    s01Atmosphere?.setTime(ambientTime, s01AmbientActive ? s01AmbientIntensity : 0);
    s01Stripes?.setTime(ambientTime, s01AmbientActive ? s01AmbientIntensity : 0);
    s01Stripes?.setTransitionProgress(s01TransitionActive ? s01TransitionProgress : 0);
    materials?.setProgress(progress);
    backdrop?.setProgress(progress);
    typography?.setProgress(progress);
    environment?.setProgress(progress);
    const { from, to, mix } = sampleCinematicShot(progress);
    // Stop chasing the animated hips during descent: the platform stays fixed.
    const tracking = 1 - ramp(progress, .65, .705);
    sampleCinematicCameraArc(from, to, mix, target, position);
    position.addScaledVector(hipsOffset, tracking);
    target.addScaledVector(hipsOffset, tracking);
    if (s01Preview) {
      const preview = getS01PreviewCamera(camera.aspect, inspection === "s01-diagnostic");
      const previewOffset = s01AnimationStudyActive ? animationStudyZero : s01AmbientActive ? s01BaseHipsOffset : hipsOffset;
      position.copy(preview.position).add(previewOffset);
      target.copy(preview.target).add(previewOffset);
      s01PullbackPath?.sample(s01PullbackProgress, position, target);
      if (s01AscentActive && s01AscentSegmentReached) {
        position.y += ascentSample.cameraLift;
        target.y += ascentSample.cameraLift;
        ascentCameraDirection.copy(position).sub(target).normalize();
        position.addScaledVector(ascentCameraDirection, ascentSample.cameraRetreat);
        ascentCameraRight.crossVectors(ascentCameraUp, ascentCameraDirection).normalize();
        position.addScaledVector(ascentCameraRight, ascentSample.cameraLateral);
        position.y += ascentSample.cameraVertical;
        target.y += ascentSample.cameraVertical;
        if (s01AscentDiagnosticView !== "approved" && s01PullbackPath) {
          const finalAscent = sampleS01Ascent(1, s01AscentVariant, character.height, camera.aspect < .78, s01AirborneFraming);
          const fixedTarget = s01PullbackPath.bounds.getCenter(new Vector3());
          fixedTarget.y += finalAscent.cinematicDisplacement * .5;
          const radius = Math.max(s01PullbackPath.bounds.getSize(new Vector3()).length() * 2, character.height * 1.7);
          target.copy(fixedTarget);
          position.copy(fixedTarget);
          if (s01AscentDiagnosticView === "front") position.z += radius;
          else position.x += radius;
        }
      }
      if (s01AnimationStudyActive && s01PullbackPath) {
        s01PullbackPath.sample(1, position, target);
        if (animationStudyState.camera !== "approved") {
          s01PullbackPath.bounds.getCenter(animationStudyCenter);
          target.copy(animationStudyCenter);
          target.y = s01PullbackPath.bounds.min.y + s01PullbackPath.bounds.getSize(pullbackBoundsSize).y * .5;
          // Diagnostic views use a fixed, slightly wider radius than the
          // approved artistic camera so elongated authored poses keep every
          // joint visible instead of hiding clipping through model scaling.
          const radius = s01PullbackPath.widePosition.distanceTo(s01PullbackPath.wideTarget) * 1.35;
          if (animationStudyState.camera === "front") position.set(target.x, target.y + .08, target.z + radius);
          else if (animationStudyState.camera === "side") position.set(target.x + radius, target.y + .08, target.z);
          else if (animationStudyState.camera === "rear") position.set(target.x, target.y + .08, target.z - radius);
          else position.set(target.x + radius * .7071, target.y + .08, target.z + radius * .7071);
        }
      }
    } else if (camera.aspect < 0.78) {
      if (progress < 0.15) {
        position.set(1.45, 5.05, 6.3).add(hipsOffset);
        target.set(-0.18, 4.75, 0).add(hipsOffset);
      } else {
        position.sub(target).multiplyScalar(1.3).add(target);
        target.y += 0.26;
        position.y += 0.26;
        // The desktop close-up is deliberately left-weighted. Pan its mobile
        // framing back toward the helmet, then release with the next camera move.
        const closeUpPan = progress >= HARD_CUT_PROGRESS ? 1.1 * (1 - ramp(progress, .56, .635)) : 0;
        position.x -= closeUpPan;
        target.x -= closeUpPan;
      }
    }
    if (s01AscentActive && s01AscentSegmentReached) {
      character.root.position.copy(ascentCompensation).add(ascentCinematicDisplacement);
    } else if (!s01AnimationStudyActive) {
      sampleRootPosition(progress, character.root.position);
      character.root.position.y += groundCorrection * ramp(progress, .68, CONTACT_PROGRESS);
    }
    character.root.updateMatrixWorld(true);
    // The normalized character is five scene units tall. Anchor the field to
    // the final compensated outer root plus the cached half-height instead of
    // the authored hips offset, whose local translation changes across clips.
    // This follows the rendered body without reapplying raw hips displacement.
    s01AuraAnchor.set(
      character.root.position.x,
      character.root.position.y + character.height * 0.5,
      character.root.position.z,
    );
    const s01AuraSample = s01Aura?.setState(
      s01AscentProgress,
      s01AscentSegmentReached,
      ambientTime,
      s01AmbientActive ? s01AmbientIntensity : 0,
      s01AuraAnchor,
      renderer.getPixelRatio(),
    );
    s01Atmosphere?.setAuraStrength(s01AuraSample?.atmosphereStrength ?? 0);
    auraOrigin.set(0, 2.9, 0).add(hipsOffset).add(character.root.position);
    if (palmJoint) palmJoint.getWorldPosition(palm); else palm.copy(auraOrigin);
    aura?.setProgress(progress, auraOrigin, palm, !constrained);
    afterimages?.setProgress(progress, camera.aspect >= .78, groundCorrection);
    const elapsed = (progress - CONTACT_PROGRESS) / .025;
    const impact = elapsed >= 0 && elapsed <= 1 ? Math.exp(-elapsed * 4) * Math.sin(Math.PI * Math.min(1, elapsed * 5)) : 0;
    const shake = !constrained && elapsed >= 0 && elapsed <= 1 ? Math.sin(elapsed * Math.PI * 5) * Math.exp(-elapsed * 4) : 0;
    position.y -= shake * .14;
    position.x += shake * .055;
    camera.position.copy(position);
    camera.lookAt(target);
    camera.rotateZ(shake * .0105);
    const previewCamera = s01Preview ? getS01PreviewCamera(camera.aspect, inspection === "s01-diagnostic") : null;
    camera.fov = previewCamera?.fov ?? ((from.fov + (to.fov - from.fov) * mix) + (camera.aspect < 0.78 ? 7 : 0));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    if (s01Preview && s01DiagnosticsActive) {
      canvas.dataset.s01Camera = position.toArray().map(value => value.toFixed(4)).join(",");
      canvas.dataset.s01Target = target.toArray().map(value => value.toFixed(4)).join(",");
      canvas.dataset.s01Fov = camera.fov.toFixed(2);
      canvas.dataset.s01RootRotation = [character.root.rotation.x, character.root.rotation.y, character.root.rotation.z]
        .map(value => value.toFixed(4)).join(",");
      canvas.dataset.s01RootPosition = character.root.position.toArray().map(value => value.toFixed(4)).join(",");
      canvas.dataset.s01Look = s01Look;
      canvas.dataset.s01Atmosphere = s01Options.atmosphere ?? "off";
      canvas.dataset.s01Stripe = s01Options.stripe ?? "off";
      canvas.dataset.s01BackgroundOnly = String(s01BackgroundOnly);
      canvas.dataset.s01Pose = s01Options.pose ?? "neutral";
      canvas.dataset.s01PoseOffset = s01PoseOffsets
        ? `${s01PoseOffsets.headPitch.toFixed(4)},${s01PoseOffsets.neckPitch.toFixed(4)}`
        : "0.0000,0.0000";
      canvas.dataset.s01PoseSample = `idle@${(s01AmbientSample?.idleTime ?? .48).toFixed(4)}`;
      canvas.dataset.s01Motion = s01PullbackActive
        ? s01AscentActive ? "ascent" : "pullback"
        : s01TransitionActive
        ? "transition"
        : s01AmbientActive ? (ambientPlaying ? "ambient-playing" : "ambient-paused") : "static";
      canvas.dataset.s01TransitionProgress = s01TransitionProgress.toFixed(4);
      canvas.dataset.s01AwakeningProgress = s01AwakeningProgress.toFixed(4);
      canvas.dataset.s01PullbackProgress = s01PullbackProgress.toFixed(4);
      canvas.dataset.s01AscentProgress = s01AscentProgress.toFixed(4);
      canvas.dataset.s01AscentSegmentReached = String(s01AscentSegmentReached);
      canvas.dataset.s01SpectralMaterial = s01SpectralMaterialVariant;
      canvas.dataset.s01SpectralProgress = (spectralResponse?.progress ?? 0).toFixed(6);
      canvas.dataset.s01SpectralAmbientPhase = (spectralResponse?.phase ?? 0).toFixed(6);
      canvas.dataset.s01AuraVariant = s01AuraVariant;
      canvas.dataset.s01AuraReveal = (s01AuraSample?.reveal ?? 0).toFixed(6);
      canvas.dataset.s01AuraPhase = (s01AuraSample?.phase ?? 0).toFixed(6);
      canvas.dataset.s01AuraCharacterAnchor = s01AuraAnchor.toArray().map(value => value.toFixed(6)).join(",");
      canvas.dataset.s01AuraAnchor = s01Aura ? s01AuraAnchor.toArray().map(value => value.toFixed(6)).join(",") : "inactive";
      canvas.dataset.s01AuraQuality = mobile ? "mobile" : constrained ? "constrained" : "desktop";
      canvas.dataset.s01PullbackCalibrationPose = "idle@0.480s|assertive-head@3deg";
      if (s01PoseAudit) canvas.dataset.s01PoseAudit = `${s01PoseAudit.clip}@${s01PoseAudit.time.toFixed(3)}s`;
      if (s01AnimationStudyActive) {
        const hips = character.root.getObjectByName("Hips_Jt");
        animationStudyBounds.setFromObject(character.root, true);
        animationStudyBounds.getSize(pullbackBoundsSize);
        pullbackProjectedMin.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 0);
        pullbackProjectedMax.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, 0);
        for (const x of [animationStudyBounds.min.x, animationStudyBounds.max.x]) {
          for (const y of [animationStudyBounds.min.y, animationStudyBounds.max.y]) {
            for (const z of [animationStudyBounds.min.z, animationStudyBounds.max.z]) {
              pullbackProjectedCorner.set(x, y, z).project(camera);
              pullbackProjectedMin.x = Math.min(pullbackProjectedMin.x, pullbackProjectedCorner.x);
              pullbackProjectedMin.y = Math.min(pullbackProjectedMin.y, pullbackProjectedCorner.y);
              pullbackProjectedMax.x = Math.max(pullbackProjectedMax.x, pullbackProjectedCorner.x);
              pullbackProjectedMax.y = Math.max(pullbackProjectedMax.y, pullbackProjectedCorner.y);
            }
          }
        }
        canvas.dataset.animationStudyMode = animationStudyState.mode;
        canvas.dataset.animationStudyClip = animationStudyClip;
        canvas.dataset.animationStudyClipTime = animationStudyClipTime.toFixed(4);
        canvas.dataset.animationStudyCandidate = animationStudyState.candidate;
        canvas.dataset.animationStudyProgress = animationStudyState.transitionProgress.toFixed(4);
        canvas.dataset.animationStudyWeights = animationStudyWeights;
        canvas.dataset.animationStudyCamera = animationStudyState.camera;
        canvas.dataset.animationStudyRootNormalized = String(animationStudyState.normalizeRoot);
        canvas.dataset.animationStudyOuterRootPosition = character.root.position.toArray().map(value => value.toFixed(5)).join(",");
        canvas.dataset.animationStudyOuterRootQuaternion = character.root.quaternion.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.animationStudyHipsOffset = rawHipsOffset.toArray().map(value => value.toFixed(5)).join(",");
        if (hips) {
          canvas.dataset.animationStudyHipsLocalPosition = hips.position.toArray().map(value => value.toFixed(5)).join(",");
          canvas.dataset.animationStudyHipsLocalQuaternion = hips.quaternion.toArray().map(value => value.toFixed(6)).join(",");
          canvas.dataset.animationStudyHipsWorldPosition = hips.getWorldPosition(animationStudyHipsWorld).toArray().map(value => value.toFixed(5)).join(",");
        }
        canvas.dataset.animationStudyBounds = [animationStudyBounds.min.x, animationStudyBounds.min.y, animationStudyBounds.min.z, animationStudyBounds.max.x, animationStudyBounds.max.y, animationStudyBounds.max.z]
          .map(value => value.toFixed(4)).join(",");
        canvas.dataset.animationStudyBoundsSize = pullbackBoundsSize.toArray().map(value => value.toFixed(4)).join(",");
        canvas.dataset.animationStudyProjectedBounds = [pullbackProjectedMin.x, pullbackProjectedMin.y, pullbackProjectedMax.x, pullbackProjectedMax.y]
          .map(value => value.toFixed(4)).join(",");
        for (const boneName of ["Head_Jt", "Neck_Jt", "Spine_2_Jt", "Right_Shoulder_Jt", "Left_Shoulder_Jt"] as const) {
          const bone = character.root.getObjectByName(boneName);
          if (bone) canvas.dataset[`animationStudy${boneName.replaceAll("_", "")}WorldQuaternion`] = bone.getWorldQuaternion(animationStudyBoneQuaternion).toArray().map(value => value.toFixed(6)).join(",");
        }
      }
      if (s01AscentDebug) {
        const ascentAnimationSample = ascentAnimationSampleRef.current;
        ascentBounds.setFromObject(character.root, true);
        ascentBounds.getSize(pullbackBoundsSize);
        pullbackProjectedMin.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 0);
        pullbackProjectedMax.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, 0);
        for (const x of [ascentBounds.min.x, ascentBounds.max.x]) {
          for (const y of [ascentBounds.min.y, ascentBounds.max.y]) {
            for (const z of [ascentBounds.min.z, ascentBounds.max.z]) {
              pullbackProjectedCorner.set(x, y, z).project(camera);
              pullbackProjectedMin.x = Math.min(pullbackProjectedMin.x, pullbackProjectedCorner.x);
              pullbackProjectedMin.y = Math.min(pullbackProjectedMin.y, pullbackProjectedCorner.y);
              pullbackProjectedMax.x = Math.max(pullbackProjectedMax.x, pullbackProjectedCorner.x);
              pullbackProjectedMax.y = Math.max(pullbackProjectedMax.y, pullbackProjectedCorner.y);
            }
          }
        }
        canvas.dataset.s01AscentVariant = s01AscentVariant;
        canvas.dataset.s01AirborneFraming = s01AirborneFraming;
        canvas.dataset.s01AscentDiagnosticView = s01AscentDiagnosticView;
        canvas.dataset.s01AscentBeat = ascentSample.beat;
        canvas.dataset.s01AscentTransitionProgress = ascentSample.transitionProgress.toFixed(6);
        canvas.dataset.s01AscentSourceTime = (ascentAnimationSample?.sourceTime ?? .48).toFixed(6);
        canvas.dataset.s01AscentClip = ascentAnimationSample?.candidate.clip ?? "power_on";
        canvas.dataset.s01AscentClipTime = (ascentAnimationSample?.targetTime ?? .8).toFixed(6);
        canvas.dataset.s01AscentWeights = ascentAnimationSample
          ? Object.entries(ascentAnimationSample.actionWeights).map(([name, weight]) => `${name}:${weight.toFixed(6)}`).join("|")
          : "idle:1.000000";
        canvas.dataset.s01AscentHeadOffset = (ascentAnimationSample?.headPitch ?? Math.PI / 60).toFixed(6);
        canvas.dataset.s01AscentBoundaryHips = ascentBoundaryHipsOffset.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.s01AscentRawAuthoredDisplacement = ascentAuthoredDisplacement.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.s01AscentCompensation = ascentCompensation.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.s01AscentCinematicDisplacement = ascentCinematicDisplacement.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.s01AscentActualDisplacement = ascentActualDisplacement.toArray().map(value => value.toFixed(6)).join(",");
        canvas.dataset.s01AscentCameraLift = ascentSample.cameraLift.toFixed(6);
        canvas.dataset.s01AscentCameraRetreat = ascentSample.cameraRetreat.toFixed(6);
        canvas.dataset.s01AscentCameraLateral = ascentSample.cameraLateral.toFixed(6);
        canvas.dataset.s01AscentCameraVertical = ascentSample.cameraVertical.toFixed(6);
        canvas.dataset.s01AscentCameraDistance = camera.position.distanceTo(target).toFixed(6);
        canvas.dataset.s01AscentBounds = [ascentBounds.min.x, ascentBounds.min.y, ascentBounds.min.z, ascentBounds.max.x, ascentBounds.max.y, ascentBounds.max.z]
          .map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01AscentBoundsSize = pullbackBoundsSize.toArray().map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01AscentProjectedBounds = [pullbackProjectedMin.x, pullbackProjectedMin.y, pullbackProjectedMax.x, pullbackProjectedMax.y]
          .map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01AscentProjectedHeight = ((pullbackProjectedMax.y - pullbackProjectedMin.y) * .5).toFixed(6);
        canvas.dataset.s01AscentCharacterScale = (character.root.children[0]?.scale.x ?? 1).toFixed(8);
      }
      if (s01SpectralDebug && spectralResponse) {
        const serialized = s01SpectralMaterials?.serializeDiagnostics(s01AscentProgress, s01AscentSegmentReached);
        canvas.dataset.s01SpectralResponses = serialized?.responses ?? "";
        canvas.dataset.s01SpectralSurfaceProperties = serialized?.properties ?? "";
      }
      if (s01AuraDebug && s01Aura) {
        canvas.dataset.s01AuraRibbons = String(s01Aura.profile.ribbons);
        canvas.dataset.s01AuraFilaments = String(s01Aura.profile.filaments);
        canvas.dataset.s01AuraParticles = String(s01Aura.profile.particles);
        canvas.dataset.s01AuraRibbonVertices = String(s01Aura.geometry.ribbonVertices);
        canvas.dataset.s01AuraParticleVertices = String(s01Aura.geometry.particleVertices);
      }
      if (s01PullbackDebug || s01AscentDebug) {
        for (const boneName of ["Head_Jt", "Neck_Jt", "Spine_1_Jt", "Spine_2_Jt", "Right_Shoulder_Jt", "Left_Shoulder_Jt"] as const) {
          const bone = character.root.getObjectByName(boneName);
          if (!bone) continue;
          const key = boneName.replaceAll("_", "");
          canvas.dataset[`s01${key}WorldQuaternion`] = bone.getWorldQuaternion(diagnosticBoneQuaternion)
            .toArray().map(value => value.toFixed(6)).join(",");
          canvas.dataset[`s01${key}WorldPosition`] = bone.getWorldPosition(diagnosticBonePosition)
            .toArray().map(value => value.toFixed(5)).join(",");
        }
      }
      canvas.dataset.s01AwakeningBeat = s01AwakeningSample.beat;
      canvas.dataset.s01AwakeningPower = s01AwakeningSample.power.toFixed(4);
      canvas.dataset.s01AwakeningEmphasis = s01AwakeningSample.emphasis.toFixed(4);
      canvas.dataset.s01VisorMultiplier = (materialResponse?.visorMultiplier ?? 1).toFixed(4);
      canvas.dataset.s01VisorIntensity = (materialResponse?.maxEmissiveIntensity ?? 0).toFixed(4);
      canvas.dataset.s01HudResponse = s01AwakeningSample.hudResponse.toFixed(4);
      canvas.dataset.s01IntendedHeadPitch = s01AwakeningSample.headPitch.toFixed(6);
      canvas.dataset.s01IntendedHeadPitchDegrees = (s01AwakeningSample.headPitch * 180 / Math.PI).toFixed(3);
      canvas.dataset.s01NeckOffset = "0.000000";
      if (s01PullbackPath && s01PullbackDebug) {
        const bounds = s01PullbackPath.bounds;
        bounds.getSize(pullbackBoundsSize);
        pullbackProjectedMin.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 0);
        pullbackProjectedMax.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, 0);
        for (const x of [bounds.min.x, bounds.max.x]) {
          for (const y of [bounds.min.y, bounds.max.y]) {
            for (const z of [bounds.min.z, bounds.max.z]) {
              pullbackProjectedCorner.set(x, y, z).project(camera);
              pullbackProjectedMin.x = Math.min(pullbackProjectedMin.x, pullbackProjectedCorner.x);
              pullbackProjectedMin.y = Math.min(pullbackProjectedMin.y, pullbackProjectedCorner.y);
              pullbackProjectedMax.x = Math.max(pullbackProjectedMax.x, pullbackProjectedCorner.x);
              pullbackProjectedMax.y = Math.max(pullbackProjectedMax.y, pullbackProjectedCorner.y);
            }
          }
        }
        canvas.dataset.s01PullbackBounds = [bounds.min.x, bounds.min.y, bounds.min.z, bounds.max.x, bounds.max.y, bounds.max.z]
          .map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01PullbackBoundsSize = pullbackBoundsSize.toArray().map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01PullbackProjectedBounds = [pullbackProjectedMin.x, pullbackProjectedMin.y, pullbackProjectedMax.x, pullbackProjectedMax.y]
          .map(value => value.toFixed(4)).join(",");
        canvas.dataset.s01PullbackBodyHeight = `${(((pullbackProjectedMax.y - pullbackProjectedMin.y) / 2) * 100).toFixed(2)}%`;
      }
      canvas.dataset.s01AmbientTime = ambientTime.toFixed(3);
      canvas.dataset.s01FrameCount = String(ambientFrameCount);
      canvas.dataset.s01AverageFrameMs = ambientFrameCount > 0
        ? (ambientFrameDurationTotal / ambientFrameCount).toFixed(3)
        : "0.000";
      for (const [datasetKey, boneName] of [["s01HeadQuaternion", "Head_Jt"], ["s01NeckQuaternion", "Neck_Jt"]] as const) {
        const bone = character.root.getObjectByName(boneName);
        if (bone) canvas.dataset[datasetKey] = bone.quaternion.toArray().map(value => value.toFixed(6)).join(",");
      }
    }
    typography?.resize(camera.aspect, camera.fov);
    const s01Lighting = getS01LightingProfile(s01Look);
    if (s01Preview) {
      const power = s01AwakeningActive ? s01AwakeningSample.power : 0;
      const polished = s01AwakeningActive && s01AwakeningVariant !== "baseline";
      const emphasis = polished ? s01AwakeningSample.emphasis : 0;
      const settled = polished ? s01AwakeningSample.settled : 0;
      const pullbackIllumination = s01PullbackActive ? ramp(s01PullbackProgress, .45, .85) : 0;
      lighting.setScene(
        s01Lighting.key * (1 + (polished ? power * .018 + emphasis * .016 : power * .055) + pullbackIllumination * .03),
        s01Lighting.fill * (1 + (polished ? power * .012 + emphasis * .01 : power * .035) + pullbackIllumination * .06),
        s01Lighting.rim * (1 + (polished ? power * .045 + emphasis * .07 + settled * .02 : power * .11) + pullbackIllumination * .04),
        s01Lighting.environment * (1 + (polished ? power * .018 + emphasis * .025 + settled * .007 : power * .045) + pullbackIllumination * .03),
        s01Lighting.spectral,
      );
    }
    else lighting.setScene(
      from.key + (to.key - from.key) * mix,
      from.fill + (to.fill - from.fill) * mix,
      from.rim + (to.rim - from.rim) * mix,
      from.environment + (to.environment - from.environment) * mix,
      ramp(progress, .14, .21) * (1 - ramp(progress, .43, .59)) * 2.5,
    );
    renderer.toneMappingExposure = s01Preview ? s01Lighting.exposure : .73 + ramp(progress, .16, .24) * (1 - ramp(progress, .43, .59)) * .10;
    if (bloom) bloom.strength = .20 + Math.max(0, impact) * .25;
    if (camera.aspect >= 0.78 && composer) composer.render();
    else renderer.render(scene, camera);
    if (s01AuraDebug) {
      canvas.dataset.s01AuraDrawCalls = String(renderer.info.render.calls);
      canvas.dataset.s01AuraTriangles = String(renderer.info.render.triangles);
      canvas.dataset.s01AuraPoints = String(renderer.info.render.points);
    }
    s01Options.ambient?.onFrame?.(ambientTime, ambientPlaying);
    if (s01AmbientActive && ambientPlaying) schedule();
  };
  const schedule = () => {
    if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    if (disposed) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const ratio = glacierPixelRatio();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(width, height);
    backdrop?.resize(width, height, ratio);
    s01Atmosphere?.resize(width, height, ratio);
    s01Stripes?.resize(width, height, ratio);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    typography?.resize(camera.aspect, camera.fov);
    schedule();
  };
  if (s01SpectralMaterials?.requiresCompilation || s01Aura?.requiresCompilation) {
    const compileStartedAt = performance.now();
    try {
      await renderer.compileAsync(scene, camera);
      if (s01SpectralMaterials?.requiresCompilation) canvas.dataset.s01SpectralCompileMode = "async";
      if (s01Aura?.requiresCompilation) canvas.dataset.s01AuraCompileMode = "async";
    } catch {
      renderer.compile(scene, camera);
      if (s01SpectralMaterials?.requiresCompilation) canvas.dataset.s01SpectralCompileMode = "sync-fallback";
      if (s01Aura?.requiresCompilation) canvas.dataset.s01AuraCompileMode = "sync-fallback";
    }
    const compileDuration = (performance.now() - compileStartedAt).toFixed(2);
    if (s01SpectralMaterials?.requiresCompilation) canvas.dataset.s01SpectralCompileMs = compileDuration;
    if (s01Aura?.requiresCompilation) canvas.dataset.s01AuraCompileMs = compileDuration;
  }
  resize();

  return {
    setProgress(value) { progress = clamp01(value); schedule(); },
    setS01TransitionProgress(value) { s01TransitionProgress = clamp01(value); schedule(); },
    setS01AwakeningProgress(value) { s01AwakeningProgress = clamp01(value); schedule(); },
    setS01PullbackProgress(value) { s01PullbackProgress = clamp01(value); schedule(); },
    setS01AscentProgress(value, segmentReached = value > 0) {
      s01AscentProgress = clamp01(value);
      s01AscentSegmentReached = s01AscentActive && segmentReached;
      schedule();
    },
    setAnimationStudyState(value) {
      animationStudyState = {
        ...animationStudyState,
        ...value,
        clipTime: Math.max(0, value.clipTime ?? animationStudyState.clipTime),
        transitionProgress: clamp01(value.transitionProgress ?? animationStudyState.transitionProgress),
      };
      schedule();
    },
    setAmbientPlaying(value) {
      ambientPlaying = s01AmbientActive && value;
      ambientPreviousTimestamp = null;
      schedule();
    },
    setAmbientTime(value) {
      ambientTime = Math.max(0, value);
      ambientPreviousTimestamp = null;
      schedule();
    },
    setVisible(value) {
      visible = value;
      if (!value && frame) { cancelAnimationFrame(frame); frame = 0; ambientPreviousTimestamp = null; }
      else if (value) schedule();
    },
    resize,
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      s01MaterialAmbient?.restore();
      s01SpectralMaterials?.dispose();
      s01Aura?.dispose();
      character.dispose();
      aura?.dispose();
      afterimages?.dispose();
      environment?.dispose();
      backdrop?.dispose();
      s01Atmosphere?.dispose();
      s01Stripes?.dispose();
      typography?.dispose();
      lighting.dispose();
      composer?.dispose();
      delete canvas.dataset.s01Camera;
      delete canvas.dataset.s01Target;
      delete canvas.dataset.s01Fov;
      delete canvas.dataset.s01RootRotation;
      delete canvas.dataset.s01RootPosition;
      delete canvas.dataset.s01Look;
      delete canvas.dataset.s01Atmosphere;
      delete canvas.dataset.s01Stripe;
      delete canvas.dataset.s01BackgroundOnly;
      delete canvas.dataset.s01Pose;
      delete canvas.dataset.s01PoseOffset;
      delete canvas.dataset.s01PoseSample;
      delete canvas.dataset.s01Motion;
      delete canvas.dataset.s01TransitionProgress;
      delete canvas.dataset.s01AwakeningProgress;
      delete canvas.dataset.s01PullbackProgress;
      for (const key of Object.keys(canvas.dataset)) {
        if (key.startsWith("s01Ascent")) delete canvas.dataset[key];
        if (key.startsWith("s01Spectral")) delete canvas.dataset[key];
        if (key.startsWith("s01Aura")) delete canvas.dataset[key];
      }
      delete canvas.dataset.s01PullbackCalibrationPose;
      delete canvas.dataset.s01PoseAudit;
      delete canvas.dataset.s01AwakeningBeat;
      delete canvas.dataset.s01AwakeningPower;
      delete canvas.dataset.s01AwakeningEmphasis;
      delete canvas.dataset.s01VisorMultiplier;
      delete canvas.dataset.s01VisorIntensity;
      delete canvas.dataset.s01HudResponse;
      delete canvas.dataset.s01IntendedHeadPitch;
      delete canvas.dataset.s01IntendedHeadPitchDegrees;
      delete canvas.dataset.s01NeckOffset;
      delete canvas.dataset.s01AmbientTime;
      delete canvas.dataset.s01FrameCount;
      delete canvas.dataset.s01AverageFrameMs;
      delete canvas.dataset.s01HeadQuaternion;
      delete canvas.dataset.s01NeckQuaternion;
      delete canvas.dataset.s01PullbackBounds;
      delete canvas.dataset.s01PullbackBoundsSize;
      delete canvas.dataset.s01PullbackProjectedBounds;
      delete canvas.dataset.s01PullbackBodyHeight;
      for (const key of Object.keys(canvas.dataset)) {
        if (key.startsWith("animationStudy")) delete canvas.dataset[key];
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
