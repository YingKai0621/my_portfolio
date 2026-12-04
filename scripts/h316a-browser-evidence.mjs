import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const quick = process.argv.includes("--quick");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-a");
const port = 9351;
const profile = await mkdtemp(join(tmpdir(), "h316a-browser-"));
await mkdir(root, { recursive: true });
const browser = spawn(chrome, [
  "--headless=new",
  "--disable-extensions",
  "--use-angle=swiftshader",
  "--enable-webgl",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "about:blank",
], { stdio: "ignore", windowsHide: true });

const wait = (ms) => new Promise(resolvePromise => setTimeout(resolvePromise, ms));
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
  const base = new URL("http://localhost:3000/en");
  for (const [key, value] of Object.entries({
    cinematicS01: "diagnostic",
    s01AnimationStudy: "1",
    s01StudyClean: "1",
    s01Material: "spectral",
  })) base.searchParams.set(key, value);
  const target = await json(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(base.toString())}`, { method: "PUT" });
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
      const { resolve: resolvePending, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message)); else resolvePending(message.result);
    } else if (message.method === "Runtime.exceptionThrown") events.push({ type: "exception", text: message.params.exceptionDetails.text });
    else if (message.method === "Runtime.consoleAPICalled") events.push({ type: `console:${message.params.type}`, text: message.params.args.map(arg => arg.value ?? arg.description ?? "").join(" ") });
    else if (message.method === "Log.entryAdded") events.push({ type: `log:${message.params.entry.level}`, text: message.params.entry.text, url: message.params.entry.url });
  });
  const send = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  await Promise.all([send("Runtime.enable"), send("Log.enable"), send("Page.enable")]);
  const setViewport = async (width, height) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await wait(120);
  };
  await setViewport(1440, 900);
  await send("Page.navigate", { url: base.toString() });
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
    if (attempt === 149) throw new Error("Timed out waiting for animation-study canvas");
    await wait(100);
  }

  const setControl = async (name, value) => {
    await evaluate(`(() => {
      const element = document.querySelector('[data-study-control="${name}"]');
      if (!element) throw new Error('Missing study control: ${name}');
      if (element.type === 'checkbox') {
        if (element.checked !== ${Boolean(value)}) element.click();
      } else {
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
        setter?.call(element, ${JSON.stringify(String(value))});
        element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`);
    await wait(90);
  };
  const readDiagnostics = () => evaluate(`(() => {
    const canvas = document.querySelector('canvas');
    const pick = {};
    for (const [key, value] of Object.entries(canvas?.dataset ?? {})) if (key.startsWith('animationStudy') || key.startsWith('s01Camera') || key.startsWith('s01Target')) pick[key] = value;
    return pick;
  })()`);
  const records = [];
  const capture = async (relative, label) => {
    const path = resolve(root, relative);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
    records.push({ file: relative.replaceAll("\\", "/"), label, diagnostics: await readDiagnostics() });
  };

  await setControl("mode", "candidate");
  await setControl("candidate", "A");
  await setControl("progress", .5);
  await setControl("camera", "approved");
  await setControl("root", quick);
  await capture("diagnostics/quick-candidate-a-mid.png", `Candidate A midpoint / approved camera / ${quick ? "normalized" : "raw"} root`);

  if (!quick) {
    const durations = { idle: 1.833333373, power_on: 2.666666746, build: 7.333333492, descent: 4.400000095 };
    await setViewport(960, 1080);
    for (const [clip, duration] of Object.entries(durations)) {
      await setControl("mode", "clip");
      await setControl("clip", clip);
      await setControl("camera", "three-quarter");
      await setControl("root", true);
      for (let index = 0; index <= 10; index++) {
        await setControl("normalized", index / 10);
        await capture(`contact-sheets/${clip}/${String(index).padStart(2, "0")}.png`, `${clip} ${(index * 10).toFixed(0)}% ${(duration * index / 10).toFixed(3)}s`);
      }
      ffmpeg(["-framerate", "1", "-i", resolve(root, `contact-sheets/${clip}/%02d.png`), "-vf", "scale=480:540,tile=4x3:padding=4:margin=4:color=0x0B1013", "-frames:v", "1", resolve(root, `contact-sheets/${clip}-contact-sheet.png`)]);
    }

    const views = ["approved", "front", "side", "three-quarter"];
    const comparisonEntries = [{ kind: "clip", id: "idle", progress: .48 / durations.idle }, ...["A", "B", "C"].map(id => ({ kind: "candidate", id, progress: 1 }))];
    for (const view of views) {
      for (let index = 0; index < comparisonEntries.length; index++) {
        const entry = comparisonEntries[index];
        await setControl("camera", view);
        await setControl("root", true);
        if (entry.kind === "clip") {
          await setControl("mode", "clip");
          await setControl("clip", "idle");
          await setControl("normalized", entry.progress);
        } else {
          await setControl("mode", "candidate");
          await setControl("candidate", entry.id);
          await setControl("progress", 1);
        }
        await capture(`comparisons/${view}/${String(index).padStart(2, "0")}.png`, `${view} · ${entry.kind === "clip" ? "idle@0.48" : `candidate ${entry.id}`}`);
      }
      ffmpeg(["-framerate", "1", "-i", resolve(root, `comparisons/${view}/%02d.png`), "-vf", "scale=480:540,tile=4x1:padding=5:margin=5:color=0x0B1013", "-frames:v", "1", resolve(root, `comparisons/${view}-idle-a-b-c.png`)]);
    }

    await setViewport(960, 600);
    const sequence = async ({ directory, frames = 61, apply, reverse = false }) => {
      const sequenceRoot = resolve(root, directory);
      await mkdir(sequenceRoot, { recursive: true });
      for (let index = 0; index < frames; index++) {
        const fraction = index / (frames - 1);
        await apply(reverse ? 1 - fraction : fraction);
        await capture(`${directory}/${String(index).padStart(4, "0")}.png`, `${directory} ${fraction.toFixed(3)}`);
      }
      ffmpeg(["-framerate", "12", "-i", resolve(sequenceRoot, "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, `${directory}.mp4`)]);
    };
    for (const candidate of ["A", "B", "C"]) {
      await setControl("mode", "candidate");
      await setControl("candidate", candidate);
      await setControl("camera", "approved");
      await setControl("root", true);
      await sequence({ directory: `transitions/candidate-${candidate.toLowerCase()}-forward`, apply: value => setControl("progress", value) });
      await sequence({ directory: `transitions/candidate-${candidate.toLowerCase()}-reverse`, apply: value => setControl("progress", value), reverse: true });
    }
    for (const clip of ["power_on", "build"]) {
      await setControl("mode", "clip");
      await setControl("clip", clip);
      await setControl("camera", "three-quarter");
      await setControl("root", true);
      await sequence({ directory: `native/${clip}-normalized`, apply: value => setControl("normalized", value) });
      await setControl("camera", "approved");
      await setControl("root", false);
      await sequence({ directory: `root-motion/${clip}-raw`, apply: value => setControl("normalized", value) });
    }
    ffmpeg([
      "-i", resolve(root, "transitions/candidate-a-forward.mp4"),
      "-i", resolve(root, "transitions/candidate-b-forward.mp4"),
      "-i", resolve(root, "transitions/candidate-c-forward.mp4"),
      "-filter_complex", "[0:v]scale=480:300[a];[1:v]scale=480:300[b];[2:v]scale=480:300[c];[a][b][c]hstack=inputs=3[v]",
      "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      resolve(root, "transitions/candidate-comparison.mp4"),
    ]);
  }

  await writeFile(resolve(root, quick ? "diagnostics/browser-quick.json" : "browser-evidence.json"), JSON.stringify({ records, events }, null, 2));
  socket.close();
} finally {
  browser.kill();
}
