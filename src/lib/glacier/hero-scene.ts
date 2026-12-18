import {
  ACESFilmicToneMapping, Color, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";

import { loadGlacierCharacter } from "./character";
import { sampleS01AmbientAnimation } from "./cinematic-animation";
import { createS01Atmosphere } from "./cinematic-s01-atmosphere";
import { sampleS01Awakening } from "./cinematic-s01-awakening";
import { applyS01Look, createS01MaterialAmbient, getS01LightingProfile } from "./cinematic-s01-look";
import { getS01PreviewCamera } from "./cinematic-s01-preview";
import { createS01IndustrialStripes } from "./cinematic-s01-stripes";
import { createHeroLighting } from "./hero-lighting";
import { glacierPixelRatio } from "./quality-policy";

export type GlacialHeroController = {
  setPointer(x: number, y: number): void;
  setReducedMotion(reduced: boolean): void;
  setPaused(paused: boolean): void;
  setVisible(visible: boolean): void;
  resize(): void;
  dispose(): void;
};

export type GlacialHeroFrame = {
  progress: number;
  power: number;
  hudResponse: number;
  awake: boolean;
};

type Options = {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  onFrame?: (frame: GlacialHeroFrame) => void;
};

const ENTRANCE_DURATION = 3;
const APPROVED_LOOK = "spectral" as const;

/**
 * Lightweight production Hero runtime. It reuses the approved S01 camera,
 * idle pose, material grade and awakening sampler without importing the
 * discontinued pinned cinematic timeline or its later-shot systems.
 */
export async function createGlacialHeroScene({ canvas, reducedMotion, onFrame }: Options): Promise<GlacialHeroController> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(new Color("#0B1013"), 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(31, 1, 0.05, 100);
  const lighting = createHeroLighting(scene, renderer, APPROVED_LOOK);
  const lightingProfile = getS01LightingProfile(APPROVED_LOOK);
  renderer.toneMappingExposure = lightingProfile.exposure;

  let character: Awaited<ReturnType<typeof loadGlacierCharacter>>;
  try {
    character = await loadGlacierCharacter();
  } catch (error) {
    lighting.dispose();
    renderer.dispose();
    throw error;
  }

  applyS01Look(character.materialSlots, APPROVED_LOOK);
  scene.add(character.root);
  const atmosphere = createS01Atmosphere(scene, "dense");
  const industrialStripes = createS01IndustrialStripes(scene, "bold");
  const materialAmbient = createS01MaterialAmbient(character.materialSlots);

  let disposed = false;
  let visible = false;
  let reduced = reducedMotion;
  let paused = false;
  let frame = 0;
  let lastTime = 0;
  let entranceTime = reducedMotion ? ENTRANCE_DURATION : 0;
  let ambientTime = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  const position = new Vector3();
  const target = new Vector3();

  const schedule = () => {
    if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const draw = (time: number) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const elapsed = lastTime ? Math.max(0, (time - lastTime) / 1000) : 0;
    const delta = Math.min(.05, elapsed);
    lastTime = time;

    if (!reduced && !paused) {
      // Entrance timing follows elapsed wall time so it remains a three-second
      // composition even on low-FPS devices; ambient motion stays delta-capped.
      entranceTime = Math.min(ENTRANCE_DURATION, entranceTime + elapsed);
      ambientTime += delta;
      pointerX += (targetX - pointerX) * Math.min(1, delta * 3.2);
      pointerY += (targetY - pointerY) * Math.min(1, delta * 3.2);
    }

    const progress = reduced ? 1 : Math.min(1, entranceTime / ENTRANCE_DURATION);
    const awakening = sampleS01Awakening(progress, "assertive");
    sampleS01AmbientAnimation(character, ambientTime, "dormant", reduced ? 0 : 1, awakening.headPitch);

    const preview = getS01PreviewCamera(camera.aspect, false);
    const hipsOffset = character.getHipsOffset();
    position.copy(preview.position).add(hipsOffset);
    target.copy(preview.target).add(hipsOffset);
    const mobile = camera.aspect < .78;
    if (!mobile && !reduced) {
      position.x += pointerX * .035;
      position.y -= pointerY * .022;
      target.x += pointerX * .025;
      target.y -= pointerY * .016;
    }
    camera.position.copy(position);
    camera.fov = preview.fov;
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    materialAmbient.setTime(ambientTime, reduced ? 0 : 1, awakening.visorBoost, awakening.reflectionBoost);
    atmosphere.setTime(ambientTime, reduced ? 0 : 1);
    lighting.setScene(
      lightingProfile.key * (1 + awakening.power * .018 + awakening.emphasis * .016),
      lightingProfile.fill * (1 + awakening.power * .012 + awakening.emphasis * .01),
      lightingProfile.rim * (1 + awakening.power * .045 + awakening.emphasis * .07 + awakening.settled * .02),
      lightingProfile.environment * (1 + awakening.power * .018 + awakening.emphasis * .025),
      lightingProfile.spectral,
    );

    renderer.render(scene, camera);
    onFrame?.({ progress, power: awakening.power, hudResponse: awakening.hudResponse, awake: progress >= 1 });

    if (!reduced && !paused) schedule();
  };

  const resize = () => {
    if (disposed) return;
    const ratio = glacierPixelRatio();
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    atmosphere.resize(width, height, ratio);
    industrialStripes.resize(width, height, ratio);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    schedule();
  };
  resize();

  return {
    setPointer(x, y) {
      targetX = Math.max(-1, Math.min(1, x));
      targetY = Math.max(-1, Math.min(1, y));
      schedule();
    },
    setReducedMotion(value) {
      reduced = value;
      if (value) {
        entranceTime = ENTRANCE_DURATION;
        ambientTime = 0;
        targetX = targetY = pointerX = pointerY = 0;
      }
      schedule();
    },
    setPaused(value) {
      paused = value;
      lastTime = 0;
      if (!value) schedule();
    },
    setVisible(value) {
      visible = value;
      if (!value) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else schedule();
    },
    resize,
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      materialAmbient.restore();
      atmosphere.dispose();
      industrialStripes.dispose();
      character.dispose();
      lighting.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
