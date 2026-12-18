"use client";

import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconPlayerPause,
  IconPlayerPlay,
} from "@tabler/icons-react";
import {
  type CSSProperties,
  type RefCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  livingCosmosFallbackPath,
  selectLivingCosmosTier,
  type LivingCosmosTier,
} from "@/lib/living-cosmos-assets";
import {
  createLivingCosmosRenderer,
  type LivingCosmosController,
} from "@/lib/living-cosmos";

const ASSET_ROOT = "/assets/contact/beyond-the-horizon";
const STATIC_SCENE = `${ASSET_ROOT}/static-fallback.webp`;
const OCEAN_SKY = `${ASSET_ROOT}/ocean-sky.webp`;
const WATER_SOURCE = `${ASSET_ROOT}/water-source.webp`;
const POSE_IDS = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"] as const;
const INITIAL_REST_MS = 2_000;
const REPEAT_REST_MS = 12_000;

const WAVE_SEQUENCE = [
  { id: "06", duration: 120 }, { id: "01", duration: 110 }, { id: "07", duration: 100 },
  { id: "02", duration: 150 }, { id: "08", duration: 90 }, { id: "09", duration: 90 },
  { id: "03", duration: 120 }, { id: "09", duration: 90 }, { id: "08", duration: 90 },
  { id: "02", duration: 100 }, { id: "10", duration: 90 }, { id: "04", duration: 120 },
  { id: "10", duration: 90 }, { id: "02", duration: 100 }, { id: "08", duration: 90 },
  { id: "09", duration: 90 }, { id: "03", duration: 120 }, { id: "09", duration: 90 },
  { id: "08", duration: 90 }, { id: "02", duration: 100 }, { id: "10", duration: 90 },
  { id: "04", duration: 120 }, { id: "10", duration: 90 }, { id: "02", duration: 110 },
  { id: "05", duration: 110 }, { id: "11", duration: 100 }, { id: "06", duration: 120 },
  { id: "00", duration: 200 },
] as const;

const STAR_POINTS = [
  [72, 72, 1.55], [142, 202, 1.05], [204, 118, 1.35], [278, 47, 1.15],
  [336, 243, 1.7], [408, 92, 1.2], [488, 194, 1.05], [548, 54, 1.65],
  [622, 252, 1.25], [704, 113, 1.1], [782, 43, 1.45], [846, 214, 1.35],
  [928, 87, 1.15], [1005, 272, 1.55], [1084, 42, 1.1], [1158, 168, 1.4],
  [1236, 89, 1.75], [1304, 238, 1.05], [1372, 52, 1.3], [1458, 192, 1.6],
  [1538, 102, 1.15], [1602, 286, 1.4],
] as const;

const METEOR_PATHS = [
  { left: "10%", top: "13%", angle: "143deg", travel: "10rem", duration: 1_380, length: "8.5rem", brightness: ".9" },
  { left: "38%", top: "8%", angle: "151deg", travel: "7.5rem", duration: 1_080, length: "6.5rem", brightness: ".72" },
  { left: "7%", top: "29%", angle: "139deg", travel: "12rem", duration: 1_620, length: "10rem", brightness: ".82" },
  { left: "56%", top: "12%", angle: "146deg", travel: "8.5rem", duration: 1_240, length: "7.25rem", brightness: ".66" },
] as const;

const METEOR_INTERVALS = [13_500, 17_800, 11_200, 15_400] as const;

type MotionPreference = "unknown" | "reduce" | "no-preference";
type AssetState = "idle" | "ready" | "error";

export type BeyondHorizonCopy = {
  label: string;
  heading: string;
  headingLead: string;
  headingAccent: string;
  description: string;
  linksLabel: string;
  githubLabel: string;
  linkedinLabel: string;
  pauseMotion: string;
  resumeMotion: string;
  skyAttribution: string;
  skyCredit: string;
};

type BeyondHorizonContactProps = {
  copy: BeyondHorizonCopy;
  deferAmbientUntilStarlightSettled?: boolean;
  livingCosmosPreview?: boolean;
  livingCosmosInitialTime?: number;
  livingCosmosFreeze?: boolean;
};

type SceneProps = {
  mobile?: boolean;
  source?: string;
  setAstronautRef?: RefCallback<SVGImageElement>;
  setReflectionRef?: (slot: number, element: SVGImageElement | null) => void;
};

function posePath(id: string) {
  return `${ASSET_ROOT}/frames/pose-${id}.webp`;
}

function reflectionPath(id: string) {
  return `${ASSET_ROOT}/reflections/reflection-${id}.webp`;
}

function preloadImage(src: string) {
  return new Promise<void>((resolve, reject) => {
    const image = new window.Image();
    image.decoding = "async";
    image.onload = () => {
      image.decode().catch(() => undefined).finally(resolve);
    };
    image.onerror = () => reject(new Error(`Unable to load ${src}`));
    image.src = src;
  });
}

function StaticScene({ mobile = false, source = STATIC_SCENE }: SceneProps) {
  return (
    <svg
      aria-hidden="true"
      className={mobile ? "beyond-horizon-scene beyond-horizon-scene--static beyond-horizon-scene--mobile" : "beyond-horizon-scene beyond-horizon-scene--static beyond-horizon-scene--desktop"}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      viewBox={mobile ? "180 115 650 826" : "0 0 1670 941"}
    >
      <image height="941" href={source} width="1670" x="0" y="0" />
    </svg>
  );
}

function DynamicScene({ mobile = false, setAstronautRef, setReflectionRef }: SceneProps) {
  const suffix = mobile ? "mobile" : "desktop";
  const waterClip = `horizon-water-${suffix}`;
  const farFade = `horizon-water-far-fade-${suffix}`;
  const middleFade = `horizon-water-middle-fade-${suffix}`;
  const nearFade = `horizon-water-near-fade-${suffix}`;
  const farMask = `horizon-water-far-mask-${suffix}`;
  const middleMask = `horizon-water-middle-mask-${suffix}`;
  const nearMask = `horizon-water-near-mask-${suffix}`;
  const reflectionContactFade = `horizon-reflection-contact-fade-${suffix}`;
  const reflectionMiddleFade = `horizon-reflection-middle-fade-${suffix}`;
  const reflectionDeepFade = `horizon-reflection-deep-fade-${suffix}`;
  const reflectionContactMask = `horizon-reflection-contact-mask-${suffix}`;
  const reflectionMiddleMask = `horizon-reflection-middle-mask-${suffix}`;
  const reflectionDeepMask = `horizon-reflection-deep-mask-${suffix}`;
  const galaxyWideGlow = `horizon-galaxy-wide-glow-${suffix}`;
  const galaxyCoreGlow = `horizon-galaxy-core-glow-${suffix}`;
  const galaxyWideMask = `horizon-galaxy-wide-mask-${suffix}`;
  const galaxyCoreMask = `horizon-galaxy-core-mask-${suffix}`;
  const cloudLeftGlow = `horizon-cloud-left-glow-${suffix}`;
  const cloudRightGlow = `horizon-cloud-right-glow-${suffix}`;
  const cloudLeftMask = `horizon-cloud-left-mask-${suffix}`;
  const cloudRightMask = `horizon-cloud-right-mask-${suffix}`;
  const warmGlow = `horizon-warm-glow-${suffix}`;
  const warmMask = `horizon-warm-mask-${suffix}`;
  const wakeGlow = `horizon-wake-glow-${suffix}`;
  const wakeMask = `horizon-wake-mask-${suffix}`;

  return (
    <svg
      aria-hidden="true"
      className={mobile ? "beyond-horizon-scene beyond-horizon-scene--dynamic beyond-horizon-scene--mobile" : "beyond-horizon-scene beyond-horizon-scene--dynamic beyond-horizon-scene--desktop"}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      viewBox={mobile ? "180 115 650 826" : "0 0 1670 941"}
    >
      <defs>
        <clipPath id={waterClip}><rect height="283" width="1670" x="0" y="658" /></clipPath>

        <linearGradient id={farFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset=".58" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <linearGradient id={middleFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="black" />
          <stop offset=".2" stopColor="white" />
          <stop offset=".72" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <linearGradient id={nearFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="black" />
          <stop offset=".25" stopColor="white" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id={farMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${farFade})`} height="124" width="1670" x="0" y="658" /></mask>
        <mask id={middleMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${middleFade})`} height="180" width="1670" x="0" y="700" /></mask>
        <mask id={nearMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${nearFade})`} height="169" width="1670" x="0" y="772" /></mask>

        <linearGradient id={reflectionContactFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset=".34" stopColor="white" />
          <stop offset=".62" stopColor="#555" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <linearGradient id={reflectionMiddleFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="black" />
          <stop offset=".23" stopColor="white" />
          <stop offset=".72" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <linearGradient id={reflectionDeepFade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="black" />
          <stop offset=".28" stopColor="white" />
          <stop offset="1" stopColor="#222" />
        </linearGradient>
        <mask id={reflectionContactMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${reflectionContactFade})`} height="132" width="432" x="256" y="709" /></mask>
        <mask id={reflectionMiddleMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${reflectionMiddleFade})`} height="148" width="432" x="256" y="756" /></mask>
        <mask id={reflectionDeepMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${reflectionDeepFade})`} height="121" width="432" x="256" y="820" /></mask>

        <radialGradient cx="420" cy="135" gradientUnits="userSpaceOnUse" id={galaxyWideGlow} r="430">
          <stop offset="0" stopColor="white" />
          <stop offset=".55" stopColor="#999" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <radialGradient cx="630" cy="70" gradientUnits="userSpaceOnUse" id={galaxyCoreGlow} r="260">
          <stop offset="0" stopColor="white" />
          <stop offset=".48" stopColor="#777" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id={galaxyWideMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${galaxyWideGlow})`} height="650" width="960" x="0" y="0" /></mask>
        <mask id={galaxyCoreMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${galaxyCoreGlow})`} height="460" width="800" x="180" y="0" /></mask>

        <radialGradient cx="265" cy="565" gradientUnits="userSpaceOnUse" id={cloudLeftGlow} r="390">
          <stop offset="0" stopColor="white" />
          <stop offset=".7" stopColor="#666" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <radialGradient cx="1470" cy="555" gradientUnits="userSpaceOnUse" id={cloudRightGlow} r="360">
          <stop offset="0" stopColor="white" />
          <stop offset=".7" stopColor="#666" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id={cloudLeftMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${cloudLeftGlow})`} height="320" width="780" x="0" y="410" /></mask>
        <mask id={cloudRightMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${cloudRightGlow})`} height="320" width="680" x="990" y="410" /></mask>

        <radialGradient cx="1260" cy="760" gradientTransform="translate(1260 760) scale(1 1.13) translate(-1260 -760)" gradientUnits="userSpaceOnUse" id={warmGlow} r="230">
          <stop offset="0" stopColor="white" />
          <stop offset=".52" stopColor="#777" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id={warmMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${warmGlow})`} height="283" width="620" x="950" y="658" /></mask>

        <radialGradient cx="470" cy="725" gradientTransform="translate(470 725) scale(1 .24) translate(-470 -725)" gradientUnits="userSpaceOnUse" id={wakeGlow} r="310">
          <stop offset="0" stopColor="white" />
          <stop offset=".58" stopColor="#777" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id={wakeMask} maskUnits="userSpaceOnUse"><rect fill={`url(#${wakeGlow})`} height="148" width="720" x="110" y="658" /></mask>
      </defs>

      <image height="941" href={OCEAN_SKY} width="1670" x="0" y="0" />

      <g className="beyond-horizon-sky-ambience">
        <image className="beyond-horizon-galaxy beyond-horizon-galaxy--wide" height="941" href={OCEAN_SKY} mask={`url(#${galaxyWideMask})`} width="1670" x="0" y="0" />
        <image className="beyond-horizon-galaxy beyond-horizon-galaxy--core" height="941" href={OCEAN_SKY} mask={`url(#${galaxyCoreMask})`} width="1670" x="0" y="0" />
        <image className="beyond-horizon-cloud beyond-horizon-cloud--left" height="941" href={OCEAN_SKY} mask={`url(#${cloudLeftMask})`} width="1670" x="0" y="0" />
        <image className="beyond-horizon-cloud beyond-horizon-cloud--right" height="941" href={OCEAN_SKY} mask={`url(#${cloudRightMask})`} width="1670" x="0" y="0" />
      </g>

      <g className="beyond-horizon-water" clipPath={`url(#${waterClip})`}>
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--far" height="283" href={WATER_SOURCE} mask={`url(#${farMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--middle" height="283" href={WATER_SOURCE} mask={`url(#${middleMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--near" height="283" href={WATER_SOURCE} mask={`url(#${nearMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
        <image className="beyond-horizon-sun-glint" height="283" href={WATER_SOURCE} mask={`url(#${warmMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
      </g>

      <g className="beyond-horizon-stars">
        {STAR_POINTS.map(([cx, cy, radius], index) => (
          <circle
            className={`beyond-horizon-star beyond-horizon-star--${index % 4}`}
            cx={cx}
            cy={cy}
            key={`${cx}-${cy}`}
            r={radius}
            style={{
              "--star-delay": `-${(index * 0.79) % 6.4}s`,
              "--star-duration": `${3.4 + (index % 7) * 0.72}s`,
              "--star-peak": `${0.54 + (index % 5) * 0.09}`,
            } as CSSProperties}
          />
        ))}
      </g>

      <g clipPath={`url(#${waterClip})`}>
        <image className="beyond-horizon-reflection beyond-horizon-reflection--contact" height="222" href={reflectionPath("00")} mask={`url(#${reflectionContactMask})`} preserveAspectRatio="none" ref={(element) => setReflectionRef?.(0, element)} width="360" x="292" y="709" />
        <image className="beyond-horizon-reflection beyond-horizon-reflection--middle" height="222" href={reflectionPath("00")} mask={`url(#${reflectionMiddleMask})`} preserveAspectRatio="none" ref={(element) => setReflectionRef?.(1, element)} width="360" x="292" y="709" />
        <image className="beyond-horizon-reflection beyond-horizon-reflection--deep" height="222" href={reflectionPath("00")} mask={`url(#${reflectionDeepMask})`} preserveAspectRatio="none" ref={(element) => setReflectionRef?.(2, element)} width="360" x="292" y="709" />
        <image className="beyond-horizon-contact-wake beyond-horizon-contact-wake--one" height="283" href={WATER_SOURCE} mask={`url(#${wakeMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
        <image className="beyond-horizon-contact-wake beyond-horizon-contact-wake--two" height="283" href={WATER_SOURCE} mask={`url(#${wakeMask})`} preserveAspectRatio="none" width="1718" x="-24" y="658" />
      </g>

      <image className="beyond-horizon-astronaut" height="310" href={posePath("00")} ref={setAstronautRef} width="360" x="292" y="399" />
    </svg>
  );
}

export function BeyondHorizonContact({
  copy,
  deferAmbientUntilStarlightSettled = false,
  livingCosmosPreview = false,
  livingCosmosInitialTime = 0,
  livingCosmosFreeze = false,
}: BeyondHorizonContactProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cosmosCanvasRef = useRef<HTMLCanvasElement>(null);
  const cosmosControllerRef = useRef<LivingCosmosController | null>(null);
  const astronautRefs = useRef<Array<SVGImageElement | null>>([]);
  const reflectionRefs = useRef<Array<SVGImageElement | null>>([]);
  const meteorRef = useRef<HTMLSpanElement>(null);
  const loadStartedRef = useRef(false);
  const [motionPreference, setMotionPreference] = useState<MotionPreference>("unknown");
  const [assetState, setAssetState] = useState<AssetState>("idle");
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [userPaused, setUserPaused] = useState(livingCosmosFreeze);
  const [starlightSettled, setStarlightSettled] = useState(!deferAmbientUntilStarlightSettled);
  const [cosmosTier, setCosmosTier] = useState<LivingCosmosTier>("4096");
  const [rendererEligible, setRendererEligible] = useState(false);
  const [rendererGeneration, setRendererGeneration] = useState(0);
  const [renderingSkipped, setRenderingSkipped] = useState(false);

  const dynamicReady = assetState === "ready" && motionPreference === "no-preference";
  const ambientRunning = dynamicReady && isInView && pageVisible && !renderingSkipped && !userPaused && starlightSettled;
  const staticSceneSource = livingCosmosPreview ? livingCosmosFallbackPath(cosmosTier) : STATIC_SCENE;

  useEffect(() => {
    if (!livingCosmosPreview) return;
    const desktopRenderer = window.matchMedia("(min-width: 768px)");
    const update = () => {
      setCosmosTier(selectLivingCosmosTier());
      setRendererEligible(desktopRenderer.matches);
    };
    update();
    desktopRenderer.addEventListener("change", update);
    return () => desktopRenderer.removeEventListener("change", update);
  }, [livingCosmosPreview]);

  useEffect(() => {
    const canvas = cosmosCanvasRef.current;
    if (!livingCosmosPreview || !canvas) return;
    const recover = () => setRendererGeneration((generation) => generation + 1);
    canvas.addEventListener("webglcontextrestored", recover);
    return () => canvas.removeEventListener("webglcontextrestored", recover);
  }, [livingCosmosPreview]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!livingCosmosPreview || !section) return;
    const update = (event: Event) => {
      setRenderingSkipped(Boolean((event as Event & { skipped?: boolean }).skipped));
    };
    section.addEventListener("contentvisibilityautostatechange", update);
    return () => section.removeEventListener("contentvisibilityautostatechange", update);
  }, [livingCosmosPreview]);

  useEffect(() => {
    if (!deferAmbientUntilStarlightSettled) return;
    const directEntryFrame = window.location.hash === "#contact"
      ? window.requestAnimationFrame(() => setStarlightSettled(true))
      : 0;
    const update = (event: Event) => {
      setStarlightSettled(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener("starlight:settled", update);
    return () => {
      if (directEntryFrame) window.cancelAnimationFrame(directEntryFrame);
      window.removeEventListener("starlight:settled", update);
    };
  }, [deferAmbientUntilStarlightSettled]);

  useEffect(() => {
    if (livingCosmosPreview || !deferAmbientUntilStarlightSettled || starlightSettled || !dynamicReady) return;
    astronautRefs.current.forEach((element) => element?.setAttribute("href", posePath("00")));
    reflectionRefs.current.forEach((element) => element?.setAttribute("href", reflectionPath("00")));
  }, [deferAmbientUntilStarlightSettled, dynamicReady, livingCosmosPreview, starlightSettled]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionPreference(query.matches ? "reduce" : "no-preference");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const initialRect = section.getBoundingClientRect();
    const initialVisibleHeight = Math.max(0, Math.min(initialRect.bottom, window.innerHeight) - Math.max(initialRect.top, 0));
    const initialVisibleRatio = initialRect.height > 0 ? initialVisibleHeight / initialRect.height : 0;
    const initiallyNearViewport = initialRect.bottom >= -600 && initialRect.top <= window.innerHeight + 600;

    if (initiallyNearViewport) setShouldLoad(true);
    if (initialVisibleRatio >= 0.08) {
      setIsInView(true);
      setHasEntered(true);
    }

    const loadObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShouldLoad(true);
      loadObserver.disconnect();
    }, { rootMargin: "600px 0px" });

    const measureVisibility = () => {
      const rect = section.getBoundingClientRect();
      const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      const visible = rect.height > 0 && visibleHeight / rect.height >= 0.08;
      setIsInView(visible);
      if (visible) setHasEntered(true);
    };
    const visibilityObserver = new IntersectionObserver(() => {
      measureVisibility();
    }, { threshold: [0, 0.08, 0.25] });
    const updatePageVisibility = () => setPageVisible(document.visibilityState === "visible");
    updatePageVisibility();
    loadObserver.observe(section);
    visibilityObserver.observe(section);
    document.addEventListener("visibilitychange", updatePageVisibility);
    const directEntryFrame = window.location.hash === "#contact"
      ? window.requestAnimationFrame(() => {
          setShouldLoad(true);
          measureVisibility();
        })
      : 0;

    return () => {
      if (directEntryFrame) window.cancelAnimationFrame(directEntryFrame);
      loadObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  useEffect(() => {
    if (livingCosmosPreview) return;
    if (
      !shouldLoad
      || motionPreference !== "no-preference"
      || loadStartedRef.current
      || (deferAmbientUntilStarlightSettled && !starlightSettled)
    ) return;

    let cancelled = false;
    const sources = [OCEAN_SKY, WATER_SOURCE, ...POSE_IDS.map(posePath), ...POSE_IDS.map(reflectionPath)];

    loadStartedRef.current = true;
    Promise.all(sources.map(preloadImage))
      .then(() => {
        if (!cancelled) setAssetState("ready");
      })
      .catch(() => {
        if (!cancelled) setAssetState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [deferAmbientUntilStarlightSettled, livingCosmosPreview, motionPreference, shouldLoad, starlightSettled]);

  useEffect(() => {
    const canvas = cosmosCanvasRef.current;
    if (
      !livingCosmosPreview
      || !rendererEligible
      || !shouldLoad
      || motionPreference !== "no-preference"
      || !canvas
      || (deferAmbientUntilStarlightSettled && !starlightSettled)
    ) return;

    let cancelled = false;
    let resolvedTier = cosmosTier;
    setAssetState("idle");

    createLivingCosmosRenderer({
      canvas,
      tier: cosmosTier,
      initialTime: livingCosmosInitialTime,
      onReady: (tier) => { resolvedTier = tier; },
      onError: () => {
        if (!cancelled) setAssetState("error");
      },
    })
      .then((controller) => {
        if (cancelled) {
          controller.dispose();
          return;
        }
        cosmosControllerRef.current = controller;
        setCosmosTier(resolvedTier);
        setAssetState("ready");
      })
      .catch(() => {
        if (!cancelled) setAssetState("error");
      });

    return () => {
      cancelled = true;
      cosmosControllerRef.current?.dispose();
      cosmosControllerRef.current = null;
    };
  }, [
    cosmosTier,
    deferAmbientUntilStarlightSettled,
    livingCosmosInitialTime,
    livingCosmosPreview,
    motionPreference,
    rendererEligible,
    rendererGeneration,
    shouldLoad,
    starlightSettled,
  ]);

  useEffect(() => {
    if (!livingCosmosPreview) return;
    cosmosControllerRef.current?.setPaused(!ambientRunning);
  }, [ambientRunning, livingCosmosPreview]);

  useEffect(() => {
    if (livingCosmosPreview || !ambientRunning) return;

    let timer = 0;
    let sequenceIndex = 0;
    let cancelled = false;

    const applyPose = (id: string) => {
      const pose = posePath(id);
      const reflection = reflectionPath(id);
      astronautRefs.current.forEach((element) => element?.setAttribute("href", pose));
      reflectionRefs.current.forEach((element) => element?.setAttribute("href", reflection));
    };

    const step = () => {
      if (cancelled) return;
      const pose = WAVE_SEQUENCE[sequenceIndex];
      applyPose(pose.id);
      sequenceIndex += 1;

      timer = window.setTimeout(() => {
        if (sequenceIndex >= WAVE_SEQUENCE.length) {
          applyPose("00");
          timer = window.setTimeout(() => {
            sequenceIndex = 0;
            step();
          }, REPEAT_REST_MS);
        } else {
          step();
        }
      }, pose.duration);
    };

    applyPose("00");
    timer = window.setTimeout(step, INITIAL_REST_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ambientRunning, livingCosmosPreview]);

  useEffect(() => {
    const meteor = meteorRef.current;
    if (livingCosmosPreview || !ambientRunning || !meteor) return;

    let launchTimer = 0;
    let finishTimer = 0;
    let index = 0;
    let cancelled = false;

    const schedule = (delay: number) => {
      launchTimer = window.setTimeout(() => {
        if (cancelled) return;
        const path = METEOR_PATHS[index % METEOR_PATHS.length];
        meteor.style.setProperty("--meteor-left", path.left);
        meteor.style.setProperty("--meteor-top", path.top);
        meteor.style.setProperty("--meteor-angle", path.angle);
        meteor.style.setProperty("--meteor-travel", path.travel);
        meteor.style.setProperty("--meteor-duration", `${path.duration}ms`);
        meteor.style.setProperty("--meteor-length", path.length);
        meteor.style.setProperty("--meteor-brightness", path.brightness);
        meteor.dataset.active = "true";

        finishTimer = window.setTimeout(() => {
          meteor.dataset.active = "false";
          const interval = METEOR_INTERVALS[index % METEOR_INTERVALS.length];
          index += 1;
          schedule(interval);
        }, path.duration + 180);
      }, delay);
    };

    schedule(6_000);

    return () => {
      cancelled = true;
      window.clearTimeout(launchTimer);
      window.clearTimeout(finishTimer);
      meteor.dataset.active = "false";
    };
  }, [ambientRunning, livingCosmosPreview]);

  return (
    <section
      className="beyond-horizon"
      data-ambient={ambientRunning ? "running" : "paused"}
      data-asset-state={assetState}
      data-entered={hasEntered ? "true" : "false"}
      data-in-view={isInView ? "true" : "false"}
      data-motion={motionPreference}
      data-page-visible={pageVisible ? "true" : "false"}
      data-user-paused={userPaused ? "true" : "false"}
      data-living-cosmos={livingCosmosPreview ? "preview" : "off"}
      data-cosmos-tier={livingCosmosPreview ? cosmosTier : undefined}
      data-rendering-skipped={renderingSkipped ? "true" : "false"}
      data-starlight-settled={starlightSettled ? "true" : "false"}
      id="contact"
      aria-labelledby="contact-title"
      ref={sectionRef}
    >
      <div className="beyond-horizon-stage">
        <div className="beyond-horizon-art" aria-hidden="true" data-ready={dynamicReady ? "true" : "false"}>
          <StaticScene source={staticSceneSource} />
          <StaticScene mobile source={staticSceneSource} />
          {livingCosmosPreview ? (
            <canvas className="living-cosmos-canvas" data-ready={dynamicReady ? "true" : "false"} ref={cosmosCanvasRef} />
          ) : dynamicReady ? (
            <>
              <DynamicScene
                setAstronautRef={(element) => { astronautRefs.current[0] = element; }}
                setReflectionRef={(slot, element) => { reflectionRefs.current[slot] = element; }}
              />
              <DynamicScene
                mobile
                setAstronautRef={(element) => { astronautRefs.current[1] = element; }}
                setReflectionRef={(slot, element) => { reflectionRefs.current[slot + 3] = element; }}
              />
              <span className="beyond-horizon-meteor" data-active="false" ref={meteorRef} />
            </>
          ) : null}
        </div>

        <div className="beyond-horizon-copy">
          <p className="beyond-horizon-label">{copy.label}</p>
          <h2 id="contact-title" aria-label={copy.heading}>
            <span>{copy.headingLead}</span>{" "}
            <em>{copy.headingAccent}</em>
          </h2>
          <p className="beyond-horizon-description">{copy.description}</p>
          <nav className="beyond-horizon-links" aria-label={copy.linksLabel}>
            <a aria-label={copy.githubLabel} href="https://github.com/YingKai0621" rel="noopener noreferrer" target="_blank" title="GitHub">
              <IconBrandGithub aria-hidden="true" size={34} stroke={1.5} />
              <span className="sr-only">GitHub</span>
            </a>
            <a aria-label={copy.linkedinLabel} href="https://linkedin.com/in/duy-luong-909281356/" rel="noopener noreferrer" target="_blank" title="LinkedIn">
              <IconBrandLinkedin aria-hidden="true" size={34} stroke={1.5} />
              <span className="sr-only">LinkedIn</span>
            </a>
          </nav>

          {dynamicReady ? (
            <button
              className="beyond-horizon-motion-control"
              aria-label={userPaused ? copy.resumeMotion : copy.pauseMotion}
              title={userPaused ? copy.resumeMotion : copy.pauseMotion}
              onClick={() => setUserPaused((current) => !current)}
              type="button"
            >
              {userPaused ? <IconPlayerPlay aria-hidden="true" size={15} /> : <IconPlayerPause aria-hidden="true" size={15} />}
            </button>
          ) : null}
        </div>

        {livingCosmosPreview ? (
          <p className="living-cosmos-attribution">
            {copy.skyAttribution}{" "}
            <a href="https://www.eso.org/public/images/eso0932a/" rel="noopener noreferrer" target="_blank">{copy.skyCredit}</a>{" · "}
            <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
