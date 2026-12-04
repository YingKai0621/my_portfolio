type HudAmbientController = {
  setTime(elapsedSeconds: number, intensity: number, activation?: number): void;
  dispose(): void;
};

function signalPath(time: number, quiet: boolean) {
  const width = quiet ? 180 : 220;
  const baseline = quiet ? 15 : 24;
  const points = quiet ? 19 : 23;
  const step = width / (points - 1);
  let path = `M0 ${baseline.toFixed(2)}`;
  const traveling = (time * (quiet ? 12 : 18)) % width;
  for (let index = 1; index < points; index++) {
    const x = index * step;
    const distance = Math.min(Math.abs(x - traveling), width - Math.abs(x - traveling));
    const envelope = Math.exp(-(distance * distance) / (quiet ? 190 : 310));
    const carrier = Math.sin(index * (quiet ? 1.28 : 1.63) + time * (quiet ? 1.05 : 1.42));
    const background = Math.sin(index * .55 - time * .44);
    const amplitude = quiet ? 1.1 + envelope * 3.2 : 2.1 + envelope * 7.2;
    const y = baseline + carrier * amplitude + background * (quiet ? .45 : .85);
    path += ` L${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return path;
}

/** One imperative HUD sampler, driven by the WebGL scene's single RAF. */
export function createS01HudAmbientController(stage: HTMLElement): HudAmbientController {
  const mainWave = stage.querySelector<SVGPathElement>(".s01-hud-wave");
  const systemWave = stage.querySelector<SVGPathElement>(".s01-hud-system-wave");
  const activityBars = Array.from(stage.querySelectorAll<HTMLElement>(".s01-hud-activity-bars span"));
  const diagnosticTracks = Array.from(stage.querySelectorAll<HTMLElement>(".s01-hud-diagnostic-track b"));
  const coreArc = stage.querySelector<SVGGeometryElement>(".s01-hud-core-value");
  const markers = Array.from(stage.querySelectorAll<SVGElement>(".s01-hud-marker"));
  const fragments = Array.from(stage.querySelectorAll<HTMLElement>(".s01-hud-fragment"));
  const mainWaveBaseline = mainWave?.getAttribute("d") ?? "";
  const systemWaveBaseline = systemWave?.getAttribute("d") ?? "";
  const markerBaseOpacity = markers.map(marker => Number.parseFloat(getComputedStyle(marker).opacity) || 1);
  const fragmentBaseOpacity = fragments.map(fragment => Number.parseFloat(getComputedStyle(fragment).opacity) || .7);
  const touched: Array<HTMLElement | SVGElement> = [...activityBars, ...diagnosticTracks, ...markers, ...fragments];
  if (coreArc) touched.push(coreArc);
  let lastVectorSample = Number.NEGATIVE_INFINITY;

  return {
    setTime(elapsedSeconds: number, intensity: number, activation = 0) {
      const amount = Math.max(0, Math.min(1, intensity));
      const power = Math.max(0, Math.min(1, activation));
      if (elapsedSeconds - lastVectorSample >= 1 / 30 || elapsedSeconds < lastVectorSample) {
        mainWave?.setAttribute("d", signalPath(elapsedSeconds, false));
        systemWave?.setAttribute("d", signalPath(elapsedSeconds + 1.7, true));
        lastVectorSample = elapsedSeconds;
      }
      activityBars.forEach((bar, index) => {
        const wave = Math.sin(elapsedSeconds * (1.18 + index % 5 * .07) + index * 1.13);
        const secondary = Math.sin(elapsedSeconds * .47 + index * .51);
        const scale = 1 + (wave * .12 + secondary * .045) * amount * (1 + power * .28);
        bar.style.transform = `scaleY(${scale.toFixed(4)})`;
      });
      diagnosticTracks.forEach((track, index) => {
        const scale = 1 + Math.sin(elapsedSeconds * (.42 + index * .035) + index * 1.4) * .035 * amount * (1 + power * .22);
        track.style.transform = `scaleX(${scale.toFixed(4)})`;
      });
      if (coreArc) coreArc.style.transform = `rotate(${(-90 + elapsedSeconds * 30 * amount * (1 + power * .18)).toFixed(3)}deg)`;
      markers.forEach((marker, index) => {
        const x = Math.sin(elapsedSeconds * .34 + index * 1.7) * 1.35 * amount;
        const y = Math.cos(elapsedSeconds * .29 + index * 1.1) * .9 * amount;
        const requestedReveal = Number.parseFloat(marker.dataset.s01Reveal ?? "1");
        const reveal = Number.isFinite(requestedReveal) ? Math.max(0, Math.min(1, requestedReveal)) : 1;
        marker.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0)`;
        marker.style.opacity = ((markerBaseOpacity[index] + Math.sin(elapsedSeconds * .38 + index) * .06 * amount) * reveal).toFixed(3);
      });
      fragments.forEach((fragment, index) => {
        fragment.style.opacity = Math.min(1, (fragmentBaseOpacity[index] + Math.sin(elapsedSeconds * .31 + index * .73) * .07 * amount) * (1 + power * .08)).toFixed(3);
      });
      stage.style.setProperty("--s01-ambient-time", elapsedSeconds.toFixed(3));
      stage.style.setProperty("--s01-awakening-power", power.toFixed(4));
    },
    dispose() {
      if (mainWave) mainWave.setAttribute("d", mainWaveBaseline);
      if (systemWave) systemWave.setAttribute("d", systemWaveBaseline);
      for (const element of touched) {
        element.style.removeProperty("transform");
        element.style.removeProperty("opacity");
      }
      stage.style.removeProperty("--s01-ambient-time");
      stage.style.removeProperty("--s01-awakening-power");
    },
  };
}
