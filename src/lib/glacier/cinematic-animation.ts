import { Quaternion, Vector3, type Object3D } from "three";
import type { loadGlacierCharacter } from "./character";
import type { CharacterClip } from "./manifest";
import { ANIMATION_STUDY_CANDIDATES, type AnimationStudyCandidateId } from "./cinematic-animation-study";
import { ramp } from "./cinematic-shot-plan";

export type CinematicRig = Pick<Awaited<ReturnType<typeof loadGlacierCharacter>>, "root" | "mixer" | "clips">;
export type S01PoseVariant = "neutral" | "subtle-bow" | "dormant";
const zAxis = new Vector3(0, 0, 1);
const turn = new Quaternion();
type PoseTrack = { bone: NonNullable<ReturnType<CinematicRig["root"]["getObjectByName"]>>; open: Quaternion; closed: Quaternion };
type RigPose = { fingers: PoseTrack[]; baseRotations: Map<Object3D, Quaternion> };
const poses = new WeakMap<CinematicRig, RigPose>();
const s01HeadPoseOffsets = {
  neutral: { headPitch: 0, neckPitch: 0 },
  "subtle-bow": { headPitch: -.0873, neckPitch: 0 },
  dormant: { headPitch: -.1571, neckPitch: 0 },
} as const satisfies Record<S01PoseVariant, { headPitch: number; neckPitch: number }>;

// Build presents the right hand at 75%, then lowers it. Hold that presentation
// while retiming only its real finger tracks; no invented animation names.
function rigPose(rig: CinematicRig) {
  const saved = poses.get(rig);
  if (saved) return saved;
  const clip = rig.clips.build.clip;
  const result: PoseTrack[] = [];
  for (const track of clip.tracks) {
    if (!/^Right_(Index|Middle|Anular|Pinky|Thumb)_[123]_Jt\.quaternion$/.test(track.name)) continue;
    const bone = rig.root.getObjectByName(track.name.split(".")[0]);
    if (!bone) continue;
    const interpolate = (track as typeof track & { createInterpolant(): { evaluate(t: number): ArrayLike<number> } }).createInterpolant();
    const open = new Quaternion().fromArray(Array.from(interpolate.evaluate(clip.duration * .68)));
    const closed = new Quaternion().fromArray(Array.from(interpolate.evaluate(clip.duration * .86)));
    // The source grip is relaxed, not a full fist. Extend the verified local-Z
    // flexion axis only on the four long fingers; preserve the authored thumb.
    if (!track.name.includes("Thumb")) {
      const flexion = track.name.includes("_1_") ? .32 : track.name.includes("_2_") ? .60 : .55;
      closed.multiply(new Quaternion().setFromAxisAngle(zAxis, flexion));
    }
    result.push({ bone, open, closed });
  }
  const baseRotations = new Map<Object3D, Quaternion>();
  for (const { bone } of result) baseRotations.set(bone, bone.quaternion.clone());
  for (const name of ["Head_Jt", "Neck_Jt", "Spine_1_Jt", "Spine_2_Jt"]) {
    const bone = rig.root.getObjectByName(name);
    if (bone) baseRotations.set(bone, bone.quaternion.clone());
  }
  const state = { fingers: result, baseRotations };
  poses.set(rig, state);
  return state;
}

export function sampleCinematicAnimation(rig: CinematicRig, p: number, originalClipsOnly = false) {
  const pose = rigPose(rig);
  // PropertyMixer skips binding.setValue when its two accumulation buffers are
  // equal. Restore our last animation-only values before every mixer sample,
  // so a repeated seek cannot multiply offsets into the previous pose.
  for (const [bone, base] of pose.baseRotations) bone.quaternion.copy(base);
  const activation = ramp(p, .0625, .08);
  const building = ramp(p, .175, .19);
  const falling = ramp(p, .64, .66);
  const resting = ramp(p, .748, .768);
  const weights = {
    idle: 1 - activation + resting,
    power_on: activation * (1 - building),
    build: building * (1 - falling),
    descent: falling * (1 - resting),
  };
  const total = Object.values(weights).reduce((s, v) => s + v, 0);
  const buildTime = p < .30 ? .15 * ramp(p, .18, .28)
    : p < .42 ? .15 + .45 * ramp(p, .32, .42)
    : p < .49 ? .60 + .15 * ramp(p, .425, .475)
    : .75 + .245 * ramp(p, .592, .65);
  const descentTime = p < .68 ? .15 * ramp(p, .65, .68)
    : p < .715 ? .15 + .15 * ramp(p, .68, .715)
    : p < .735 ? .30 + .15 * ramp(p, .715, .735)
    : .45 + .545 * ramp(p, .735, .768);
  const times = {
    idle: p < .5 ? .48 : .12 + ramp(p, .77, 1) * 1.3,
    power_on: ramp(p, .0625, .19) * rig.clips.power_on.clip.duration,
    build: buildTime * rig.clips.build.clip.duration,
    descent: descentTime * rig.clips.descent.clip.duration,
  };
  for (const name of ["idle", "power_on", "build", "descent"] as const) {
    const { action, clip } = rig.clips[name];
    action.enabled = true;
    action.paused = true;
    action.setEffectiveWeight(weights[name] / Math.max(.001, total));
    action.time = Math.min(clip.duration - .001, times[name]);
  }
  rig.mixer.update(0);
  for (const [bone, base] of pose.baseRotations) base.copy(bone.quaternion);
  if (originalClipsOnly) {
    rig.root.updateMatrixWorld(true);
    return;
  }
  const gesture = ramp(p, .51, .535) * (1 - ramp(p, .642, .67));
  const closure = ramp(p, .57, .625);
  for (const finger of pose.fingers) {
    turn.copy(finger.open).slerp(finger.closed, closure);
    finger.bone.quaternion.slerp(turn, gesture);
  }
  // Local +Z is the measured left/right pitch axis for Head_Jt and Neck_Jt.
  // The two bounded joint envelopes have a combined maximum below 14 degrees.
  const up = ramp(p, .19, .25);
  const down = ramp(p, .325, .395);
  const lift = ramp(p, .55, .61);
  const articulation = 1 - ramp(p, .625, .66);
  const headPitch = Math.max(-.14, Math.min(.18, .14 * up - .28 * down + .32 * lift)) * articulation;
  const neckPitch = Math.max(-.04, Math.min(.055, .045 * up - .085 * down + .095 * lift)) * articulation;
  for (const [name, pitch] of [["Head_Jt", headPitch], ["Neck_Jt", neckPitch]] as const) {
    const bone = rig.root.getObjectByName(name);
    if (bone) bone.quaternion.multiply(turn.setFromAxisAngle(zAxis, pitch));
  }
  rig.root.updateMatrixWorld(true);
}

/**
 * Development-only S01 pose calibration. This reuses the animation sampler's
 * saved animation-only quaternions, so repeated renders and resize redraws
 * cannot accumulate offsets. Local -Z is the verified downward pitch sign.
 */
export function applyS01HeadPose(rig: CinematicRig, variant: S01PoseVariant) {
  const offsets = s01HeadPoseOffsets[variant];
  return applyS01HeadPitch(rig, offsets.headPitch, offsets.neckPitch);
}

/** Apply a bounded local-Z head offset from the latest animation-only sample. */
export function applyS01HeadPitch(rig: CinematicRig, headPitch: number, neckPitch = 0) {
  const pose = rigPose(rig);
  const offsets = { headPitch, neckPitch };
  for (const [name, pitch] of [["Head_Jt", headPitch], ["Neck_Jt", neckPitch]] as const) {
    const bone = rig.root.getObjectByName(name);
    const animationOnly = bone ? pose.baseRotations.get(bone) : undefined;
    if (bone && animationOnly) bone.quaternion.copy(animationOnly).multiply(turn.setFromAxisAngle(zAxis, pitch));
  }
  rig.root.updateMatrixWorld(true);
  return offsets;
}

/** Sample one untouched GLB clip for development-only pose review. */
export function sampleAuthoredClip(rig: CinematicRig, clipName: CharacterClip, time: number) {
  const pose = rigPose(rig);
  for (const [bone, base] of pose.baseRotations) bone.quaternion.copy(base);
  let sampledTime = 0;
  for (const name of ["idle", "power_on", "build", "descent"] as const) {
    const { action, clip } = rig.clips[name];
    action.enabled = true;
    action.paused = true;
    action.setEffectiveWeight(name === clipName ? 1 : 0);
    if (name === clipName) sampledTime = Math.max(0, Math.min(clip.duration - .001, time));
    action.time = name === clipName ? sampledTime : 0;
  }
  rig.mixer.update(0);
  for (const [bone, base] of pose.baseRotations) base.copy(bone.quaternion);
  rig.root.updateMatrixWorld(true);
  return sampledTime;
}

function smootherstep(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Development-only deterministic blend from the approved idle@0.48 pose into
 * one authored candidate interval. Every action time and weight is assigned
 * absolutely before a zero-delta mixer evaluation, so forward and reverse
 * seeks reproduce the same skeletal state.
 */
export function sampleAuthoredTransition(
  rig: CinematicRig,
  candidateId: AnimationStudyCandidateId,
  progress: number,
  sourceTime = .48,
) {
  const pose = rigPose(rig);
  for (const [bone, base] of pose.baseRotations) bone.quaternion.copy(base);
  const candidate = ANIMATION_STUDY_CANDIDATES[candidateId];
  const normalizedProgress = Math.max(0, Math.min(1, progress));
  const targetWeight = smootherstep(normalizedProgress);
  const sourceWeight = 1 - targetWeight;
  const targetTime = candidate.startTime + (candidate.endTime - candidate.startTime) * normalizedProgress;
  const actionWeights: Record<CharacterClip, number> = {
    idle: sourceWeight,
    power_on: candidate.clip === "power_on" ? targetWeight : 0,
    build: candidate.clip === "build" ? targetWeight : 0,
    descent: candidate.clip === "descent" ? targetWeight : 0,
  };
  const actionTimes: Record<CharacterClip, number> = {
    idle: sourceTime,
    power_on: candidate.clip === "power_on" ? targetTime : 0,
    build: candidate.clip === "build" ? targetTime : 0,
    descent: candidate.clip === "descent" ? targetTime : 0,
  };
  for (const name of ["idle", "power_on", "build", "descent"] as const) {
    const { action, clip } = rig.clips[name];
    action.enabled = true;
    action.paused = true;
    action.setEffectiveWeight(actionWeights[name]);
    action.time = Math.max(0, Math.min(clip.duration - .001, actionTimes[name]));
  }
  rig.mixer.update(0);
  for (const [bone, base] of pose.baseRotations) base.copy(bone.quaternion);
  rig.root.updateMatrixWorld(true);
  return {
    candidate,
    progress: normalizedProgress,
    sourceTime,
    targetTime,
    sourceWeight,
    targetWeight,
    actionWeights,
  };
}

/**
 * H3.1.6-B Candidate C sampler. Preparation converges the bounded ambient idle
 * sample to idle@0.48 before the authored power_on interval owns the pose.
 * The approved +3° alert treatment is released as the target head track gains
 * weight, with no accumulated or speculative joint rotation.
 */
export function sampleS01AscentAnimation(
  rig: CinematicRig,
  transitionProgress: number,
  ambientIdleTime: number,
  sourceIdleMix: number,
) {
  const sourceTime = ambientIdleTime + (.48 - ambientIdleTime) * Math.max(0, Math.min(1, sourceIdleMix));
  const transition = sampleAuthoredTransition(rig, "C", transitionProgress, sourceTime);
  const release = Math.max(0, Math.min(1, transition.progress / .65));
  const smoothRelease = release * release * release * (release * (release * 6 - 15) + 10);
  const headPitch = Math.PI / 60 * (1 - smoothRelease);
  applyS01HeadPitch(rig, headPitch, 0);
  return { ...transition, headPitch };
}

/** Fixed authored-idle sampler used by deterministic camera calibration. */
export function sampleS01IdlePose(
  rig: CinematicRig,
  idleTime: number,
  variant: S01PoseVariant = "dormant",
  headPitchOverride?: number,
) {
  const sampledTime = sampleAuthoredClip(rig, "idle", idleTime);
  const offsets = headPitchOverride === undefined
    ? applyS01HeadPose(rig, variant)
    : applyS01HeadPitch(rig, headPitchOverride, 0);
  return { idleTime: sampledTime, offsets };
}

/**
 * Deterministic S01-only idle sampling. Ambient time never advances cinematic
 * progress: it only moves through a verified, narrow window around idle@0.48s.
 * The regular mixer remains authoritative and the R8 head offset is reapplied
 * from the latest animation-only quaternion on every sample.
 */
export function sampleS01AmbientAnimation(
  rig: CinematicRig,
  elapsedSeconds: number,
  variant: S01PoseVariant = "dormant",
  intensity = 1,
  headPitchOverride?: number,
) {
  const boundedIntensity = Math.max(0, Math.min(1, intensity));
  const idleOffset = (
    Math.sin(elapsedSeconds * Math.PI * 2 / 8.4) * .011
    + Math.sin(elapsedSeconds * Math.PI * 2 / 13.2) * .0035
  ) * boundedIntensity;
  const idleTime = Math.max(.462, Math.min(.498, .48 + idleOffset));
  return sampleS01IdlePose(rig, idleTime, variant, headPitchOverride);
}

export function sampleRootPosition(p: number, target: Vector3) {
  // Actual descent supplies the fall: no artificial second upward arc.
  return target.set(ramp(p, .63, .715) * 2.7, -.1 * ramp(p, .61, .64) * (1 - ramp(p, .66, .685)), 0);
}
