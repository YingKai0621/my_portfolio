import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve(process.argv.includes("--h316c") ? "artifacts/h3-1-6-c/boundary-regression" : "artifacts/h3-1-6-b-r1");
const port = 9362;
const profile = await mkdtemp(join(tmpdir(), "h316br1-regression-"));
const wait = ms => new Promise(resolvePromise => setTimeout(resolvePromise, ms));
const forceSoftware = process.argv.includes("--software");
const browserArgs = [
  "--headless=new", "--disable-extensions", "--enable-webgl",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
];
if (forceSoftware) browserArgs.splice(2, 0, "--use-angle=swiftshader", "--enable-unsafe-swiftshader");
await mkdir(root, { recursive: true });
const browser = spawn(chrome, browserArgs, { stdio: "ignore", windowsHide: true });

async function json(url, init) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try { const response = await fetch(url, init); if (response.ok) return response.json(); } catch {}
    await wait(100);
  }
  throw new Error(`CDP unavailable: ${url}`);
}
function ffmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args, "-y"], { stdio: "inherit" });
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
}
const numberList = value => String(value ?? "").split(",").map(Number);
const quaternionDeltaDegrees = (left, right) => {
  const leftLength = Math.hypot(...left);
  const rightLength = Math.hypot(...right);
  const dot = Math.min(1, Math.abs(left.reduce((sum, value, index) => sum + value * right[index], 0) / (leftLength * rightLength)));
  return 2 * Math.acos(dot) * 180 / Math.PI;
};
const vectorDelta = (left, right) => Math.max(...left.map((value, index) => Math.abs(value - right[index])));

try {
  await json(`http://127.0.0.1:${port}/json/version`);
  const target = await json(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("http://localhost:3000/en")}`, { method: "PUT" });
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener("open", resolvePromise, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const browserEvents = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const handlers = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result);
    } else if (message.method === "Runtime.exceptionThrown") browserEvents.push({ type: "exception", text: message.params.exceptionDetails.text });
    else if (message.method === "Runtime.consoleAPICalled") browserEvents.push({ type: `console:${message.params.type}`, text: message.params.args.map(arg => arg.value ?? arg.description ?? "").join(" ") });
    else if (message.method === "Log.entryAdded") browserEvents.push({ type: `log:${message.params.entry.level}`, text: message.params.entry.text, url: message.params.entry.url });
  });
  const send = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  await Promise.all([send("Runtime.enable"), send("Log.enable"), send("Page.enable")]);
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const makeUrl = (mode, debug = true) => {
    const url = new URL("http://localhost:3000/en");
    for (const [key, value] of Object.entries({
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Pose: "dormant", s01Motion: mode, s01PullbackPacing: "deliberate",
      s01AscentVariant: "cinematic", s01MotionState: "paused", s01Time: "3.7",
    })) url.searchParams.set(key, value);
    if (debug) url.searchParams.set(mode === "ascent" ? "s01AscentDebug" : "s01PullbackDebug", "1");
    return url.toString();
  };
  const navigate = async (mode, debug = true) => {
    await send("Page.navigate", { url: makeUrl(mode, debug) });
    for (let attempt = 0; attempt < 200; attempt++) {
      if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
      if (attempt === 199) throw new Error(`Timed out waiting for ${mode} canvas`);
      await wait(100);
    }
    await wait(300);
  };
  const setControl = async (selector, value, datasetKey) => {
    await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('Missing diagnostic control: ' + ${JSON.stringify(selector)});
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 50; attempt++) {
      const actual = Number(await evaluate(`document.querySelector('canvas')?.dataset.${datasetKey} ?? -1`));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(120);
  };
  const controls = {
    transition: ["[data-transition-control='progress']", "s01TransitionProgress"],
    awakening: ["[data-awakening-control='progress']", "s01AwakeningProgress"],
    pullback: ["[data-pullback-control='progress']", "s01PullbackProgress"],
    ascent: ["[data-ascent-control='progress']", "s01AscentProgress"],
  };
  const setSegment = (segment, value) => setControl(controls[segment][0], value, controls[segment][1]);
  const readPose = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const stage = document.querySelector('.cinematic-opening');
    const keys = [
      's01TransitionProgress','s01AwakeningProgress','s01PullbackProgress','s01AscentProgress','s01AscentSegmentReached',
      's01PoseOffset','s01IntendedHeadPitchDegrees','s01RootPosition','s01AscentCompensation','s01AscentClip','s01AscentClipTime',
      's01HeadJtWorldQuaternion','s01NeckJtWorldQuaternion','s01Spine1JtWorldQuaternion','s01Spine2JtWorldQuaternion',
      's01RightShoulderJtWorldQuaternion','s01LeftShoulderJtWorldQuaternion','s01HeadJtWorldPosition','s01NeckJtWorldPosition',
      's01Spine1JtWorldPosition','s01Spine2JtWorldPosition','s01RightShoulderJtWorldPosition','s01LeftShoulderJtWorldPosition',
      's01Camera','s01Target','s01Fov','s01Renderer','s01RendererHardware','s01AverageFrameMs'
    ];
    return {
      ...Object.fromEntries(keys.map(key => [key, canvas?.dataset[key]])),
      s01AscentBoundaryTolerancePx: stage?.dataset.s01AscentBoundaryTolerancePx,
      s01AscentBoundaryToleranceTravel: stage?.dataset.s01AscentBoundaryToleranceTravel,
      s01SequenceScrollRangePx: stage?.dataset.s01SequenceScrollRangePx,
      scrollY: String(window.scrollY),
    };
  })()`);
  const capture = async path => {
    const absolute = resolve(root, path);
    await mkdir(resolve(absolute, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(absolute, Buffer.from(shot.data, "base64"));
  };
  const checkpoints = [
    { id: "standby", segment: "transition", value: 0 },
    { id: "initialization", segment: "transition", value: .55 },
    { id: "dormant", segment: "awakening", value: 0 },
    { id: "power-activation", segment: "awakening", value: .3 },
    { id: "head-raise-45", segment: "awakening", value: .45 },
    { id: "head-raise-65", segment: "awakening", value: .65 },
    { id: "head-raise-82", segment: "awakening", value: .82 },
    { id: "awake-hold", segment: "awakening", value: 1 },
    { id: "camera-pullback", segment: "pullback", value: .52 },
    { id: "full-body-hold", segment: "pullback", value: 1 },
  ];
  const posesByMode = {};
  for (const mode of ["pullback", "ascent"]) {
    await navigate(mode, true);
    posesByMode[mode] = {};
    for (const checkpoint of checkpoints) {
      await setSegment(checkpoint.segment, checkpoint.value);
      posesByMode[mode][checkpoint.id] = await readPose();
      if (["standby", "head-raise-65", "full-body-hold"].includes(checkpoint.id)) {
        await evaluate("document.querySelector('.s01-transition-diagnostic')?.style.setProperty('display','none','important')");
        await capture(`after/${mode}-${checkpoint.id}.png`);
      }
    }
  }

  const boneKeys = ["HeadJt", "NeckJt", "Spine1Jt", "Spine2Jt", "RightShoulderJt", "LeftShoulderJt"];
  const comparisons = checkpoints.map(({ id }) => {
    const left = posesByMode.pullback[id];
    const right = posesByMode.ascent[id];
    const bones = Object.fromEntries(boneKeys.map(key => [key, {
      quaternionDegrees: quaternionDeltaDegrees(numberList(left[`s01${key}WorldQuaternion`]), numberList(right[`s01${key}WorldQuaternion`])),
      positionDelta: vectorDelta(numberList(left[`s01${key}WorldPosition`]), numberList(right[`s01${key}WorldPosition`])),
    }]));
    return { id, bones, maxQuaternionDegrees: Math.max(...Object.values(bones).map(value => value.quaternionDegrees)), maxPositionDelta: Math.max(...Object.values(bones).map(value => value.positionDelta)) };
  });

  await navigate("ascent", true);
  const boundaryGeometry = await evaluate(`(() => {
    const stage = document.querySelector('.cinematic-opening');
    const start = Number(stage?.dataset.s01TransitionStart);
    const end = Number(stage?.dataset.s01TransitionEnd);
    const parseTravel = key => Number.parseFloat(stage?.dataset[key] ?? '0') / 100;
    const transition = parseTravel('s01TransitionTravel');
    const awakening = parseTravel('s01AwakeningTravel');
    const pullback = parseTravel('s01PullbackTravel');
    const ascent = parseTravel('s01AscentTravel');
    const total = transition + awakening + pullback + ascent;
    const range = end - start;
    const boundary = start + range * ((transition + awakening + pullback) / total);
    const tolerancePx = Number(stage?.dataset.s01AscentBoundaryTolerancePx);
    const toleranceTravel = Number(stage?.dataset.s01AscentBoundaryToleranceTravel);
    const theoretical = [-1, 0, .5, .5001, 1].map(offsetPx => {
      const ascentDistance = offsetPx / (range / total);
      return { offsetPx, ascentDistance, reached: ascentDistance > toleranceTravel };
    });
    return { start, end, range, boundary, total, transition, awakening, pullback, ascent, tolerancePx, toleranceTravel, theoretical };
  })()`);
  const nativeBoundarySamples = [];
  for (const offsetPx of [-1, 0, 1]) {
    await evaluate(`window.scrollTo({ top: ${boundaryGeometry.boundary + offsetPx}, behavior: 'instant' })`);
    await wait(140);
    nativeBoundarySamples.push({ requestedOffsetPx: offsetPx, ...(await readPose()) });
  }
  const earlyAscentSamples = [];
  for (const progress of [.01, .05, .1, .15, .2]) {
    await setSegment("ascent", progress);
    earlyAscentSamples.push({ progress, ...(await readPose()) });
  }
  await setSegment("ascent", .2);
  await setSegment("ascent", 0);
  const reverseBoundaryOwnership = await readPose();
  await setSegment("pullback", 1);
  const boundaryBefore = await readPose();
  await setSegment("ascent", .35);
  const ascentActive = await readPose();
  await setSegment("ascent", 0);
  const boundaryAfterReverse = await readPose();
  const reverseBoundary = Object.fromEntries(boneKeys.map(key => [key, {
    quaternionDegrees: quaternionDeltaDegrees(numberList(boundaryBefore[`s01${key}WorldQuaternion`]), numberList(boundaryAfterReverse[`s01${key}WorldQuaternion`])),
    positionDelta: vectorDelta(numberList(boundaryBefore[`s01${key}WorldPosition`]), numberList(boundaryAfterReverse[`s01${key}WorldPosition`])),
  }]));

  const recordGlobal = async (directory, count, reverse = false) => {
    const targetDirectory = resolve(root, "recordings", directory);
    await mkdir(targetDirectory, { recursive: true });
    const range = await evaluate(`(() => {
      const stage = document.querySelector('.cinematic-opening');
      return { start: Number(stage?.dataset.s01TransitionStart), end: Number(stage?.dataset.s01TransitionEnd) };
    })()`);
    for (let index = 0; index < count; index++) {
      const progress = (reverse ? count - 1 - index : index) / (count - 1);
      await evaluate(`window.scrollTo({ top: ${range.start} + (${range.end} - ${range.start}) * ${progress}, behavior: 'instant' })`);
      await wait(65);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(targetDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(targetDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${directory}.mp4`)]);
  };
  await navigate("ascent", false);
  await recordGlobal("complete-forward", 97, false);
  await recordGlobal("complete-reverse", 73, true);

  await navigate("ascent", true);
  const recordSegment = async (directory, values, segment) => {
    const targetDirectory = resolve(root, "recordings", directory);
    await mkdir(targetDirectory, { recursive: true });
    for (let index = 0; index < values.length; index++) {
      await setSegment(segment, values[index]);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(targetDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(targetDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${directory}.mp4`)]);
  };
  await setSegment("pullback", 1);
  await recordSegment("cinematic-ascent", Array.from({ length: 49 }, (_, index) => index / 48), "ascent");
  const boundaryValues = [
    ...Array.from({ length: 21 }, (_, index) => .78 + .22 * index / 20),
    ...Array.from({ length: 29 }, (_, index) => .28 * index / 28),
  ];
  const targetDirectory = resolve(root, "recordings", "pullback-to-ascent");
  await mkdir(targetDirectory, { recursive: true });
  for (let index = 0; index < boundaryValues.length; index++) {
    if (index < 21) { await setSegment("ascent", 0); await setSegment("pullback", boundaryValues[index]); }
    else { await setSegment("pullback", 1); await setSegment("ascent", boundaryValues[index]); }
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(resolve(targetDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
  }
  ffmpeg(["-framerate", "12", "-i", resolve(targetDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", "pullback-to-ascent.mp4")]);

  const measurePacing = async debug => {
    await navigate("ascent", debug);
    return evaluate(`new Promise(resolve => {
      const deltas = [];
      let previous = performance.now();
      let frame = 0;
      const start = Number(document.querySelector('.cinematic-opening')?.dataset.s01TransitionStart);
      const end = Number(document.querySelector('.cinematic-opening')?.dataset.s01TransitionEnd);
      const tick = now => {
        if (frame > 0) deltas.push(now - previous);
        previous = now;
        window.scrollTo(0, start + (end - start) * Math.min(1, frame / 179));
        frame++;
        if (frame < 180) requestAnimationFrame(tick);
        else {
          const sorted = [...deltas].sort((a, b) => a - b);
          const percentile = p => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
          const canvas = document.querySelector('canvas');
          const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
          const info = gl?.getExtension('WEBGL_debug_renderer_info');
          const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER);
          resolve({ renderer, hardware: !/swiftshader|software|llvmpipe/i.test(String(renderer)), frames: deltas.length,
            mean: deltas.reduce((sum, value) => sum + value, 0) / deltas.length, p50: percentile(.5), p95: percentile(.95), p99: percentile(.99), max: Math.max(...deltas), over50ms: deltas.filter(value => value > 50).length });
        }
      };
      requestAnimationFrame(tick);
    })`);
  };
  const framePacing = { clean: await measurePacing(false), diagnostics: await measurePacing(true), launchMode: forceSoftware ? "forced-software" : "default-headless" };

  try {
    await access(resolve(root, "before", "ascent-opening.png"));
    ffmpeg(["-i", resolve(root, "before", "ascent-opening.png"), "-i", resolve(root, "after", "ascent-standby.png"), "-filter_complex", "[0:v]scale=720:450[a];[1:v]scale=720:450[b];[a][b]hstack=inputs=2[v]", "-map", "[v]", "-frames:v", "1", resolve(root, "comparison-before-after-opening.png")]);
  } catch {}
  ffmpeg(["-i", resolve(root, "after", "pullback-head-raise-65.png"), "-i", resolve(root, "after", "ascent-head-raise-65.png"), "-filter_complex", "[0:v]scale=720:450[a];[1:v]scale=720:450[b];[a][b]hstack=inputs=2[v]", "-map", "[v]", "-frames:v", "1", resolve(root, "comparison-awakening-equivalence.png")]);

  const filteredEvents = browserEvents.filter(event => !/favicon|Download the React DevTools/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  const assertions = {
    openingHeadPitch: Math.abs(Number(posesByMode.ascent.standby.s01PoseOffset.split(",")[0]) * 180 / Math.PI - (-9.001)) < .02,
    earlierSegmentsEquivalent: comparisons.every(item => item.maxQuaternionDegrees < .01 && item.maxPositionDelta < .0001),
    boundaryZeroCompensation: numberList(boundaryBefore.s01AscentCompensation).every(value => Math.abs(value) < .000001),
    candidateCStartsInAscent: ascentActive.s01AscentSegmentReached === "true" && ascentActive.s01AscentClip === "power_on",
    boundaryToleranceIsHalfPixel: Math.abs(boundaryGeometry.tolerancePx - .5) < .000001,
    theoreticalBoundaryOwnership: boundaryGeometry.theoretical.every(sample => sample.reached === (sample.offsetPx > .5)),
    nativeBoundaryOwnershipMatchesActualPixel: nativeBoundarySamples.every(sample => {
      const actualOffsetPx = Number(sample.scrollY) - boundaryGeometry.boundary;
      return (sample.s01AscentSegmentReached === "true") === (actualOffsetPx > .5);
    }),
    candidateCOwnsEarlyAscent: earlyAscentSamples.every(sample => sample.s01AscentSegmentReached === "true" && sample.s01AscentClip === "power_on"),
    reverseReturnsOwnershipToBoundary: reverseBoundaryOwnership.s01AscentSegmentReached === "false",
    reverseRestoresBoundary: Object.values(reverseBoundary).every(value => value.quaternionDegrees < .01 && value.positionDelta < .0001),
    noBrowserErrors: !filteredEvents.some(event => event.type === "exception" || event.type.includes("error")),
  };
  await writeFile(resolve(root, "segment-regression.json"), JSON.stringify({
    assertions,
    comparisons,
    posesByMode,
    boundary: {
      geometry: boundaryGeometry,
      nativeSamples: nativeBoundarySamples,
      earlyAscentSamples,
      reverseBoundaryOwnership,
      before: boundaryBefore,
      ascentActive,
      afterReverse: boundaryAfterReverse,
      reverseBoundary,
    },
    browserEvents: filteredEvents,
  }, null, 2));
  await writeFile(resolve(root, "runtime-frame-pacing.json"), JSON.stringify(framePacing, null, 2));
  if (Object.values(assertions).some(value => !value)) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
