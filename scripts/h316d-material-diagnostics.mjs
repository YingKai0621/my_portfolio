import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  sampleS01SpectralSlotAmount,
  sampleS01SpectralTransformation,
} from "../src/lib/glacier/cinematic-s01-spectral-materials.ts";

const outputDirectory = resolve("artifacts/h3-1-6-d/diagnostics");
const asset = await readFile(resolve("public/assets/provisional/mecha-full.glb"));
const jsonLength = asset.readUInt32LE(12);
const gltf = JSON.parse(asset.subarray(20, 20 + jsonLength).toString("utf8"));
const materialNames = gltf.materials.map(material => material.name);
const expectedMaterials = [
  "MAT_Emissive_Limbs", "AI_Black_A", "AI_Gold", "AI_Black_C",
  "AI_White_C", "AI_Black_B", "AI_White_B", "AI_White_A",
];
const landmarks = [0, .15, .25, .4, .6, .85, 1];
const samples = landmarks.map(progress => ({
  progress,
  inactive: sampleS01SpectralTransformation(progress, false),
  active: sampleS01SpectralTransformation(progress, true),
  slots: Object.fromEntries(materialNames.map(name => [name, sampleS01SpectralSlotAmount(progress, true, name)])),
}));
const denseForward = Array.from({ length: 101 }, (_, index) => index / 100)
  .map(progress => sampleS01SpectralTransformation(progress, true));
const denseReverse = Array.from({ length: 101 }, (_, index) => 1 - index / 100)
  .map(progress => sampleS01SpectralTransformation(progress, true));
const repeatError = Math.max(...denseForward.map((value, index) => Math.abs(
  value - sampleS01SpectralTransformation(index / 100, true),
)));
const reverseError = Math.max(...denseReverse.map((value, index) => Math.abs(
  value - sampleS01SpectralTransformation(1 - index / 100, true),
)));

let browserEvidence;
try {
  browserEvidence = JSON.parse(await readFile(resolve("artifacts/h3-1-6-d/browser-evidence.json"), "utf8"));
} catch {
  try {
    browserEvidence = JSON.parse(await readFile(resolve("artifacts/h3-1-6-d/browser-evidence-stills.json"), "utf8"));
  } catch {
    browserEvidence = { records: [], compositionRegression: [], pacing: {}, events: [] };
  }
}

const openingPhases = new Set([
  "opening", "initialization", "awakening-start", "awakening-mid", "awakening-end",
  "early-pullback", "pullback-reveal-start",
]);
const ownership = browserEvidence.compositionRegression.map(sample => ({
  composition: sample.composition,
  phase: sample.phase,
  opacity: Number(sample.diagnostics.story?.opacity ?? -1),
  visibility: sample.diagnostics.story?.visibility,
  ariaHidden: sample.diagnostics.story?.ariaHidden,
  inert: sample.diagnostics.story?.inert,
  transform: sample.diagnostics.story?.transform,
  airborneActive: sample.diagnostics["stage:s01AirborneActive"],
}));
const parseResponse = value => Object.fromEntries(String(value ?? "").split("|").filter(Boolean).map(entry => {
  const separator = entry.lastIndexOf(":");
  return [entry.slice(0, separator), Number(entry.slice(separator + 1))];
}));
const landmarkRecords = browserEvidence.records.filter(record => /^(baseline|controlled|iridescent) \/ (0|15|100)%$/.test(record.label));
const recordFor = (variant, progress) => landmarkRecords.find(record => record.label === `${variant} / ${progress}%`);
const responseFor = (variant, progress) => parseResponse(recordFor(variant, progress)?.diagnostics["canvas:s01SpectralResponses"]);
const baseline100 = responseFor("baseline", 100);
const controlled100 = responseFor("controlled", 100);
const iridescent100 = responseFor("iridescent", 100);
const darkSlots = ["AI_Black_A", "AI_Black_B", "AI_Black_C"];
const armorSlots = ["AI_White_A", "AI_White_B", "AI_White_C"];
const average = values => values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

const assertions = {
  installedThreeSupportsStudy: JSON.parse(await readFile(resolve("package.json"), "utf8")).dependencies.three === "0.187.0",
  exactMaterialInventory: expectedMaterials.every(name => materialNames.includes(name)) && materialNames.length === expectedMaterials.length,
  preservesEmbeddedTextures: gltf.images?.length === 12 && gltf.images.every(image => image.mimeType === "image/webp"),
  noSourceNormalOrEmissiveMaps: gltf.materials.every(material => !material.normalTexture && !material.emissiveTexture),
  inactiveAlwaysZero: samples.every(sample => sample.inactive === 0),
  preparationExactlyZero: samples.filter(sample => sample.progress <= .15).every(sample => sample.active === 0 && Object.values(sample.slots).every(value => value === 0)),
  finalExactlyOne: samples.filter(sample => sample.progress >= .85).every(sample => sample.active === 1 && Object.values(sample.slots).every(value => value === 1)),
  monotonicTransformation: denseForward.every((value, index) => index === 0 || value >= denseForward[index - 1]),
  deterministicRepeat: repeatError === 0,
  deterministicReverse: reverseError === 0,
  earlierStoryHidden: ownership.filter(sample => openingPhases.has(sample.phase)).every(sample => sample.opacity === 0 && sample.visibility === "hidden" && sample.ariaHidden === "true" && sample.inert === true),
  pullbackRevealRetained: ownership.filter(sample => sample.phase === "pullback-reveal").every(sample => sample.opacity > .8 && sample.visibility === "visible"),
  endpointRetained: ownership.filter(sample => sample.phase === "pullback-endpoint" || sample.phase === "reverse-boundary").every(sample => sample.opacity === 1 && sample.visibility === "visible"),
  allCompositionVariantsCovered: new Set(ownership.map(sample => sample.composition)).size === 3,
  renderedBoundaryExactlyZero: ["baseline", "controlled", "iridescent"].every(variant => [0, 15].every(progress => Number(recordFor(variant, progress)?.diagnostics["canvas:s01SpectralProgress"]) === 0)),
  renderedBaselineRemainsZero: Object.values(baseline100).every(value => value === 0),
  controlledRoleHierarchy: average(armorSlots.map(slot => controlled100[slot])) > 7 * average(darkSlots.map(slot => controlled100[slot])),
  iridescentRoleHierarchy: average(armorSlots.map(slot => iridescent100[slot])) > 7 * average(darkSlots.map(slot => iridescent100[slot])),
  variantsNumericallyDistinct: average(armorSlots.map(slot => iridescent100[slot])) > 1.3 * average(armorSlots.map(slot => controlled100[slot])),
  nativeScrollReachedFinalState: browserEvidence.nativeCombinedSequence === null || (
    Number(browserEvidence.nativeCombinedSequence?.samples?.at(-1)?.diagnostics?.["canvas:s01AscentProgress"]) === 1
    && Number(browserEvidence.nativeCombinedSequence?.samples?.at(-1)?.diagnostics?.["canvas:s01SpectralProgress"]) === 1
  ),
  noBrowserErrors: !browserEvidence.events.some(event => event.type === "exception" || event.type.includes("error")),
};

const result = {
  assertions,
  materialInventory: gltf.materials.map((material, index) => ({
    index,
    name: material.name,
    baseColorTexture: material.pbrMetallicRoughness?.baseColorTexture?.index ?? null,
    metallicRoughnessTexture: material.pbrMetallicRoughness?.metallicRoughnessTexture?.index ?? null,
    normalTexture: material.normalTexture?.index ?? null,
    emissiveTexture: material.emissiveTexture?.index ?? null,
  })),
  samples,
  repeatError,
  reverseError,
  ownership,
  renderedResponses: { baseline100, controlled100, iridescent100 },
  pacing: browserEvidence.pacing,
};
await mkdir(outputDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, "material-diagnostics.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(assertions, null, 2));
if (Object.values(assertions).some(value => !value)) process.exitCode = 1;
