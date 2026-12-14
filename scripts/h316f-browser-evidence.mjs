import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-f");
const port = 9376;
const stillsOnly = process.argv.includes("--stills-only");
const profile = await mkdtemp(join(tmpdir(), "h316f-evidence-"));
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
  const makeUrl = ({ framing = "baseline", locale = "en" } = {}) => {
    const url = new URL(`http://localhost:3000/${locale}`);
    const params = {
      cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
      s01Hud: "rich", s01Motion: "ascent", s01PullbackPacing: "deliberate", s01AscentVariant: "cinematic",
      s01AirborneComposition: "integrated", s01AirborneFraming: framing, s01SpectralMaterial: "iridescent",
      s01Aura: "cinematic", s01AscentDebug: "1", s01MotionState: "paused", s01Time: "3.7",
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    return url.toString();
  };
  const navigate = async options => {
    await send("Page.navigate", { url: makeUrl(options) });
    for (let attempt = 0; attempt < 240; attempt++) {
      if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
      if (attempt === 239) throw new Error("Timed out waiting for framing canvas");
      await wait(100);
    }
    await evaluate(`(() => {
      const style = document.createElement('style');
      style.dataset.evidence = 'h316f';
      style.textContent = '.s01-motion-controls,.s01-transition-diagnostic,.s01-animation-study,.s01-animation-study-stamp{display:none!important}';
      document.head.append(style);
    })()`);
    await wait(260);
  };
  const setViewport = async (width, height, mobile = false) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await wait(100);
  };
  const setRange = async (selector, value, datasetKey) => {
    await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('Missing progress control: ' + ${JSON.stringify(selector)});
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 60; attempt++) {
      const actual = Number(await evaluate(`document.querySelector('canvas')?.dataset[${JSON.stringify(datasetKey)}] ?? -1`));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(100);
  };
  const setAscent = value => setRange('[data-ascent-control="progress"]', value, "s01AscentProgress");
  const setPullback = value => setRange('[data-pullback-control="progress"]', value, "s01PullbackProgress");
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const stage = document.querySelector('.cinematic-opening');
    const data = {};
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) {
      if (key.startsWith('s01Ascent') || key === 's01AirborneFraming' || ['s01Camera','s01Target','s01Fov','s01RootPosition','s01RootRotation'].includes(key)) data['canvas:' + key] = value;
    }
    for (const [key, value] of Object.entries(stage?.dataset ?? {})) if (key.startsWith('s01Airborne') || key.startsWith('s01Ascent')) data['stage:' + key] = value;
    return data;
  })()`);
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };
  const recordTrajectory = async (framing, reverse = false) => {
    await navigate({ framing });
    const slug = `${framing}-${reverse ? "reverse" : "pullback-to-ascent"}`;
    const directory = resolve(root, "recordings", slug);
    await mkdir(directory, { recursive: true });
    const frameCount = 80;
    for (let index = 0; index < frameCount; index++) {
      const t = index / (frameCount - 1);
      if (!reverse) {
        if (t < .22) {
          await setAscent(0);
          await setPullback(.78 + t / .22 * .22);
        } else {
          await setPullback(1);
          await setAscent((t - .22) / .78);
        }
      } else {
        await setPullback(1);
        await setAscent(1 - t);
      }
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      await writeFile(resolve(directory, `${String(index).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
    ffmpeg(["-framerate", "15", "-i", resolve(directory, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "recordings", `${slug}.mp4`)]);
  };

  await setViewport(1920, 1080);
  const framings = ["baseline", "immersive", "monumental"];
  for (const framing of framings) {
    await navigate({ framing });
    for (const progress of [0, .15, .4, .6, .85, 1]) {
      await setAscent(progress);
      await capture(`landmarks/${framing}-${String(Math.round(progress * 100)).padStart(3, "0")}.png`, `${framing} / ${Math.round(progress * 100)}%`);
    }
  }
  ffmpeg([
    "-i", resolve(root, "landmarks/baseline-100.png"), "-i", resolve(root, "landmarks/immersive-100.png"), "-i", resolve(root, "landmarks/monumental-100.png"),
    "-filter_complex", "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]hstack=inputs=3[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-baseline-immersive-monumental.png"),
  ]);
  ffmpeg([
    "-i", resolve("artifacts/h3-1-6-e/reference-analysis/frame_9_533.png"),
    "-i", resolve(root, "landmarks/baseline-100.png"), "-i", resolve(root, "landmarks/immersive-100.png"), "-i", resolve(root, "landmarks/monumental-100.png"),
    "-filter_complex", "[0:v]scale=480:270[a];[1:v]scale=480:270[b];[2:v]scale=480:270[c];[3:v]scale=480:270[d];[a][b][c][d]hstack=inputs=4[v]", "-map", "[v]", "-frames:v", "1",
    resolve(root, "comparison-reference-baseline-immersive-monumental.png"),
  ]);

  await setViewport(390, 844, true);
  for (const locale of ["en", "vi"]) {
    for (const framing of ["immersive", "monumental"]) {
      await navigate({ framing, locale });
      await setAscent(1);
      await capture(`responsive/mobile-${locale}-${framing}.png`, `mobile ${locale.toUpperCase()} ${framing}`);
    }
  }

  await setViewport(1920, 1080);
  const continuity = [];
  await navigate({ framing: "monumental" });
  for (const progress of [0, .001, .15, .4, .85, 1, .4, .001, 0, 1]) {
    await setAscent(progress);
    continuity.push({ progress, diagnostics: await readDiagnostics() });
  }

  const serverHtml = await fetch("http://localhost:3000/en").then(response => response.text());
  const devIssueAudit = await evaluate(`(() => {
    const portal = document.querySelector('nextjs-portal');
    const visibleText = portal?.shadowRoot
      ? Array.from(portal.shadowRoot.querySelectorAll('*'))
        .map(element => element instanceof HTMLElement ? element.innerText.trim() : '')
        .filter(Boolean)
        .sort((left, right) => right.length - left.length)[0] ?? ''
      : portal instanceof HTMLElement ? portal.innerText.trim() : '';
    return {
      htmlAttribute: document.documentElement.getAttribute('cz-shortcut-listen'),
      bodyAttribute: document.body.getAttribute('cz-shortcut-listen'),
      portalPresent: Boolean(portal),
      overlayReportsHydrationError: /hydrated but some attributes|hydration error/i.test(visibleText),
      overlayVisibleText: visibleText.slice(0, 1200),
    };
  })()`);
  devIssueAudit.serverHtmlContainsShortcutAttribute = serverHtml.includes("cz-shortcut-listen");

  if (!stillsOnly) {
    await recordTrajectory("immersive");
    await recordTrajectory("monumental");
    await recordTrajectory("monumental", true);
  }

  const filteredEvents = events.filter(event => !/favicon|Download the React DevTools|WebGL: INVALID_OPERATION: readPixels/i.test(`${event.text ?? ""} ${event.url ?? ""}`));
  await writeFile(resolve(root, "browser-evidence.json"), JSON.stringify({ records, continuity, devIssueAudit, events: filteredEvents }, null, 2));
  if (filteredEvents.some(event => event.type === "exception" || event.type.includes("error"))) process.exitCode = 1;
  socket.close();
} finally {
  browser.kill();
}
