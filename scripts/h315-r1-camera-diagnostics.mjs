import { writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { Box3, Vector3 } from "three";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./cinematic-shot-plan" && context.parentURL?.endsWith("/cinematic-s01-pullback.ts")) {
      return nextResolve("./cinematic-shot-plan.ts", context);
    }
    return nextResolve(specifier, context);
  },
});

const { createS01PullbackCameraPath } = await import("../src/lib/glacier/cinematic-s01-pullback.ts");
const output = process.argv[2];
const chartOutput = process.argv[3];
const startPosition = new Vector3(1.929, 2.6608, 2.0673);
const startTarget = new Vector3(-.241, 2.8808, -.6627);
const bounds = new Box3(new Vector3(-1.5072, -.031, -1.9871), new Vector3(1.1268, 3.6053, .8116));
const path = createS01PullbackCameraPath({ startPosition, startTarget, fov: 31, aspect: 16 / 9, bounds });
const smootherstep = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const oldSample = (progress, position, target) => {
  if (progress <= .15) {
    position.copy(path.startPosition); target.copy(path.startTarget);
  } else if (progress < .5) {
    const mix = smootherstep((progress - .15) / .35);
    position.lerpVectors(path.startPosition, path.upperPosition, mix);
    target.lerpVectors(path.startTarget, path.upperTarget, mix);
  } else if (progress < .85) {
    const mix = smootherstep((progress - .5) / .35);
    position.lerpVectors(path.upperPosition, path.widePosition, mix);
    target.lerpVectors(path.upperTarget, path.wideTarget, mix);
  } else {
    position.copy(path.widePosition); target.copy(path.wideTarget);
  }
};
const velocity = (sample, progress, epsilon = .0005) => {
  const aPosition = new Vector3(); const aTarget = new Vector3();
  const bPosition = new Vector3(); const bTarget = new Vector3();
  sample(Math.max(0, progress - epsilon), aPosition, aTarget);
  sample(Math.min(1, progress + epsilon), bPosition, bTarget);
  return {
    position: aPosition.distanceTo(bPosition) / (2 * epsilon),
    target: aTarget.distanceTo(bTarget) / (2 * epsilon),
  };
};
const newSample = (progress, position, target) => path.sample(progress, position, target);
const rows = Array.from({ length: 201 }, (_, index) => {
  const progress = index / 200;
  return { progress, legacy: velocity(oldSample, progress), continuous: velocity(newSample, progress) };
});
const midpoint = {
  legacy: velocity(oldSample, .5),
  continuous: velocity(newSample, .5),
  continuousLeft: velocity(newSample, .499),
  continuousRight: velocity(newSample, .501),
};
const sampledPosition = new Vector3(); const sampledTarget = new Vector3();
const endpoints = {};
for (const progress of [0, .15, .5, .85, 1]) {
  path.sample(progress, sampledPosition, sampledTarget);
  endpoints[progress] = { position: sampledPosition.toArray(), target: sampledTarget.toArray() };
}
const result = {
  fov: path.fov,
  endpoints,
  midpoint,
  midpointVelocityRatio: midpoint.continuous.position / Math.max(.000001, midpoint.legacy.position),
  rows,
};
console.log(JSON.stringify({
  fov: result.fov,
  midpoint: result.midpoint,
  midpointVelocityRatio: result.midpointVelocityRatio,
  startError: new Vector3().fromArray(endpoints[0].position).distanceTo(startPosition),
  endHoldError: new Vector3().fromArray(endpoints[.85].position).distanceTo(new Vector3().fromArray(endpoints[1].position)),
}, null, 2));
if (midpoint.continuous.position < .1 || midpoint.continuous.position < midpoint.legacy.position * 20) process.exitCode = 1;
if (Math.abs(midpoint.continuousLeft.position - midpoint.continuousRight.position) > .08) process.exitCode = 1;
if (path.fov !== 31 || new Vector3().fromArray(endpoints[0].position).distanceTo(startPosition) > 1e-9) process.exitCode = 1;
if (output) await writeFile(output, `${JSON.stringify(result, null, 2)}\n`);
if (chartOutput) {
  const chartRows = rows.filter(row => row.progress >= .14 && row.progress <= .86);
  const width = 1440; const height = 760; const left = 100; const top = 70; const plotWidth = 1260; const plotHeight = 580;
  const maxVelocity = Math.max(...chartRows.flatMap(row => [row.legacy.position, row.continuous.position]));
  const point = (row, key) => {
    const x = left + ((row.progress - .14) / .72) * plotWidth;
    const y = top + plotHeight - (row[key].position / maxVelocity) * plotHeight;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  };
  const oldPoints = chartRows.map(row => point(row, "legacy")).join(" ");
  const newPoints = chartRows.map(row => point(row, "continuous")).join(" ");
  const midpointX = left + ((.5 - .14) / .72) * plotWidth;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#0b1013"/>
  <text x="${left}" y="38" fill="#e8f3f6" font-family="Arial, sans-serif" font-size="24" font-weight="700">H3.1.5-R1 camera position velocity</text>
  <line x1="${left}" y1="${top + plotHeight}" x2="${left + plotWidth}" y2="${top + plotHeight}" stroke="#30434d"/>
  <line x1="${left}" y1="${top}" x2="${left}" y2="${top + plotHeight}" stroke="#30434d"/>
  <line x1="${midpointX}" y1="${top}" x2="${midpointX}" y2="${top + plotHeight}" stroke="#a6b9c2" stroke-dasharray="6 8" opacity=".55"/>
  <text x="${midpointX + 12}" y="${top + 24}" fill="#a6b9c2" font-family="Arial, sans-serif" font-size="18">r=.50 upper-body keyframe</text>
  <polyline points="${oldPoints}" fill="none" stroke="#963cff" stroke-width="5" stroke-linejoin="round"/>
  <polyline points="${newPoints}" fill="none" stroke="#b6ff00" stroke-width="5" stroke-linejoin="round"/>
  <text x="${left}" y="710" fill="#963cff" font-family="Arial, sans-serif" font-size="20" font-weight="700">LEGACY: two independent smootherstep segments — velocity collapses at r=.50</text>
  <text x="${left}" y="740" fill="#b6ff00" font-family="Arial, sans-serif" font-size="20" font-weight="700">R1: one globally eased quadratic trajectory — continuous through r=.50</text>
  </svg>`;
  await writeFile(chartOutput, svg);
}
