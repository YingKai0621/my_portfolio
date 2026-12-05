import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-b");
const port = 9352;
const profile = await mkdtemp(join(tmpdir(), "h316b-browser-"));
await mkdir(root, { recursive: true });
const browser = spawn(chrome, [
  "--headless=new", "--disable-extensions", "--use-angle=swiftshader", "--enable-webgl", "--enable-unsafe-swiftshader",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore", windowsHide: true });

const wait = ms => new Promise(resolvePromise => setTimeout(resolvePromise, ms));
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
  const makeUrl = ({ variant = "cinematic", debug = false, view = "approved", time = 3.7 } = {}) => {
    const url = new URL("http://localhost:3000/en");
    const params = {
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Pose: "dormant", s01Motion: "ascent", s01PullbackPacing: "deliberate",
      s01AscentVariant: variant, s01AscentView: view, s01MotionState: "paused", s01Time: String(time),
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    if (debug) url.searchParams.set("s01AscentDebug", "1");
    return url.toString();
  };
  const navigate = async options => {
    await send("Page.navigate", { url: makeUrl(options) });
    for (let attempt = 0; attempt < 180; attempt++) {
      if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
      if (attempt === 179) throw new Error("Timed out waiting for ascent canvas");
      await wait(100);
    }
    await wait(350);
  };
  const setAscent = async value => {
    await evaluate(`(() => {
      const element = document.querySelector('[data-ascent-control="progress"]');
      if (!element) throw new Error('Missing ascent progress control');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 30; attempt++) {
      const actual = Number(await evaluate("document.querySelector('canvas')?.dataset.s01AscentProgress ?? -1"));
      if (Math.abs(actual - value) < .002) break;
      await wait(50);
    }
    await wait(90);
  };
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const stage = document.querySelector('.cinematic-opening');
    const pick = {};
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) {
      if (key.startsWith('s01Ascent') || key.startsWith('s01Camera') || key.startsWith('s01Target') || key.startsWith('s01Root')) pick[key] = value;
    }
    for (const [key, value] of Object.entries(stage?.dataset ?? {})) if (key.startsWith('s01Ascent') || key === 's01PullbackGlobal') pick['stage:' + key] = value;
    return pick;
  })()`);
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };

  await setViewport(1440, 900);
  const landmarks = [0, .15, .25, .4, .6, .85, 1];
  for (const variant of ["restrained", "cinematic"]) {
    await navigate({ variant });
    for (const progress of landmarks) {
      await setAscent(progress);
      await capture(`landmarks/${variant}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${variant} / ${(progress * 100).toFixed(0)}%`);
    }
    const sequenceRoot = resolve(root, `recordings/${variant}`);
    await mkdir(sequenceRoot, { recursive: true });
    for (let index = 0; index < 49; index++) {
      const progress = index / 48;
      await setAscent(progress);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(sequenceRoot, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "12", "-i", resolve(sequenceRoot, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, `recordings/${variant}-forward.mp4`)]);
  }

  await navigate({ variant: "cinematic" });
  const reverseRoot = resolve(root, "recordings/cinematic-reverse");
  await mkdir(reverseRoot, { recursive: true });
  for (let index = 0; index < 25; index++) {
    await setAscent(1 - index / 24);
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(resolve(reverseRoot, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
  }
  ffmpeg(["-framerate", "12", "-i", resolve(reverseRoot, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings/cinematic-reverse.mp4")]);

  for (const time of [0, 3.7, 9.1]) {
    await navigate({ variant: "cinematic", time });
    for (const progress of [0, .15]) {
      await setAscent(progress);
      await capture(`boundary/ambient-${String(time).replace(".", "-")}-ascent-${String(progress).replace(".", "-")}.png`, `ambient ${time}s / ascent ${progress}`);
    }
  }

  for (const view of ["front", "side"]) {
    await navigate({ variant: "cinematic", debug: true, view });
    await evaluate("document.querySelector('.s01-transition-diagnostic')?.style.setProperty('display','none','important')");
    for (const progress of [0, .4, 1]) {
      await setAscent(progress);
      await capture(`diagnostic-views/${view}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${view} / ${(progress * 100).toFixed(0)}%`);
    }
  }

  await setViewport(390, 844, true);
  await navigate({ variant: "cinematic" });
  for (const progress of [0, .4, 1]) {
    await setAscent(progress);
    await capture(`responsive/mobile-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `mobile / ${(progress * 100).toFixed(0)}%`);
  }
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await navigate({ variant: "cinematic" });
  await capture("responsive/reduced-motion.png", "reduced motion static endpoint");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  ffmpeg([
    "-i", resolve(root, "landmarks/restrained-060.png"), "-i", resolve(root, "landmarks/cinematic-060.png"),
    "-filter_complex", "[0:v]scale=720:450[a];[1:v]scale=720:450[b];[a][b]hstack=inputs=2[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-restrained-cinematic.png"),
  ]);
  const filteredEvents = events.filter(event => !/favicon|Download the React DevTools/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  await writeFile(resolve(root, "browser-evidence.json"), JSON.stringify({ records, events: filteredEvents }, null, 2));
  if (filteredEvents.some(event => event.type === "exception" || event.type.includes("error"))) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
