"use client";

import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

import type { GlacialHeroController } from "@/lib/glacier/hero-scene";

type Props = {
  pauseLabel: string;
  resumeLabel: string;
};

export function GlacialHeroStage({ pauseLabel, resumeLabel }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<GlacialHeroController | null>(null);
  const [paused, setPaused] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const shouldLoadLocalScene = process.env.NODE_ENV === "development";

    let disposed = false;
    let controller: GlacialHeroController | null = null;
    let visible = true;
    let lastFrame = { progress: "", power: "", hudResponse: "", awakening: "" };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");

    const load = async () => {
      try {
        const { createGlacialHeroScene } = await import("@/lib/glacier/hero-scene");
        if (disposed) return;
        const next = await createGlacialHeroScene({
          canvas,
          reducedMotion: motion.matches,
          onFrame: ({ progress, power, hudResponse, awake }) => {
            const section = host.closest<HTMLElement>(".simplified-hero");
            if (!section) return;
            const nextFrame = {
              progress: progress.toFixed(4),
              power: power.toFixed(4),
              hudResponse: hudResponse.toFixed(4),
              awakening: awake ? "awake" : "starting",
            };
            if (nextFrame.progress !== lastFrame.progress) {
              section.style.setProperty("--hero-awakening", nextFrame.progress);
            }
            if (nextFrame.power !== lastFrame.power) {
              section.style.setProperty("--hero-power", nextFrame.power);
            }
            if (nextFrame.hudResponse !== lastFrame.hudResponse) {
              section.style.setProperty("--hero-hud-response", nextFrame.hudResponse);
            }
            if (nextFrame.awakening !== lastFrame.awakening) {
              section.dataset.awakening = nextFrame.awakening;
            }
            lastFrame = nextFrame;
          },
        });
        if (disposed) { next.dispose(); return; }
        controller = next;
        controllerRef.current = next;
        controller.setVisible(visible && !document.hidden);
        canvas.classList.add("is-ready");
        const section = host.closest<HTMLElement>(".simplified-hero");
        if (section) section.dataset.sceneReady = "true";
        setSceneReady(true);
      } catch (error) {
        if (process.env.NODE_ENV === "development") console.warn("[Glacial Hero] 3D visual unavailable", error);
      }
    };

    // The identity is server-rendered; model decoding never blocks the first text paint.
    // The provisional GLB is authorized only for local visual review, not public builds.
    const timerId = shouldLoadLocalScene ? setTimeout(load, 80) : null;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      controller?.setVisible(visible && !document.hidden);
      const section = host.closest<HTMLElement>(".simplified-hero");
      if (section) section.dataset.rendering = visible && !document.hidden ? "active" : "paused";
    }, { threshold: 0.01 });
    observer.observe(host);

    const resize = new ResizeObserver(() => controller?.resize());
    resize.observe(host);

    const onPointer = (event: PointerEvent) => {
      if (!finePointer.matches || motion.matches) return;
      const rect = host.getBoundingClientRect();
      controller?.setPointer(
        ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        ((event.clientY - rect.top) / rect.height - 0.5) * 2,
      );
    };
    const onPointerLeave = () => controller?.setPointer(0, 0);
    const onVisibility = () => {
      controller?.setVisible(visible && !document.hidden);
      const section = host.closest<HTMLElement>(".simplified-hero");
      if (section) section.dataset.rendering = visible && !document.hidden ? "active" : "paused";
    };
    const onMotion = () => controller?.setReducedMotion(motion.matches);
    host.addEventListener("pointermove", onPointer, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);

    return () => {
      disposed = true;
      if (timerId !== null) clearTimeout(timerId);
      observer.disconnect();
      resize.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      controller?.dispose();
      controllerRef.current = null;
      const section = host.closest<HTMLElement>(".simplified-hero");
      if (section) delete section.dataset.sceneReady;
    };
  }, []);

  const togglePaused = () => {
    setPaused(current => {
      const next = !current;
      controllerRef.current?.setPaused(next);
      const section = hostRef.current?.closest<HTMLElement>(".simplified-hero");
      if (section) section.dataset.motion = next ? "paused" : "playing";
      return next;
    });
  };

  return (
    <div className="awakening-render" ref={hostRef}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        className="simplified-hero-motion"
        type="button"
        aria-label={paused ? resumeLabel : pauseLabel}
        title={paused ? resumeLabel : pauseLabel}
        onClick={togglePaused}
        hidden={!sceneReady}
      >
        {paused
          ? <IconPlayerPlay aria-hidden="true" size={17} stroke={1.8} />
          : <IconPlayerPause aria-hidden="true" size={17} stroke={1.8} />}
      </button>
    </div>
  );
}
