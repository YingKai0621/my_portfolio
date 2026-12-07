import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { sampleS01Aura } from "../src/lib/glacier/cinematic-s01-aura.ts";

const outputDirectory = resolve("artifacts/h3-1-6-e/diagnostics");
const landmarks = [0, .15, .25, .4, .6, .85, 1];
const samples = landmarks.map(progress => ({
  progress,
  inactive: sampleS01Aura(progress, false, 8, 1),
  active: sampleS01Aura(progress, true, 8, 1),
  paused: sampleS01Aura(progress, true, 0, 0),
}));
const forward = Array.from({ length: 201 }, (_, index) => sampleS01Aura(index / 200, true, 4.25, 1));
const reverse = Array.from({ length: 201 }, (_, index) => sampleS01Aura(1 - index / 200, true, 4.25, 1));
const repeatError = Math.max(...forward.map((sample, index) => {
  const repeated = sampleS01Aura(index / 200, true, 4.25, 1);
  return Math.max(
    Math.abs(sample.reveal - repeated.reveal),
    Math.abs(sample.ribbonStrength - repeated.ribbonStrength),
    Math.abs(sample.filamentStrength - repeated.filamentStrength),
    Math.abs(sample.particleStrength - repeated.particleStrength),
    Math.abs(sample.atmosphereStrength - repeated.atmosphereStrength),
    Math.abs(sample.phase - repeated.phase),
  );
}));
const reverseError = Math.max(...reverse.map((sample, index) => {
  const repeated = sampleS01Aura(1 - index / 200, true, 4.25, 1);
  return Math.abs(sample.reveal - repeated.reveal);
}));

let browserEvidence = { records: [], pacing: {}, events: [], continuity: [] };
try {
  browserEvidence = JSON.parse(await readFile(resolve("artifacts/h3-1-6-e/browser-evidence.json"), "utf8"));
} catch {
  try {
    browserEvidence = JSON.parse(await readFile(resolve("artifacts/h3-1-6-e/browser-evidence-stills.json"), "utf8"));
  } catch {}
}

const recordFor = (variant, progress) => browserEvidence.records.find(
  record => record.label === `${variant} / ${progress}%`,
);
const renderedBeforeActivation = ["off", "controlled", "cinematic"].every(variant => [0, 15].every(progress => {
  const record = recordFor(variant, progress);
  return Number(record?.diagnostics?.["canvas:s01AuraReveal"] ?? 0) === 0;
}));
const anchorErrors = browserEvidence.records
  .filter(record => record.diagnostics?.["canvas:s01AuraAnchor"] && record.diagnostics["canvas:s01AuraAnchor"] !== "inactive")
  .map(record => {
    const aura = record.diagnostics["canvas:s01AuraAnchor"].split(",").map(Number);
    const character = record.diagnostics["canvas:s01AuraCharacterAnchor"].split(",").map(Number);
    return Math.max(...aura.map((value, index) => Math.abs(value - character[index])));
  });

const monotonic = key => forward.every((sample, index) => index === 0 || sample[key] >= forward[index - 1][key]);
const assertions = {
  inactiveAlwaysZero: samples.every(({ inactive }) => Object.values(inactive).every(value => value === 0)),
  preparationExactlyZero: samples.filter(({ progress }) => progress <= .15).every(({ active }) => (
    active.reveal === 0
    && active.ribbonStrength === 0
    && active.filamentStrength === 0
    && active.particleStrength === 0
    && active.atmosphereStrength === 0
    && active.phase === 0
  )),
  finalResolved: samples.at(-1).active.reveal === 1
    && samples.at(-1).active.ribbonStrength === 1
    && samples.at(-1).active.filamentStrength === 1
    && samples.at(-1).active.particleStrength === 1
    && samples.at(-1).active.atmosphereStrength === 1,
  monotonicReveal: monotonic("reveal") && monotonic("ribbonStrength") && monotonic("filamentStrength")
    && monotonic("particleStrength") && monotonic("atmosphereStrength"),
  deterministicRepeat: repeatError === 0,
  deterministicReverse: reverseError === 0,
  pausedPhaseStable: samples.every(({ paused }) => paused.phase === 0),
  renderedBoundaryExactlyZero: renderedBeforeActivation,
  renderedAnchorStable: anchorErrors.length === 0 || Math.max(...anchorErrors) <= 0.000001,
  controlledBudget: recordFor("controlled", 100)?.diagnostics?.["canvas:s01AuraRibbons"] === "2"
    && Number(recordFor("controlled", 100)?.diagnostics?.["canvas:s01AuraParticles"] ?? 0) <= 72,
  cinematicBudget: recordFor("cinematic", 100)?.diagnostics?.["canvas:s01AuraRibbons"] === "3"
    && Number(recordFor("cinematic", 100)?.diagnostics?.["canvas:s01AuraParticles"] ?? 0) <= 128,
  noBrowserErrors: !browserEvidence.events.some(event => event.type === "exception" || event.type.includes("error")),
};

const result = { assertions, samples, repeatError, reverseError, maxRenderedAnchorError: anchorErrors.length ? Math.max(...anchorErrors) : null, pacing: browserEvidence.pacing };
await mkdir(outputDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, "aura-diagnostics.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(assertions, null, 2));
if (Object.values(assertions).some(value => !value)) process.exitCode = 1;
