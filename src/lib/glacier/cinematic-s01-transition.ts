import { clamp01, ramp } from "./cinematic-shot-plan";

export const S01_TRANSITION_TRAVEL_DESKTOP = 2.3;
export const S01_TRANSITION_TRAVEL_MOBILE = 1.4;

export type S01TransitionBeat = "opening" | "withdrawal" | "initialization" | "hold";

type Layer = HTMLElement | SVGElement;

function setLayer(layer: Layer | null, opacity: number, y = 0, x = 0) {
  if (!layer) return;
  const visible = opacity > .002;
  layer.style.opacity = clamp01(opacity).toFixed(4);
  layer.style.visibility = visible ? "visible" : "hidden";
  layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
}

export function getS01TransitionBeat(progress: number): S01TransitionBeat {
  const p = clamp01(progress);
  if (p < .2) return "opening";
  if (p < .45) return "withdrawal";
  if (p < .8) return "initialization";
  return "hold";
}

/**
 * Deterministic DOM choreography for the isolated S01 scroll preview. The
 * approved HUD stays mounted; only compositor-friendly presentation values
 * change as a pure function of local transition progress.
 */
export function createS01TransitionController(stage: HTMLElement) {
  const identity = stage.querySelector<HTMLElement>(".s01-preview-identity");
  const scrollCue = stage.querySelector<HTMLElement>(".cinematic-scroll-cue");
  const init = stage.querySelector<HTMLElement>(".s01-hud-init");
  const signal = stage.querySelector<HTMLElement>(".s01-hud-signal");
  const expandedRows = Array.from(stage.querySelectorAll<HTMLElement>(".s01-hud-expanded"));
  const system = stage.querySelector<HTMLElement>(".s01-hud-system");
  const unit = stage.querySelector<HTMLElement>(".s01-hud-unit");
  const core = stage.querySelector<HTMLElement>(".s01-hud-core");
  const activity = stage.querySelector<HTMLElement>(".s01-hud-activity");
  const diagnostics = stage.querySelector<HTMLElement>(".s01-hud-diagnostic");
  const lateMarkers = Array.from(stage.querySelectorAll<SVGElement>(".s01-hud-marker-c, .s01-hud-marker-d"));
  const touched = [identity, scrollCue, init, signal, ...expandedRows, system, unit, core, activity, diagnostics]
    .filter((layer): layer is HTMLElement => Boolean(layer));
  const initialStyles = new Map(touched.map(layer => [layer, layer.getAttribute("style")]));

  return {
    setProgress(value: number) {
      const p = clamp01(value);
      const identityExit = ramp(p, .2, .45);
      const cueExit = ramp(p, .2, .36);
      setLayer(identity, 1 - identityExit, identityExit * 14);
      if (scrollCue) {
        scrollCue.style.opacity = (1 - cueExit).toFixed(4);
        scrollCue.style.visibility = cueExit < .998 ? "visible" : "hidden";
        scrollCue.style.transform = `translate3d(-50%, ${(cueExit * 10).toFixed(2)}px, 0)`;
      }

      setLayer(init, 1);
      setLayer(signal, .68 + ramp(p, .45, .57) * .32);
      expandedRows.forEach((row, index) => {
        const reveal = ramp(p, .45 + index * .035, .56 + index * .035);
        setLayer(row, reveal, (1 - reveal) * 8, -((1 - reveal) * 5));
      });

      const systemReveal = ramp(p, .49, .61);
      const unitReveal = ramp(p, .53, .66);
      const coreReveal = ramp(p, .57, .7);
      const activityReveal = ramp(p, .61, .75);
      const diagnosticReveal = ramp(p, .66, .8);
      setLayer(system, systemReveal, (1 - systemReveal) * 10, -((1 - systemReveal) * 8));
      setLayer(unit, unitReveal, (1 - unitReveal) * 9, (1 - unitReveal) * 8);
      setLayer(core, coreReveal, (1 - coreReveal) * 10, (1 - coreReveal) * 7);
      setLayer(activity, activityReveal, (1 - activityReveal) * 12, -((1 - activityReveal) * 6));
      setLayer(diagnostics, diagnosticReveal, (1 - diagnosticReveal) * 12, (1 - diagnosticReveal) * 6);

      lateMarkers.forEach((marker, index) => {
        const reveal = ramp(p, .55 + index * .08, .68 + index * .08);
        marker.dataset.s01Reveal = reveal.toFixed(4);
        marker.style.visibility = reveal > .002 ? "visible" : "hidden";
      });
      stage.dataset.s01TransitionProgress = p.toFixed(4);
      stage.dataset.s01TransitionBeat = getS01TransitionBeat(p);
    },
    dispose() {
      for (const [layer, style] of initialStyles) {
        if (style === null) layer.removeAttribute("style");
        else layer.setAttribute("style", style);
      }
      lateMarkers.forEach(marker => {
        delete marker.dataset.s01Reveal;
        marker.style.removeProperty("visibility");
      });
      delete stage.dataset.s01TransitionProgress;
      delete stage.dataset.s01TransitionBeat;
    },
  };
}
