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
const framings = ["baseline", "immersive", "monumental"];
const landmarks = [0, .15, .25, .4, .6, .85, 1];
const output = { characterHeight: 5, desktop: {}, mobile: {}, checks: [] };

for (const mobile of [false, true]) {
  const bucket = mobile ? output.mobile : output.desktop;
  for (const framing of framings) {
    const samples = landmarks.map(progress => sampleS01Ascent(progress, "cinematic", 5, mobile, framing));
    bucket[framing] = samples;
    const start = samples[0];
    const end = samples.at(-1);
    output.checks.push({
      name: `${mobile ? "mobile" : "desktop"}:${framing}:exact-boundary`,
      pass: start.cameraRetreat === 0 && start.cameraLateral === 0 && start.cameraVertical === 0,
    });
    output.checks.push({
      name: `${mobile ? "mobile" : "desktop"}:${framing}:deterministic-hold`,
      pass: JSON.stringify(end) === JSON.stringify(sampleS01Ascent(1, "cinematic", 5, mobile, framing)),
    });
    for (let index = 1; index < samples.length; index++) {
      const previous = samples[index - 1];
      const current = samples[index];
      output.checks.push({
        name: `${mobile ? "mobile" : "desktop"}:${framing}:monotonic:${current.progress}`,
        pass: current.cameraRetreat >= previous.cameraRetreat
          && current.cameraLateral >= previous.cameraLateral
          && current.cameraVertical >= previous.cameraVertical,
      });
    }
  }
  const baseline = bucket.baseline.at(-1);
  const immersive = bucket.immersive.at(-1);
  const monumental = bucket.monumental.at(-1);
  output.checks.push({
    name: `${mobile ? "mobile" : "desktop"}:distance-order`,
    pass: baseline.cameraRetreat > immersive.cameraRetreat && immersive.cameraRetreat > monumental.cameraRetreat,
  });
  output.checks.push({
    name: `${mobile ? "mobile" : "desktop"}:angle-order`,
    pass: baseline.cameraLateral < immersive.cameraLateral && immersive.cameraLateral < monumental.cameraLateral,
  });
}

const desktopBaseline = output.desktop.baseline.at(-1);
output.checks.push({
  name: "baseline-preserved",
  pass: desktopBaseline.cameraRetreat === 3.2
    && desktopBaseline.cameraLateral === 0
    && desktopBaseline.cameraVertical === 0,
});
output.pass = output.checks.every(check => check.pass);

const root = resolve("artifacts/h3-1-6-f/diagnostics");
await mkdir(root, { recursive: true });
await writeFile(resolve(root, "framing-sampler.json"), JSON.stringify(output, null, 2));
console.log(JSON.stringify(output, null, 2));
if (!output.pass) process.exitCode = 1;
