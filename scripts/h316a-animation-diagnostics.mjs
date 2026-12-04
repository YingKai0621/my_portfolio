import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import {
  AnimationClip,
  AnimationMixer,
  Bone,
  Group,
  Quaternion,
  QuaternionKeyframeTrack,
  Vector3,
  VectorKeyframeTrack,
} from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./cinematic-shot-plan" && context.parentURL?.endsWith("/cinematic-animation.ts")) {
      return nextResolve("./cinematic-shot-plan.ts", context);
    }
    if (specifier === "./cinematic-animation-study" && context.parentURL?.endsWith("/cinematic-animation.ts")) {
      return nextResolve("./cinematic-animation-study.ts", context);
    }
    if (specifier === "./manifest" && context.parentURL?.endsWith("/cinematic-animation-study.ts")) {
      return nextResolve("./manifest.ts", context);
    }
    return nextResolve(specifier, context);
  },
});

const buffer = readFileSync(new URL("../public/assets/provisional/mecha-full.glb", import.meta.url));
const jsonLength = buffer.readUInt32LE(12);
const gltf = JSON.parse(buffer.subarray(20, 20 + jsonLength).toString("utf8"));
const binaryStart = 28 + jsonLength;
await MeshoptDecoder.ready;
const decodedViews = new Map();

function decodeView(index) {
  if (decodedViews.has(index)) return decodedViews.get(index);
  const view = gltf.bufferViews[index];
  const extension = view.extensions?.EXT_meshopt_compression;
  let result;
  if (extension) {
    const source = buffer.subarray(binaryStart + extension.byteOffset, binaryStart + extension.byteOffset + extension.byteLength);
    result = new Uint8Array(extension.count * extension.byteStride);
    MeshoptDecoder.decodeGltfBuffer(result, extension.count, extension.byteStride, source, extension.mode, extension.filter);
  } else {
    result = buffer.subarray(binaryStart + (view.byteOffset ?? 0), binaryStart + (view.byteOffset ?? 0) + view.byteLength);
  }
  decodedViews.set(index, result);
  return result;
}

function accessorValues(index) {
  const accessor = gltf.accessors[index];
  if (accessor.componentType !== 5126) throw new Error(`Accessor ${index} is not FLOAT`);
  const size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[accessor.type];
  const view = decodeView(accessor.bufferView);
  const offset = (accessor.byteOffset ?? 0) + view.byteOffset;
  const stride = gltf.bufferViews[accessor.bufferView].byteStride ?? size * 4;
  const values = new Float32Array(accessor.count * size);
  const data = new DataView(view.buffer);
  for (let index = 0; index < accessor.count; index++) {
    for (let component = 0; component < size; component++) {
      values[index * size + component] = data.getFloat32(offset + index * stride + component * 4, true);
    }
  }
  return values;
}

const bones = gltf.nodes.map((node) => {
  const bone = new Bone();
  bone.name = node.name ?? "";
  if (node.translation) bone.position.fromArray(node.translation);
  if (node.rotation) bone.quaternion.fromArray(node.rotation);
  if (node.scale) bone.scale.fromArray(node.scale);
  return bone;
});
gltf.nodes.forEach((node, index) => node.children?.forEach((child) => bones[index].add(bones[child])));
const parented = new Set(gltf.nodes.flatMap((node) => node.children ?? []));
const rigRoot = new Group();
for (let index = 0; index < bones.length; index++) if (!parented.has(index)) rigRoot.add(bones[index]);
rigRoot.updateMatrixWorld(true);

const clips = Object.fromEntries(gltf.animations.map((animation) => {
  const tracks = animation.channels.map((channel) => {
    const sampler = animation.samplers[channel.sampler];
    if (sampler.interpolation && sampler.interpolation !== "LINEAR") throw new Error(`Unsupported interpolation ${sampler.interpolation}`);
    const name = gltf.nodes[channel.target.node]?.name;
    const times = accessorValues(sampler.input);
    const values = accessorValues(sampler.output);
    if (channel.target.path === "rotation") return new QuaternionKeyframeTrack(`${name}.quaternion`, times, values);
    if (channel.target.path === "translation") return new VectorKeyframeTrack(`${name}.position`, times, values);
    if (channel.target.path === "scale") return new VectorKeyframeTrack(`${name}.scale`, times, values);
    throw new Error(`Unsupported channel ${channel.target.path}`);
  });
  return [animation.name, new AnimationClip(animation.name, -1, tracks)];
}));

const inventory = gltf.animations.map((animation) => {
  const channels = animation.channels.map((channel) => ({
    bone: gltf.nodes[channel.target.node]?.name ?? "",
    path: channel.target.path,
    keys: gltf.accessors[animation.samplers[channel.sampler].input].count,
  }));
  const pathCounts = Object.fromEntries(["translation", "rotation", "scale"].map(path => [path, channels.filter(channel => channel.path === path).length]));
  const critical = channels.filter(channel => /^(Hips_Jt|Head_Jt|Neck_Jt|Spine_[12]_Jt|Right_Shoulder_Jt|Left_Shoulder_Jt|Right_(Index|Middle|Anular|Pinky|Thumb)_[123]_Jt)$/.test(channel.bone));
  return {
    name: animation.name,
    duration: clips[animation.name].duration,
    channels: channels.length,
    animatedBones: new Set(channels.map(channel => channel.bone)).size,
    pathCounts,
    fingerTracks: critical.filter(channel => channel.bone.startsWith("Right_") && !channel.bone.includes("Shoulder")).length,
    critical,
  };
});

const mixer = new AnimationMixer(rigRoot);
const actions = Object.fromEntries(Object.entries(clips).map(([name, clip]) => {
  const action = mixer.clipAction(clip).play();
  action.paused = true;
  action.setEffectiveWeight(0);
  return [name, { clip, action }];
}));
const rig = { root: rigRoot, mixer, clips: actions };
const { applyS01HeadPitch, sampleAuthoredClip, sampleAuthoredTransition } = await import("../src/lib/glacier/cinematic-animation.ts");
const { ANIMATION_STUDY_CANDIDATES } = await import("../src/lib/glacier/cinematic-animation-study.ts");

const hips = bones.find((bone) => bone.name === "Hips_Jt");
const head = bones.find((bone) => bone.name === "Head_Jt");
const neck = bones.find((bone) => bone.name === "Neck_Jt");
const chest = bones.find((bone) => bone.name === "Spine_2_Jt");
const shoulders = bones.filter((bone) => /^(Right|Left)_Shoulder_Jt$/.test(bone.name));
const round = (values, digits = 6) => values.map(value => +value.toFixed(digits));
const angle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.clone().normalize().dot(b.clone().normalize())))) * 180 / Math.PI;
const allPoseBones = bones.filter((bone) => bone.name.endsWith("_Jt"));
const snapshot = () => allPoseBones.map((bone) => ({ position: bone.position.clone(), quaternion: bone.quaternion.clone() }));
const maxDelta = (before) => allPoseBones.reduce((maximum, bone, index) => Math.max(
  maximum,
  before[index].position.distanceTo(bone.position),
  angle(before[index].quaternion, bone.quaternion),
), 0);

const rootMotion = {};
for (const [name, clip] of Object.entries(clips)) {
  rootMotion[name] = [];
  for (let index = 0; index <= 10; index++) {
    const fraction = index / 10;
    sampleAuthoredClip(rig, name, clip.duration * fraction);
    rigRoot.updateMatrixWorld(true);
    rootMotion[name].push({
      fraction,
      time: +(clip.duration * fraction).toFixed(6),
      outerRootPosition: round(rigRoot.position.toArray()),
      outerRootQuaternion: round(rigRoot.quaternion.toArray()),
      hipsLocalPosition: round(hips.position.toArray()),
      hipsLocalQuaternion: round(hips.quaternion.toArray()),
      hipsWorldPosition: round(hips.getWorldPosition(new Vector3()).toArray()),
      headWorldQuaternion: round(head.getWorldQuaternion(new Quaternion()).toArray()),
      neckWorldQuaternion: round(neck.getWorldQuaternion(new Quaternion()).toArray()),
      chestWorldQuaternion: round(chest.getWorldQuaternion(new Quaternion()).toArray()),
      shoulderWorldQuaternions: shoulders.map(bone => ({ name: bone.name, quaternion: round(bone.getWorldQuaternion(new Quaternion()).toArray()) })),
    });
  }
}

const candidateDiagnostics = {};
for (const candidateId of Object.keys(ANIMATION_STUDY_CANDIDATES)) {
  candidateDiagnostics[candidateId] = [];
  for (const progress of [0, .25, .5, .75, 1]) {
    const sample = sampleAuthoredTransition(rig, candidateId, progress);
    const release = Math.min(1, progress / .65);
    const smoothRelease = release ** 3 * (release * (release * 6 - 15) + 10);
    applyS01HeadPitch(rig, Math.PI / 60 * (1 - smoothRelease), 0);
    const first = snapshot();
    const rootPosition = rigRoot.position.clone();
    const rootQuaternion = rigRoot.quaternion.clone();
    for (let repeat = 0; repeat < 8; repeat++) {
      sampleAuthoredTransition(rig, candidateId, progress);
      applyS01HeadPitch(rig, Math.PI / 60 * (1 - smoothRelease), 0);
    }
    const repeatedMax = maxDelta(first);
    sampleAuthoredTransition(rig, candidateId, 1 - progress);
    sampleAuthoredTransition(rig, candidateId, progress);
    applyS01HeadPitch(rig, Math.PI / 60 * (1 - smoothRelease), 0);
    const reverseMax = maxDelta(first);
    const result = {
      progress,
      targetTime: +sample.targetTime.toFixed(6),
      sourceWeight: +sample.sourceWeight.toFixed(6),
      targetWeight: +sample.targetWeight.toFixed(6),
      repeatedMax: +repeatedMax.toFixed(8),
      reverseMax: +reverseMax.toFixed(8),
      outerRootPositionDelta: +rootPosition.distanceTo(rigRoot.position).toFixed(10),
      outerRootRotationDeltaDegrees: +angle(rootQuaternion, rigRoot.quaternion).toFixed(8),
      hipsLocalPosition: round(hips.position.toArray()),
      hipsLocalQuaternion: round(hips.quaternion.toArray()),
      headWorldQuaternion: round(head.getWorldQuaternion(new Quaternion()).toArray()),
      neckWorldQuaternion: round(neck.getWorldQuaternion(new Quaternion()).toArray()),
    };
    candidateDiagnostics[candidateId].push(result);
    if (repeatedMax > .01 || reverseMax > .01 || result.outerRootPositionDelta > 1e-8 || result.outerRootRotationDeltaDegrees > .0001) process.exitCode = 1;
  }
}

console.log(JSON.stringify({
  asset: "public/assets/provisional/mecha-full.glb",
  nodes: bones.length,
  inventory,
  rootMotion,
  candidates: ANIMATION_STUDY_CANDIDATES,
  candidateDiagnostics,
}, null, 2));
