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
  [78, 75, 1.4], [171, 157, 1.1], [249, 81, 1.7], [353, 180, 1.2],
  [476, 48, 1.3], [573, 127, 1.05], [722, 72, 1.45], [837, 164, 1.1],
  [1007, 61, 1.25], [1135, 141, 1.55], [1278, 73, 1.1], [1415, 176, 1.35],
  [1543, 103, 1.05], [115, 290, 1.25], [636, 278, 1.15], [1481, 305, 1.5],
] as const;

const METEOR_PATHS = [
  { left: "13%", top: "15%", angle: "145deg" },
  { left: "37%", top: "7%", angle: "151deg" },
  { left: "8%", top: "31%", angle: "142deg" },
] as const;

const METEOR_INTERVALS = [11_500, 14_200, 12_800] as const;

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
};

type BeyondHorizonContactProps = {
  copy: BeyondHorizonCopy;
};

type SceneProps = {
  mobile?: boolean;
  setAstronautRef?: RefCallback<SVGImageElement>;
  setReflectionRef?: RefCallback<SVGImageElement>;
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

function StaticScene({ mobile = false }: SceneProps) {
  return (
    <svg
      aria-hidden="true"
      className={mobile ? "beyond-horizon-scene beyond-horizon-scene--static beyond-horizon-scene--mobile" : "beyond-horizon-scene beyond-horizon-scene--static beyond-horizon-scene--desktop"}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      viewBox={mobile ? "180 115 650 826" : "0 0 1670 941"}
    >
      <image height="941" href={STATIC_SCENE} width="1670" x="0" y="0" />
    </svg>
  );
}

function DynamicScene({ mobile = false, setAstronautRef, setReflectionRef }: SceneProps) {
  const suffix = mobile ? "mobile" : "desktop";
  const waterClip = `horizon-water-${suffix}`;
  const farClip = `horizon-water-far-${suffix}`;
  const middleClip = `horizon-water-middle-${suffix}`;
  const nearClip = `horizon-water-near-${suffix}`;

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
        <clipPath id={farClip}><rect height="76" width="1670" x="0" y="658" /></clipPath>
        <clipPath id={middleClip}><rect height="108" width="1670" x="0" y="726" /></clipPath>
        <clipPath id={nearClip}><rect height="115" width="1670" x="0" y="826" /></clipPath>
      </defs>

      <image height="941" href={OCEAN_SKY} width="1670" x="0" y="0" />

      <g className="beyond-horizon-water" clipPath={`url(#${waterClip})`}>
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--far" clipPath={`url(#${farClip})`} height="283" href={WATER_SOURCE} preserveAspectRatio="none" width="1690" x="-10" y="658" />
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--middle" clipPath={`url(#${middleClip})`} height="283" href={WATER_SOURCE} preserveAspectRatio="none" width="1690" x="-10" y="658" />
        <image className="beyond-horizon-water-strip beyond-horizon-water-strip--near" clipPath={`url(#${nearClip})`} height="283" href={WATER_SOURCE} preserveAspectRatio="none" width="1690" x="-10" y="658" />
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
              "--star-delay": `${(index * 0.73) % 4.2}s`,
              "--star-duration": `${3.2 + (index % 5) * 0.64}s`,
            } as CSSProperties}
          />
        ))}
      </g>

      <g clipPath={`url(#${waterClip})`}>
        <image className="beyond-horizon-reflection" height="222" href={reflectionPath("00")} preserveAspectRatio="none" ref={setReflectionRef} width="360" x="292" y="709" />
        <g className="beyond-horizon-ripples">
          <path d="M 242 720 C 342 699 598 699 720 720" />
          <path d="M 190 734 C 330 704 650 704 795 734" />
        </g>
      </g>

      <image className="beyond-horizon-astronaut" height="310" href={posePath("00")} ref={setAstronautRef} width="360" x="292" y="399" />
    </svg>
  );
}

export function BeyondHorizonContact({ copy }: BeyondHorizonContactProps) {
  const sectionRef = useRef<HTMLElement>(null);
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
  const [userPaused, setUserPaused] = useState(false);

  const dynamicReady = assetState === "ready" && motionPreference === "no-preference";
  const ambientRunning = dynamicReady && isInView && pageVisible && !userPaused;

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

    const loadObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShouldLoad(true);
      loadObserver.disconnect();
    }, { rootMargin: "600px 0px" });

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting && entry.intersectionRatio >= 0.08;
      setIsInView(visible);
      if (visible) setHasEntered(true);
    }, { threshold: [0, 0.08, 0.25] });

    const updatePageVisibility = () => setPageVisible(document.visibilityState === "visible");
    updatePageVisibility();
    loadObserver.observe(section);
    visibilityObserver.observe(section);
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () => {
      loadObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  useEffect(() => {
    if (!shouldLoad || motionPreference !== "no-preference" || loadStartedRef.current) return;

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
  }, [motionPreference, shouldLoad]);

  useEffect(() => {
    if (!ambientRunning) return;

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
  }, [ambientRunning]);

  useEffect(() => {
    const meteor = meteorRef.current;
    if (!ambientRunning || !meteor) return;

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
        meteor.dataset.active = "true";

        finishTimer = window.setTimeout(() => {
          meteor.dataset.active = "false";
          const interval = METEOR_INTERVALS[index % METEOR_INTERVALS.length];
          index += 1;
          schedule(interval);
        }, 1_450);
      }, delay);
    };

    schedule(6_000);

    return () => {
      cancelled = true;
      window.clearTimeout(launchTimer);
      window.clearTimeout(finishTimer);
      meteor.dataset.active = "false";
    };
  }, [ambientRunning]);

  return (
    <section
      className="beyond-horizon"
      data-ambient={ambientRunning ? "running" : "paused"}
      data-asset-state={assetState}
      data-entered={hasEntered ? "true" : "false"}
      data-motion={motionPreference}
      id="contact"
      aria-labelledby="contact-title"
      ref={sectionRef}
    >
      <div className="beyond-horizon-stage">
        <div className="beyond-horizon-art" aria-hidden="true" data-ready={dynamicReady ? "true" : "false"}>
          <StaticScene />
          <StaticScene mobile />
          {dynamicReady ? (
            <>
              <DynamicScene
                setAstronautRef={(element) => { astronautRefs.current[0] = element; }}
                setReflectionRef={(element) => { reflectionRefs.current[0] = element; }}
              />
              <DynamicScene
                mobile
                setAstronautRef={(element) => { astronautRefs.current[1] = element; }}
                setReflectionRef={(element) => { reflectionRefs.current[1] = element; }}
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
            <button className="beyond-horizon-motion-control" onClick={() => setUserPaused((current) => !current)} type="button">
              {userPaused ? <IconPlayerPlay aria-hidden="true" size={15} /> : <IconPlayerPause aria-hidden="true" size={15} />}
              <span>{userPaused ? copy.resumeMotion : copy.pauseMotion}</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
