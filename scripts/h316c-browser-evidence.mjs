import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-c");
const stillsOnly = process.argv.includes("--stills-only");
const port = 9372;
const profile = await mkdtemp(join(tmpdir(), "h316c-evidence-"));
const wait = ms => new Promise(resolvePromise => setTimeout(resolvePromise, ms));
const browser = spawn(chrome, [
  "--headless=new", "--disable-extensions", "--enable-webgl",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore", windowsHide: true });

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

try {
  await mkdir(root, { recursive: true });
  await json(`http://127.0.0.1:${port}/json/version`);
  const target = await json(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("http://localhost:3000/en")}`, { method: "PUT" });
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener("open", resolvePromise, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const events = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const handlers = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result);
    } else if (message.method === "Runtime.exceptionThrown") events.push({ type: "exception", text: message.params.exceptionDetails.text });
    else if (message.method === "Runtime.consoleAPICalled") events.push({ type: `console:${message.params.type}`, text: message.params.args.map(arg => arg.value ?? arg.description ?? "").join(" ") });
    else if (message.method === "Log.entryAdded") events.push({ type: `log:${message.params.entry.level}`, text: message.params.entry.text, url: message.params.entry.url });
  });
  const send = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  await Promise.all([send("Runtime.enable"), send("Log.enable"), send("Page.enable")]);

  const records = [];
  const setViewport = async (width, height, mobile = false) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await wait(120);
  };
  const makeUrl = ({ composition = "baseline", locale = "en", playing = false, reduced = false } = {}) => {
    const url = new URL(`http://localhost:3000/${locale}`);
    const params = {
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Pose: "dormant", s01Motion: "ascent", s01PullbackPacing: "deliberate",
      s01AscentVariant: "cinematic", s01AirborneComposition: composition,
      s01MotionState: playing ? "playing" : "paused", s01Time: "3.7",
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    if (playing) url.searchParams.set("s01RuntimeAudit", "1");
    if (reduced) url.searchParams.set("reduced", "1");
    return url.toString();
  };
  const navigate = async options => {
    await send("Page.navigate", { url: makeUrl(options) });
    for (let attempt = 0; attempt < 200; attempt++) {
      if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
      if (attempt === 199) throw new Error("Timed out waiting for ascent canvas");
      await wait(100);
    }
    await evaluate(`(() => {
      const style = document.createElement('style');
      style.dataset.evidence = 'h316c';
      style.textContent = '.s01-motion-controls,.s01-transition-diagnostic,.s01-animation-study,.s01-animation-study-stamp{display:none!important}';
      document.head.append(style);
    })()`);
    await wait(280);
  };
  const setAscent = async value => {
    await evaluate(`(() => {
      const element = document.querySelector('[data-ascent-control="progress"]');
      if (!element) throw new Error('Missing ascent progress control');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 40; attempt++) {
      const actual = Number(await evaluate("document.querySelector('canvas')?.dataset.s01AscentProgress ?? -1"));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(90);
  };
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const stage = document.querySelector('.cinematic-opening');
    const data = {};
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) if (key.startsWith('s01Ascent') || key.startsWith('s01Camera') || key.startsWith('s01Target') || key.startsWith('s01Root')) data['canvas:' + key] = value;
    for (const [key, value] of Object.entries(stage?.dataset ?? {})) if (key.startsWith('s01Ascent') || key.startsWith('s01Airborne') || key === 's01PullbackGlobal') data['stage:' + key] = value;
    return data;
  })()`);
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };
  const recordDiagnostic = async (composition, reverse = false) => {
    await navigate({ composition });
    const directory = resolve(root, "recordings", `${composition}-${reverse ? "reverse" : "forward"}`);
    await mkdir(directory, { recursive: true });
    const count = 49;
    for (let index = 0; index < count; index++) {
      await setAscent(reverse ? 1 - index / (count - 1) : index / (count - 1));
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${composition}-${reverse ? "reverse" : "forward"}.mp4`)]);
  };

  await setViewport(1920, 1080);
  const landmarks = [0, .15, .4, .6, .85, 1];
  for (const composition of ["baseline", "editorial", "integrated"]) {
    await navigate({ composition });
    for (const progress of landmarks) {
      await setAscent(progress);
      await capture(`landmarks/${composition}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${composition} / ${Math.round(progress * 100)}%`);
    }
  }
  if (!stillsOnly) {
    await recordDiagnostic("editorial");
    await recordDiagnostic("integrated");
    await recordDiagnostic("integrated", true);
  }

  ffmpeg([
    "-i", resolve(root, "landmarks/baseline-060.png"), "-i", resolve(root, "landmarks/editorial-060.png"), "-i", resolve(root, "landmarks/integrated-060.png"),
    "-filter_complex", "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]hstack=inputs=3[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-baseline-editorial-integrated.png"),
  ]);

  await setViewport(390, 844, true);
  for (const composition of ["editorial", "integrated"]) {
    await navigate({ composition });
    await setAscent(.6);
    await capture(`responsive/mobile-${composition}-060.png`, `mobile ${composition} / 60%`);
  }
  await navigate({ composition: "integrated", locale: "vi" });
  await setAscent(.6);
  await capture("responsive/mobile-vi-integrated-060.png", "mobile VI integrated / 60%");

  await setViewport(1920, 1080);
  await navigate({ composition: "integrated", locale: "vi" });
  await setAscent(.6);
  await capture("responsive/desktop-vi-integrated-060.png", "desktop VI integrated / 60%");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await navigate({ composition: "integrated" });
  await capture("responsive/reduced-motion-integrated.png", "reduced motion static composition");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  let nativeWheel;
  if (!stillsOnly) {
    // Genuine browser run: continuously running ambient clock plus native wheel input.
    await navigate({ composition: "integrated", playing: true });
    const range = await evaluate(`(() => {
    const stage = document.querySelector('.cinematic-opening');
    const start = Number(stage.dataset.s01TransitionStart);
    const end = Number(stage.dataset.s01TransitionEnd);
    const total = 2.3 + 1.8 + 2.7 + 2.6;
    return { start, end, pullback80: start + (end - start) * ((2.3 + 1.8 + 2.7 * .8) / total) };
  })()`);
    await evaluate(`window.scrollTo({ top: ${range.pullback80}, behavior: 'instant' })`);
    const liveDirectory = resolve(root, "recordings", "native-wheel-live");
    await mkdir(liveDirectory, { recursive: true });
    const ambientSamples = [];
    for (let index = 0; index < 72; index++) {
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 960, y: 540, deltaX: 0, deltaY: 58 });
      await wait(70);
      ambientSamples.push(await evaluate("document.querySelector('.cinematic-opening')?.dataset.s01AmbientTime"));
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(liveDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "14", "-i", resolve(liveDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", "native-wheel-live.mp4")]);
    nativeWheel = { range, ambientSamples };
  }

  const filteredEvents = events.filter(event => !/favicon|Download the React DevTools/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  await writeFile(resolve(root, stillsOnly ? "browser-evidence-stills.json" : "browser-evidence.json"), JSON.stringify({ records, nativeWheel, events: filteredEvents }, null, 2));
  if (filteredEvents.some(event => event.type === "exception" || event.type.includes("error"))) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
