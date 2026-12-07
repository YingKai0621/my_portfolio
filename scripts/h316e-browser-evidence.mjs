import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-e");
const stillsOnly = process.argv.includes("--stills-only");
const port = 9375;
const profile = await mkdtemp(join(tmpdir(), "h316e-evidence-"));
const wait = milliseconds => new Promise(resolvePromise => setTimeout(resolvePromise, milliseconds));
const browser = spawn(chrome, [
  "--headless=new", "--disable-extensions", "--enable-webgl", "--use-angle=default",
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
    await wait(100);
  };
  const makeUrl = ({ aura = "off", locale = "en", playing = false, view = "approved" } = {}) => {
    const url = new URL(`http://localhost:3000/${locale}`);
    const params = {
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Pose: "dormant", s01Motion: "ascent", s01PullbackPacing: "deliberate",
      s01AscentVariant: "cinematic", s01AirborneComposition: "integrated", s01SpectralMaterial: "iridescent",
      s01SpectralDebug: "1", s01Aura: aura, s01AuraDebug: "1", s01AscentView: view,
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
      if (attempt === 239) throw new Error("Timed out waiting for aura canvas");
      await wait(100);
    }
    await evaluate(`(() => {
      const style = document.createElement('style');
      style.dataset.evidence = 'h316e';
      style.textContent = '.s01-motion-controls,.s01-transition-diagnostic,.s01-animation-study,.s01-animation-study-stamp{display:none!important}';
      document.head.append(style);
    })()`);
    await wait(260);
  };
  const setRange = async (selector, value, datasetKey) => {
    await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('Missing progress control');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 50; attempt++) {
      const actual = Number(await evaluate(`document.querySelector('canvas')?.dataset[${JSON.stringify(datasetKey)}] ?? -1`));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(100);
  };
  const setAscent = value => setRange('[data-ascent-control="progress"]', value, "s01AscentProgress");
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const data = {};
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) {
      if (key.startsWith('s01Aura') || key.startsWith('s01Spectral') || key.startsWith('s01Ascent') || key === 's01Renderer' || key === 's01RendererHardware') data['canvas:' + key] = value;
    }
    return data;
  })()`);
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };
  const record = async (aura, direction = "forward") => {
    await navigate({ aura });
    const directory = resolve(root, "recordings", `${aura}-${direction}`);
    await mkdir(directory, { recursive: true });
    const frameCount = 65;
    for (let index = 0; index < frameCount; index++) {
      const normalized = index / (frameCount - 1);
      await setAscent(direction === "reverse" ? 1 - normalized : normalized);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "15", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${aura}-${direction}.mp4`)]);
  };

  await setViewport(1920, 1080);
  const landmarks = [0, .15, .25, .4, .6, .85, 1];
  for (const aura of ["off", "controlled", "cinematic"]) {
    await navigate({ aura });
    for (const progress of landmarks) {
      await setAscent(progress);
      await capture(`landmarks/${aura}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${aura} / ${Math.round(progress * 100)}%`);
    }
  }

  ffmpeg([
    "-i", resolve(root, "landmarks/off-100.png"), "-i", resolve(root, "landmarks/controlled-100.png"), "-i", resolve(root, "landmarks/cinematic-100.png"),
    "-filter_complex", "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]hstack=inputs=3[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-off-controlled-cinematic.png"),
  ]);
  for (const [name, crop] of [
    ["helmet-shoulder", "crop=760:470:580:120,scale=570:353"],
    ["full-body", "crop=1040:920:440:120,scale=565:500"],
  ]) {
    ffmpeg([
      "-i", resolve(root, "landmarks/off-100.png"), "-i", resolve(root, "landmarks/controlled-100.png"), "-i", resolve(root, "landmarks/cinematic-100.png"),
      "-filter_complex", `[0:v]${crop}[a];[1:v]${crop}[b];[2:v]${crop}[c];[a][b][c]hstack=inputs=3[v]`, "-map", "[v]", "-frames:v", "1",
      resolve(root, `comparison-${name}.png`),
    ]);
  }

  for (const view of ["front", "side", "approved"]) {
    await navigate({ aura: "cinematic", view });
    await setAscent(1);
    await capture(`diagnostic-views/cinematic-${view === "approved" ? "three-quarter" : view}.png`, `cinematic ${view} diagnostic`);
  }

  await setViewport(390, 844, true);
  for (const aura of ["controlled", "cinematic"]) {
    await navigate({ aura });
    await setAscent(1);
    await capture(`responsive/mobile-en-${aura}.png`, `mobile EN ${aura}`);
  }
  await navigate({ aura: "cinematic", locale: "vi" });
  await setAscent(1);
  await capture("responsive/mobile-vi-cinematic.png", "mobile VI cinematic");

  await setViewport(1920, 1080);
  await navigate({ aura: "cinematic", locale: "vi" });
  await setAscent(1);
  await capture("responsive/desktop-vi-cinematic.png", "desktop VI cinematic");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await navigate({ aura: "cinematic" });
  await setAscent(1);
  await capture("responsive/reduced-motion-cinematic.png", "reduced motion cinematic");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  const continuity = [];
  await navigate({ aura: "cinematic" });
  for (const progress of [.149, .151, .4, .85, .4, .151, .149, .85]) {
    await setAscent(progress);
    continuity.push({ progress, diagnostics: await readDiagnostics() });
  }

  const pacing = {};
  for (const aura of ["off", "controlled", "cinematic"]) {
    await navigate({ aura, playing: true });
    await setAscent(1);
    pacing[aura] = await evaluate(`new Promise(resolve => {
      const values = []; let previous = performance.now();
      const step = now => { values.push(now - previous); previous = now; if (values.length < 180) requestAnimationFrame(step); else { const sorted = [...values].sort((a,b)=>a-b); resolve({ mean: values.reduce((a,b)=>a+b,0)/values.length, p50: sorted[Math.floor(sorted.length*.5)], p95: sorted[Math.floor(sorted.length*.95)], max: Math.max(...values), over50: values.filter(value=>value>50).length }); } };
      requestAnimationFrame(step);
    })`);
  }

  if (!stillsOnly) {
    await record("controlled");
    await record("cinematic");
    await record("cinematic", "reverse");
    await navigate({ aura: "cinematic", playing: true });
    await setAscent(1);
    const directory = resolve(root, "recordings", "cinematic-hold");
    await mkdir(directory, { recursive: true });
    for (let index = 0; index < 48; index++) {
      await wait(75);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", resolve(root, "recordings", "cinematic-hold.mp4")]);

    await navigate({ aura: "cinematic", playing: true });
    const nativeDirectory = resolve(root, "recordings", "native-scroll-full-sequence");
    await mkdir(nativeDirectory, { recursive: true });
    await evaluate("window.scrollTo({top:0,behavior:'instant'})");
    const maxScroll = await evaluate("document.documentElement.scrollHeight - innerHeight");
    for (let index = 0; index < 120; index++) {
      if (index >= 6 && index < 110) await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 960, y: 540, deltaX: 0, deltaY: maxScroll / 104 });
      await wait(55);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(nativeDirectory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "15", "-i", resolve(nativeDirectory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", resolve(root, "recordings", "native-scroll-full-sequence.mp4")]);
  }

  const filteredEvents = events.filter(event => !/favicon|Download the React DevTools|WebGL: INVALID_OPERATION: readPixels/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  await writeFile(resolve(root, stillsOnly ? "browser-evidence-stills.json" : "browser-evidence.json"), JSON.stringify({ records, pacing, continuity, events: filteredEvents }, null, 2));
  if (filteredEvents.some(event => event.type === "exception" || event.type.includes("error"))) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
