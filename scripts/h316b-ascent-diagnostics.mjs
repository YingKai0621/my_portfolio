import { registerHooks } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./cinematic-shot-plan" && context.parentURL?.endsWith("/cinematic-s01-ascent.ts")) {
      return nextResolve("./cinematic-shot-plan.ts", context);
    }
    return nextResolve(specifier, context);
  },
});

const { sampleS01Ascent } = await import("../src/lib/glacier/cinematic-s01-ascent.ts");
const variants = ["restrained", "cinematic"];
const landmarks = [0, .15, .25, .4, .6, .85, 1];
const output = { characterHeight: 5, variants: {}, checks: [] };

for (const variant of variants) {
  const samples = landmarks.map(progress => sampleS01Ascent(progress, variant, 5, false));
  output.variants[variant] = samples;
  for (let index = 1; index < samples.length; index++) {
    const previous = samples[index - 1];
    const current = samples[index];
    output.checks.push({
      name: `${variant}:monotonic:${current.progress}`,
      pass: current.cinematicDisplacement >= previous.cinematicDisplacement
        && current.cameraLift >= previous.cameraLift
        && current.cameraRetreat >= previous.cameraRetreat
        && current.transitionProgress >= previous.transitionProgress,
    });
  }
  const start = samples[0];
  const hold = samples.at(-1);
  output.checks.push({
    name: `${variant}:zero-boundary`,
    pass: start.cinematicDisplacement === 0 && start.cameraLift === 0 && start.cameraRetreat === 0 && start.transitionProgress === 0,
  });
  output.checks.push({
    name: `${variant}:airborne-hold`,
    pass: hold.travelProgress === 1 && hold.cameraProgress === 1 && hold.transitionProgress === 1,
  });
  for (const progress of landmarks) {
    const first = sampleS01Ascent(progress, variant, 5, false);
    sampleS01Ascent(1 - progress, variant, 5, false);
    const repeated = sampleS01Ascent(progress, variant, 5, false);
    output.checks.push({
      name: `${variant}:deterministic:${progress}`,
      pass: JSON.stringify(first) === JSON.stringify(repeated),
    });
  }
}

output.pass = output.checks.every(check => check.pass);
const serialized = JSON.stringify(output, null, 2);
const artifactRoot = resolve("artifacts/h3-1-6-b/diagnostics");
await mkdir(artifactRoot, { recursive: true });
await writeFile(resolve(artifactRoot, "trajectory-diagnostics.json"), serialized);
console.log(serialized);
if (!output.pass) process.exitCode = 1;
