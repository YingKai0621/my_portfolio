"use client";

import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type ExperimentKey = "matrix" | "geometry" | "kinetic";

type Experiment = {
  key: ExperimentKey;
  number: string;
  title: string;
  description: string;
  instruction: string;
};

type PlaygroundExperimentsProps = {
  pauseLabel: string;
  resumeLabel: string;
  experimentsLabel: string;
  interactionLabel: string;
  words: [string, string, string];
  experiments: [Experiment, Experiment, Experiment];
};

type Point = { x: number; y: number };
type TrailPoint = Point & { life: number };

const DEFAULT_POINTER = { x: 0.5, y: 0.5 };

function normalizePointer(event: ReactPointerEvent<HTMLElement>): Point {
  const bounds = event.currentTarget.getBoundingClientRect();

  return {
    x: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
    y: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
  };
}

export function PlaygroundExperiments({
  pauseLabel,
  resumeLabel,
  experimentsLabel,
  interactionLabel,
  words,
  experiments,
}: PlaygroundExperimentsProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const geometryRef = useRef<SVGGElement>(null);
  const geometryCoreRef = useRef<SVGGElement>(null);
  const kineticRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const matrixPointerRef = useRef<Point>({ ...DEFAULT_POINTER });
  const geometryPointerRef = useRef<Point>({ ...DEFAULT_POINTER });
  const kineticPointerRef = useRef<Point>({ ...DEFAULT_POINTER });
  const trailRef = useRef<TrailPoint[]>([]);
  const interactionPhaseRef = useRef(0);
  const canvasSizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const colorsRef = useRef({
    background: "#0b1013",
    foreground: "#e8f3f6",
    accent: "#1ba6cd",
    border: "#30434d",
  });
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const updatePointer = useCallback(
    (target: "matrix" | "geometry" | "kinetic", event: ReactPointerEvent<HTMLElement>) => {
      const point = normalizePointer(event);

      if (target === "matrix") {
        matrixPointerRef.current = point;
        trailRef.current.push({ ...point, life: 1 });
        trailRef.current = trailRef.current.slice(-32);
      } else if (target === "geometry") {
        geometryPointerRef.current = point;
      } else {
        kineticPointerRef.current = point;
      }
    },
    [],
  );

  const pulse = useCallback((target: ExperimentKey) => {
    interactionPhaseRef.current += 1;
    const phase = interactionPhaseRef.current;
    const point = {
      x: 0.28 + ((phase * 37) % 46) / 100,
      y: 0.3 + ((phase * 23) % 40) / 100,
    };

    if (target === "matrix") {
      matrixPointerRef.current = point;
      for (let index = 0; index < 12; index += 1) {
        const angle = (index / 12) * Math.PI * 2;
        trailRef.current.push({
          x: point.x + Math.cos(angle) * 0.08,
          y: point.y + Math.sin(angle) * 0.08,
          life: 1 - index * 0.025,
        });
      }
    } else if (target === "geometry") {
      geometryPointerRef.current = point;
    } else {
      kineticPointerRef.current = point;
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const styles = getComputedStyle(section);
    colorsRef.current = {
      background: styles.getPropertyValue("--black-basalt").trim() || "#0b1013",
      foreground: styles.getPropertyValue("--bone").trim() || "#e8f3f6",
      accent: styles.getPropertyValue("--glacier-blue").trim() || "#1ba6cd",
      border: styles.getPropertyValue("--border").trim() || "#30434d",
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotionPreference = () => setIsReducedMotion(motionQuery.matches);
    applyMotionPreference();
    motionQuery.addEventListener("change", applyMotionPreference);

    return () => motionQuery.removeEventListener("change", applyMotionPreference);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let animationFrame: number | null = null;
    let isIntersecting = false;
    let isContentVisible = true;
    let isDocumentVisible = document.visibilityState === "visible";

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvasSizeRef.current = { width, height, dpr };
    };

    const drawMatrix = (elapsed: number, animate: boolean) => {
      const { width, height, dpr } = canvasSizeRef.current;
      if (width <= 1 || height <= 1) return;

      const colors = colorsRef.current;
      const pointer = matrixPointerRef.current;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = colors.background;
      context.fillRect(0, 0, width, height);

      const gap = width < 560 ? 32 : 40;
      const offset = animate ? (elapsed * 0.006) % gap : 0;
      context.lineWidth = 1;

      for (let x = -gap + offset; x <= width + gap; x += gap) {
        context.beginPath();
        for (let y = 0; y <= height; y += 12) {
          const dx = x / width - pointer.x;
          const dy = y / height - pointer.y;
          const influence = Math.exp(-(dx * dx + dy * dy) * 14);
          const displacedX = x + (pointer.x - 0.5) * influence * 30;
          if (y === 0) context.moveTo(displacedX, y);
          else context.lineTo(displacedX, y);
        }
        context.strokeStyle = `${colors.border}66`;
        context.stroke();
      }

      for (let y = -gap + offset * 0.55; y <= height + gap; y += gap) {
        context.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const dx = x / width - pointer.x;
          const dy = y / height - pointer.y;
          const influence = Math.exp(-(dx * dx + dy * dy) * 14);
          const displacedY = y + (pointer.y - 0.5) * influence * 24;
          if (x === 0) context.moveTo(x, displacedY);
          else context.lineTo(x, displacedY);
        }
        context.strokeStyle = `${colors.border}52`;
        context.stroke();
      }

      context.fillStyle = colors.accent;
      trailRef.current.forEach((point, index) => {
        const radius = 2 + point.life * 6;
        context.globalAlpha = Math.max(0, point.life * 0.72);
        context.save();
        context.translate(point.x * width, point.y * height);
        context.rotate(Math.PI / 4 + index * 0.04);
        context.fillRect(-radius / 2, -radius / 2, radius, radius);
        context.restore();
        if (animate) point.life -= 0.018;
      });
      context.globalAlpha = 1;
      trailRef.current = trailRef.current.filter((point) => point.life > 0.02);

      const cursorX = pointer.x * width;
      const cursorY = pointer.y * height;
      context.strokeStyle = colors.foreground;
      context.globalAlpha = 0.72;
      context.strokeRect(cursorX - 7, cursorY - 7, 14, 14);
      context.globalAlpha = 1;
    };

    const updateDomExperiments = (elapsed: number, animate: boolean) => {
      const geometry = geometryRef.current;
      const geometryCore = geometryCoreRef.current;
      const geometryPointer = geometryPointerRef.current;
      const kineticPointer = kineticPointerRef.current;
      const seconds = elapsed / 1000;
      const phase = interactionPhaseRef.current;

      if (geometry && geometryCore) {
        const rotation = animate ? seconds * 4.5 + phase * 17 : phase * 17;
        const x = (geometryPointer.x - 0.5) * 22;
        const y = (geometryPointer.y - 0.5) * 18;
        geometry.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
        geometryCore.style.transform = `rotate(${-rotation * 1.7}deg) scale(${1 + Math.abs(x) * 0.003})`;
      }

      kineticRefs.current.forEach((word, index) => {
        if (!word) return;
        const direction = index % 2 === 0 ? 1 : -1;
        const wave = animate ? Math.sin(seconds * 0.85 + index * 1.2) : 0;
        const x = (kineticPointer.x - 0.5) * (18 + index * 9) * direction;
        const y = (kineticPointer.y - 0.5) * (12 + index * 6) + wave * 4;
        const skew = (kineticPointer.x - 0.5) * 5 * direction;
        word.style.transform = `translate3d(${x}px, ${y}px, 0) skewX(${skew}deg)`;
        word.style.letterSpacing = `${-0.07 + Math.abs(kineticPointer.x - 0.5) * 0.035}em`;
      });
    };

    const shouldAnimate = () =>
      !isPaused &&
      !isReducedMotion &&
      isIntersecting &&
      isContentVisible &&
      isDocumentVisible;

    const updateRuntimeState = () => {
      const state = isReducedMotion
        ? "reduced"
        : isPaused
          ? "paused"
          : shouldAnimate()
            ? "running"
            : "offscreen-paused";
      section.dataset.animationState = state;
      section.dataset.isVisible = String(isIntersecting && isContentVisible);
    };

    const stopAnimation = () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    };

    const frame = (time: number) => {
      animationFrame = null;
      if (!shouldAnimate()) return;
      drawMatrix(time, true);
      updateDomExperiments(time, true);
      animationFrame = requestAnimationFrame(frame);
    };

    const synchronize = () => {
      updateRuntimeState();
      if (shouldAnimate()) {
        if (animationFrame === null) animationFrame = requestAnimationFrame(frame);
      } else {
        stopAnimation();
        drawMatrix(0, false);
        updateDomExperiments(0, false);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        synchronize();
      },
      { rootMargin: "0px", threshold: 0.02 },
    );
    observer.observe(section);

    const onContentVisibilityChange = (event: Event) => {
      isContentVisible = !(event as Event & { skipped: boolean }).skipped;
      synchronize();
    };
    section.addEventListener("contentvisibilityautostatechange", onContentVisibilityChange);

    const onVisibilityChange = () => {
      isDocumentVisible = document.visibilityState === "visible";
      synchronize();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      if (!shouldAnimate()) drawMatrix(0, false);
    });
    resizeObserver.observe(canvas);
    resizeCanvas();
    drawMatrix(0, false);
    updateDomExperiments(0, false);
    synchronize();

    return () => {
      stopAnimation();
      observer.disconnect();
      resizeObserver.disconnect();
      section.removeEventListener("contentvisibilityautostatechange", onContentVisibilityChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isPaused, isReducedMotion]);

  const [matrix, geometry, kinetic] = experiments;

  return (
    <div className="playground-runtime" ref={sectionRef} data-animation-state="offscreen-paused">
      <div className="playground-toolbar">
        <p>{experiments.length.toString().padStart(2, "0")} / {experimentsLabel}</p>
        {!isReducedMotion ? (
          <button
            className="playground-pause"
            type="button"
            onClick={() => setIsPaused((value) => !value)}
          >
            <span aria-hidden="true">{isPaused ? "▶" : "Ⅱ"}</span>
            {isPaused ? resumeLabel : pauseLabel}
          </button>
        ) : null}
      </div>

      <div className="playground-grid">
        <article className="playground-experiment playground-experiment-matrix">
          <ExperimentHeading experiment={matrix} />
          <button
            className="playground-stage playground-matrix-stage"
            type="button"
            aria-labelledby="playground-matrix-title playground-matrix-action"
            aria-describedby="playground-matrix-description playground-matrix-instruction"
            onPointerMove={(event) => updatePointer("matrix", event)}
            onPointerDown={(event) => updatePointer("matrix", event)}
            onClick={() => pulse("matrix")}
          >
            <canvas ref={canvasRef} aria-hidden="true" />
            <span className="playground-stage-action" id="playground-matrix-action">
              {interactionLabel} <span aria-hidden="true">↗</span>
            </span>
          </button>
          <ExperimentCopy experiment={matrix} />
        </article>

        <article className="playground-experiment playground-experiment-geometry">
          <ExperimentHeading experiment={geometry} />
          <button
            className="playground-stage playground-geometry-stage"
            type="button"
            aria-labelledby="playground-geometry-title playground-geometry-action"
            aria-describedby="playground-geometry-description playground-geometry-instruction"
            onPointerMove={(event) => updatePointer("geometry", event)}
            onPointerDown={(event) => updatePointer("geometry", event)}
            onClick={() => pulse("geometry")}
          >
            <svg viewBox="0 0 420 520" role="img" aria-hidden="true">
              <g className="playground-geometry-orbit" ref={geometryRef}>
                <polygon points="210,34 375,130 375,322 210,418 45,322 45,130" />
                <polygon points="210,88 329,157 329,295 210,364 91,295 91,157" />
                <line x1="45" y1="130" x2="329" y2="295" />
                <line x1="375" y1="130" x2="91" y2="295" />
                <line x1="210" y1="34" x2="210" y2="418" />
              </g>
              <g className="playground-geometry-core" ref={geometryCoreRef}>
                <polygon points="210,136 288,181 288,271 210,316 132,271 132,181" />
                <circle cx="210" cy="226" r="31" />
                <path d="M210 136 132 271 288 271Z" />
              </g>
              <circle className="playground-geometry-node node-one" cx="45" cy="130" r="7" />
              <circle className="playground-geometry-node node-two" cx="375" cy="322" r="7" />
              <circle className="playground-geometry-node node-three" cx="210" cy="418" r="7" />
            </svg>
            <span className="playground-stage-action" id="playground-geometry-action">
              {interactionLabel} <span aria-hidden="true">↗</span>
            </span>
          </button>
          <ExperimentCopy experiment={geometry} />
        </article>

        <article className="playground-experiment playground-experiment-kinetic">
          <ExperimentHeading experiment={kinetic} />
          <button
            className="playground-stage playground-kinetic-stage"
            type="button"
            aria-labelledby="playground-kinetic-title playground-kinetic-action"
            aria-describedby="playground-kinetic-description playground-kinetic-instruction"
            onPointerMove={(event) => updatePointer("kinetic", event)}
            onPointerDown={(event) => updatePointer("kinetic", event)}
            onClick={() => pulse("kinetic")}
          >
            <span className="playground-kinetic-words" aria-hidden="true">
              {words.map((word, index) => (
                <span
                  className={`playground-kinetic-word playground-kinetic-word-${index + 1}`}
                  key={word}
                  ref={(node) => {
                    kineticRefs.current[index] = node;
                  }}
                >
                  {word}
                </span>
              ))}
            </span>
            <span className="playground-stage-action" id="playground-kinetic-action">
              {interactionLabel} <span aria-hidden="true">↗</span>
            </span>
          </button>
          <ExperimentCopy experiment={kinetic} />
        </article>
      </div>
    </div>
  );
}

function ExperimentHeading({ experiment }: { experiment: Experiment }) {
  return (
    <header className="playground-experiment-heading">
      <p>{experiment.number}</p>
      <h3 id={`playground-${experiment.key}-title`}>{experiment.title}</h3>
    </header>
  );
}

function ExperimentCopy({ experiment }: { experiment: Experiment }) {
  return (
    <div className="playground-experiment-copy">
      <p id={`playground-${experiment.key}-description`}>{experiment.description}</p>
      <p id={`playground-${experiment.key}-instruction`}>{experiment.instruction}</p>
    </div>
  );
}
