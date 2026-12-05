import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = resolve("artifacts/h3-1-6-b/recordings");
const port = 9353;
const profile = await mkdtemp(join(tmpdir(), "h316b-boundary-"));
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
  if (result.status !== 0) throw new Error("ffmpeg failed");
}

try {
  await json(`http://127.0.0.1:${port}/json/version`);
  const url = new URL("http://localhost:3000/en");
  for (const [key, value] of Object.entries({
    cinematicS01: "diagnostic", s01Background: "dense", s01Stripe: "precision", s01Identity: "precision",
    s01Hud: "rich", s01Pose: "dormant", s01Motion: "ascent", s01PullbackPacing: "deliberate",
    s01AscentVariant: "cinematic", s01MotionState: "paused", s01Time: "3.7",
  })) url.searchParams.set(key, value);
  const target = await json(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url.toString())}`, { method: "PUT" });
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener("open", resolvePromise, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const handlers = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  await Promise.all([send("Runtime.enable"), send("Page.enable")]);
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: url.toString() });
  for (let attempt = 0; attempt < 180; attempt++) {
    if (await evaluate("document.querySelector('canvas')?.classList.contains('is-ready') === true")) break;
    if (attempt === 179) throw new Error("Timed out waiting for ascent canvas");
    await wait(100);
  }
  await wait(300);
  const setControl = async (selector, value, datasetKey) => {
    await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('Missing control');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, ${JSON.stringify(String(value))});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    for (let attempt = 0; attempt < 30; attempt++) {
      const actual = Number(await evaluate(`document.querySelector('canvas')?.dataset.${datasetKey} ?? -1`));
      if (Math.abs(actual - value) < .002) break;
      await wait(40);
    }
    await wait(70);
  };
  const setPullback = value => setControl('[data-pullback-control="progress"]', value, "s01PullbackProgress");
  const setAscent = value => setControl('[data-ascent-control="progress"]', value, "s01AscentProgress");
  const capture = async (directory, index) => {
    const path = resolve(root, directory, `${String(index).padStart(4, "0")}.png`);
    await mkdir(resolve(path, ".."), { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path, Buffer.from(shot.data, "base64"));
  };

  for (let index = 0; index < 49; index++) {
    if (index <= 23) {
      await setAscent(0);
      await setPullback(.72 + .28 * index / 23);
    } else {
      await setPullback(1);
      await setAscent(.3 * (index - 24) / 24);
    }
    await capture("pullback-to-ascent", index);
  }
  ffmpeg(["-framerate", "12", "-i", resolve(root, "pullback-to-ascent/%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "pullback-to-ascent.mp4")]);

  const anchors = [0, .12, .025, .18, .05, .24, 0, .15, 0];
  let frame = 0;
  for (let segment = 0; segment < anchors.length - 1; segment++) {
    for (let step = 0; step < 6; step++) {
      const local = step / 6;
      await setAscent(anchors[segment] + (anchors[segment + 1] - anchors[segment]) * local);
      await capture("boundary-direction-changes", frame++);
    }
  }
  await setAscent(anchors.at(-1));
  await capture("boundary-direction-changes", frame);
  ffmpeg(["-framerate", "12", "-i", resolve(root, "boundary-direction-changes/%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", resolve(root, "boundary-direction-changes.mp4")]);
  socket.close();
} finally {
  browser.kill();
}
