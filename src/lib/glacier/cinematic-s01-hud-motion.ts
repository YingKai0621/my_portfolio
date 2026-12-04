type HudAmbientController = {
  setTime(elapsedSeconds: number, intensity: number, energy?: HudAwakeningEnergy): HudAmbientSample;
  dispose(): void;
};

export type HudAwakeningEnergy = {
  power: number;
  emphasis: number;
  response: number;
  coreOffsetDegrees: number;
  polished?: boolean;
};

export type HudAmbientSample = { response: number; corePhaseDegrees: number };

const IDLE_ENERGY: HudAwakeningEnergy = { power: 0, emphasis: 0, response: 0, coreOffsetDegrees: 0 };

function signalPath(time: number, quiet: boolean, response: number, emphasis: number) {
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
    const responseScale = 1 + response * (quiet ? .08 : .16);
    const amplitude = (quiet ? 1.1 + envelope * 3.2 : 2.1 + envelope * 7.2) * responseScale;
    const activationPulse = Math.exp(-Math.pow(index - points * .62, 2) / (quiet ? 11 : 16))
      * emphasis * Math.sin(index * (quiet ? .92 : 1.08)) * (quiet ? .65 : 1.7);
    const y = baseline + carrier * amplitude + background * (quiet ? .45 : .85) + activationPulse;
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
  let lastVectorResponse = Number.NEGATIVE_INFINITY;
  let lastVectorEmphasis = Number.NEGATIVE_INFINITY;

  return {
    setTime(elapsedSeconds: number, intensity: number, energy = IDLE_ENERGY) {
      const amount = Math.max(0, Math.min(1, intensity));
      const power = Math.max(0, Math.min(1, energy.power));
      const polished = Boolean(energy.polished);
      const emphasis = polished ? Math.max(0, Math.min(1, energy.emphasis)) : 0;
      const response = polished ? Math.max(0, Math.min(1, energy.response)) : 0;
      const responseChanged = Math.abs(response - lastVectorResponse) > .002 || Math.abs(emphasis - lastVectorEmphasis) > .002;
      if (elapsedSeconds - lastVectorSample >= 1 / 30 || elapsedSeconds < lastVectorSample || responseChanged) {
        mainWave?.setAttribute("d", signalPath(elapsedSeconds, false, response, emphasis));
        systemWave?.setAttribute("d", signalPath(elapsedSeconds + 1.7, true, response, emphasis * .55));
        lastVectorSample = elapsedSeconds;
        lastVectorResponse = response;
        lastVectorEmphasis = emphasis;
      }
      activityBars.forEach((bar, index) => {
        const wave = Math.sin(elapsedSeconds * (1.18 + index % 5 * .07) + index * 1.13);
        const secondary = Math.sin(elapsedSeconds * .47 + index * .51);
        const activationScale = polished
          ? 1 + response * .22 + emphasis * .08 * ((index % 4) / 3)
          : 1 + power * .28;
        const scale = 1 + (wave * .12 + secondary * .045) * amount * activationScale;
        bar.style.transform = `scaleY(${scale.toFixed(4)})`;
      });
      diagnosticTracks.forEach((track, index) => {
        const activationScale = polished ? 1 + response * .14 : 1 + power * .22;
        const scale = 1 + Math.sin(elapsedSeconds * (.42 + index * .035) + index * 1.4) * .035 * amount * activationScale;
        track.style.transform = `scaleX(${scale.toFixed(4)})`;
      });
      const corePhaseDegrees = -90 + elapsedSeconds * 30 * amount + Math.max(-24, Math.min(24, energy.coreOffsetDegrees));
      if (coreArc) coreArc.style.transform = `rotate(${corePhaseDegrees.toFixed(3)}deg)`;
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
      const diagnosticResponse = polished ? response : power;
      stage.style.setProperty("--s01-awakening-response", diagnosticResponse.toFixed(4));
      return { response: diagnosticResponse, corePhaseDegrees };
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
      stage.style.removeProperty("--s01-awakening-response");
    },
  };
}
