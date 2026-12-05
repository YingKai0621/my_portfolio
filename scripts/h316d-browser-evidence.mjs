import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-d");
const stillsOnly = process.argv.includes("--stills-only");
const port = 9374;
const profile = await mkdtemp(join(tmpdir(), "h316d-evidence-"));
const wait = milliseconds => new Promise(resolvePromise => setTimeout(resolvePromise, milliseconds));
const browser = spawn(chrome, [
  "--headless=new", "--disable-extensions", "--enable-webgl",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore", windowsHide: true });

async function json(url, init) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.ok) return response.json();
    } catch {}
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
      if (message.error) handlers.reject(new Error(message.error.message));
      else handlers.resolve(message.result);
    } else if (message.method === "Runtime.exceptionThrown") {
      events.push({ type: "exception", text: message.params.exceptionDetails.text });
    } else if (message.method === "Runtime.consoleAPICalled") {
      events.push({ type: `console:${message.params.type}`, text: message.params.args.map(argument => argument.value ?? argument.description ?? "").join(" ") });
    } else if (message.method === "Log.entryAdded") {
      events.push({ type: `log:${message.params.entry.level}`, text: message.params.entry.text, url: message.params.entry.url });
    }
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
  const makeUrl = ({ variant = "baseline", locale = "en", playing = false, view = "approved", composition = "integrated" } = {}) => {
    const url = new URL(`http://localhost:3000/${locale}`);
    const params = {
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Pose: "dormant", s01Motion: "ascent", s01PullbackPacing: "deliberate",
      s01AscentVariant: "cinematic", s01AirborneComposition: composition, s01SpectralMaterial: variant,
      s01SpectralDebug: "1", s01AscentView: view,
      s01MotionState: playing ? "playing" : "paused", s01Time: "3.7",
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    if (playing) url.searchParams.set("s01RuntimeAudit", "1");
    return url.toString();
  };
  const navigate = async options => {
    await send("Page.navigate", { url: makeUrl(options) });
    for (let attempt = 0; attempt < 240; attempt++) {
      if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
      if (attempt === 239) throw new Error("Timed out waiting for spectral canvas");
      await wait(100);
    }
    await evaluate(`(() => {
      const style = document.createElement('style');
      style.dataset.evidence = 'h316d';
      style.textContent = '.s01-motion-controls,.s01-transition-diagnostic,.s01-animation-study,.s01-animation-study-stamp{display:none!important}';
      document.head.append(style);
    })()`);
    await wait(320);
  };
  const setRange = async (selector, value, datasetKey) => {
    await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('Missing progress control: ' + ${JSON.stringify(selector)});
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 50; attempt++) {
      const actual = Number(await evaluate(`document.querySelector('canvas')?.dataset[${JSON.stringify(datasetKey)}] ?? -1`));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(110);
  };
  const setAscent = value => setRange('[data-ascent-control="progress"]', value, "s01AscentProgress");
  const setPullback = value => setRange('[data-pullback-control="progress"]', value, "s01PullbackProgress");
  const setAwakening = value => setRange('[data-awakening-control="progress"]', value, "s01AwakeningProgress");
  const setTransition = value => setRange('[data-transition-control="progress"]', value, "s01TransitionProgress");
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const stage = document.querySelector('.cinematic-opening');
    const story = document.querySelector('.s01-pullback-story');
    const graphics = document.querySelector('.s01-pullback-graphics');
    const data = { story: story ? { opacity: getComputedStyle(story).opacity, visibility: getComputedStyle(story).visibility, transform: getComputedStyle(story).transform, ariaHidden: story.getAttribute('aria-hidden'), inert: story.inert } : null, graphics: graphics ? { opacity: getComputedStyle(graphics).opacity, visibility: getComputedStyle(graphics).visibility, transform: getComputedStyle(graphics).transform } : null };
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) if (key.startsWith('s01Spectral') || key.startsWith('s01Ascent') || key === 's01Renderer' || key === 's01RendererHardware') data['canvas:' + key] = value;
    for (const [key, value] of Object.entries(stage?.dataset ?? {})) if (key.startsWith('s01Airborne') || key.startsWith('s01Pullback') || key.startsWith('s01Ascent')) data['stage:' + key] = value;
    return data;
  })()`);
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };
  const record = async (variant, direction = "forward") => {
    await navigate({ variant });
    const directory = resolve(root, "recordings", `${variant}-${direction}`);
    await mkdir(directory, { recursive: true });
    const count = 57;
    for (let index = 0; index < count; index++) {
      const normalized = index / (count - 1);
      await setAscent(direction === "reverse" ? 1 - normalized : normalized);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "14", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${variant}-${direction}.mp4`)]);
  };
  const recordNativeCombinedSequence = async () => {
    await navigate({ variant: "iridescent", playing: true });
    const directory = resolve(root, "recordings", "native-scroll-full-sequence");
    await mkdir(directory, { recursive: true });
    const geometry = await evaluate(`(() => {
      const stage = document.querySelector('.cinematic-opening');
      const start = Number(stage?.dataset.s01TransitionStart);
      const end = Number(stage?.dataset.s01TransitionEnd);
      return { start, end, distance: Math.max(1, end - start) };
    })()`);
    await evaluate(`window.scrollTo({ top: ${geometry.start}, behavior: 'instant' })`);
    await wait(240);
    const frameCount = 112;
    const movementFrames = 96;
    const deltaY = geometry.distance / movementFrames;
    const samples = [];
    for (let index = 0; index < frameCount; index++) {
      if (index >= 8 && index < 8 + movementFrames) {
        await send("Input.dispatchMouseEvent", {
          type: "mouseWheel", x: 960, y: 540, deltaX: 0, deltaY,
        });
      }
      await wait(58);
      if (index % 12 === 0 || index === frameCount - 1) {
        samples.push({ frame: index, scrollY: await evaluate("window.scrollY"), diagnostics: await readDiagnostics() });
      }
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "14", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", "native-scroll-full-sequence.mp4")]);
    return { geometry, deltaY, samples };
  };

  await setViewport(1920, 1080);
  const landmarks = [0, .15, .25, .4, .6, .85, 1];
  for (const variant of ["baseline", "controlled", "iridescent"]) {
    await navigate({ variant });
    for (const progress of landmarks) {
      await setAscent(progress);
      await capture(`landmarks/${variant}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${variant} / ${Math.round(progress * 100)}%`);
    }
  }

  ffmpeg([
    "-i", resolve(root, "landmarks/baseline-100.png"), "-i", resolve(root, "landmarks/controlled-100.png"), "-i", resolve(root, "landmarks/iridescent-100.png"),
    "-filter_complex", "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]hstack=inputs=3[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-baseline-controlled-iridescent.png"),
  ]);
  for (const [name, crop] of [
    ["helmet", "crop=460:360:820:150,scale=460:360"],
    ["shoulder-chest", "crop=760:500:630:220,scale=570:375"],
    ["full-body", "crop=1040:920:440:120,scale=565:500"],
  ]) {
    ffmpeg([
      "-i", resolve(root, "landmarks/baseline-100.png"), "-i", resolve(root, "landmarks/controlled-100.png"), "-i", resolve(root, "landmarks/iridescent-100.png"),
      "-filter_complex", `[0:v]${crop}[a];[1:v]${crop}[b];[2:v]${crop}[c];[a][b][c]hstack=inputs=3[v]`, "-map", "[v]", "-frames:v", "1",
      resolve(root, `comparison-${name}.png`),
    ]);
  }

  for (const variant of ["baseline", "controlled", "iridescent"]) {
    await navigate({ variant, view: "front" });
    await setAscent(1);
    await capture(`diagnostic-views/${variant}-front.png`, `${variant} front diagnostic`);
    await navigate({ variant, view: "side" });
    await setAscent(1);
    await capture(`diagnostic-views/${variant}-side.png`, `${variant} side diagnostic`);
  }

  const compositionRegression = [];
  for (const composition of ["baseline", "editorial", "integrated"]) {
    await navigate({ variant: "baseline", composition });
    for (const [phase, setter, progress] of [
      ["opening", setTransition, 0],
      ["initialization", setTransition, .55],
      ["awakening-start", setAwakening, 0],
      ["awakening-mid", setAwakening, .55],
      ["awakening-end", setAwakening, 1],
      ["early-pullback", setPullback, .25],
      ["pullback-reveal-start", setPullback, .68],
      ["pullback-reveal", setPullback, .8],
      ["pullback-endpoint", setPullback, 1],
    ]) {
      await setter(progress);
      compositionRegression.push({ composition, phase, progress, diagnostics: await readDiagnostics() });
    }
    await setAscent(.01);
    compositionRegression.push({ composition, phase: "early-ascent", progress: .01, diagnostics: await readDiagnostics() });
    await setAscent(0);
    compositionRegression.push({ composition, phase: "reverse-boundary", progress: 0, diagnostics: await readDiagnostics() });
  }

  await setViewport(390, 844, true);
  for (const variant of ["controlled", "iridescent"]) {
    await navigate({ variant });
    await setAscent(1);
    await capture(`responsive/mobile-${variant}-100.png`, `mobile ${variant} / 100%`);
  }
  await navigate({ variant: "iridescent", locale: "vi" });
  await setAscent(.6);
  await capture("responsive/mobile-vi-iridescent-060.png", "mobile VI iridescent / 60%");

  await setViewport(1920, 1080);
  await navigate({ variant: "iridescent", locale: "vi" });
  await setAscent(1);
  await capture("responsive/desktop-vi-iridescent-100.png", "desktop VI iridescent / 100%");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await navigate({ variant: "iridescent" });
  await capture("responsive/reduced-motion-iridescent.png", "reduced motion final material");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  const pacing = {};
  for (const variant of ["baseline", "controlled", "iridescent"]) {
    await navigate({ variant, playing: true });
    await setAscent(1);
    pacing[variant] = await evaluate(`new Promise(resolve => {
      const values = []; let previous = performance.now();
      const step = now => { values.push(now - previous); previous = now; if (values.length < 180) requestAnimationFrame(step); else { const sorted = [...values].sort((a,b)=>a-b); resolve({ mean: values.reduce((a,b)=>a+b,0)/values.length, p95: sorted[Math.floor(sorted.length*.95)], max: Math.max(...values), over50: values.filter(value=>value>50).length }); } };
      requestAnimationFrame(step);
    })`);
  }

  let nativeCombinedSequence = null;
  if (!stillsOnly) {
    await record("controlled");
    await record("iridescent");
    await record("iridescent", "reverse");

    await navigate({ variant: "iridescent", playing: true });
    await setAscent(1);
    const holdDirectory = resolve(root, "recordings", "iridescent-hold");
    await mkdir(holdDirectory, { recursive: true });
    for (let index = 0; index < 48; index++) {
      await wait(80);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(holdDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(holdDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", "iridescent-hold.mp4")]);
    nativeCombinedSequence = await recordNativeCombinedSequence();
  }

  const filteredEvents = events.filter(event => !/favicon|Download the React DevTools|WebGL: INVALID_OPERATION: readPixels/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  await writeFile(resolve(root, stillsOnly ? "browser-evidence-stills.json" : "browser-evidence.json"), JSON.stringify({ records, compositionRegression, pacing, nativeCombinedSequence, events: filteredEvents }, null, 2));
  if (filteredEvents.some(event => event.type === "exception" || event.type.includes("error"))) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
