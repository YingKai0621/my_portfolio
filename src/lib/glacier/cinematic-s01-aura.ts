import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
} from "three";

export type S01AuraVariant = "off" | "controlled" | "cinematic";

export type S01AuraSample = {
  reveal: number;
  ribbonStrength: number;
  filamentStrength: number;
  particleStrength: number;
  atmosphereStrength: number;
  phase: number;
};

type AuraProfile = {
  ribbons: number;
  filaments: number;
  particles: number;
  intensity: number;
};

const CONTROLLED_DESKTOP: AuraProfile = { ribbons: 2, filaments: 4, particles: 72, intensity: 0.45 };
const CINEMATIC_DESKTOP: AuraProfile = { ribbons: 3, filaments: 7, particles: 128, intensity: 0.7 };
const CONTROLLED_MOBILE: AuraProfile = { ribbons: 2, filaments: 3, particles: 34, intensity: 0.38 };
const CINEMATIC_MOBILE: AuraProfile = { ribbons: 3, filaments: 5, particles: 62, intensity: 0.56 };

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smootherstep(value: number) {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function ramp(value: number, start: number, end: number) {
  if (value <= start) return 0;
  if (value >= end) return 1;
  return smootherstep((value - start) / (end - start));
}

export function parseS01AuraVariant(value: string | null): S01AuraVariant {
  return value === "controlled" || value === "cinematic" ? value : "off";
}

export function sampleS01Aura(
  ascentProgress: number,
  segmentReached: boolean,
  ambientTime: number,
  ambientIntensity: number,
  target?: S01AuraSample,
): S01AuraSample {
  const progress = clamp01(ascentProgress);
  const sample = target ?? {
    reveal: 0,
    ribbonStrength: 0,
    filamentStrength: 0,
    particleStrength: 0,
    atmosphereStrength: 0,
    phase: 0,
  };
  if (!segmentReached || progress <= 0.15) {
    sample.reveal = 0;
    sample.ribbonStrength = 0;
    sample.filamentStrength = 0;
    sample.particleStrength = 0;
    sample.atmosphereStrength = 0;
    sample.phase = 0;
    return sample;
  }
  sample.reveal = ramp(progress, 0.15, 0.85);
  sample.ribbonStrength = ramp(progress, 0.15, 0.72);
  sample.filamentStrength = ramp(progress, 0.27, 0.77);
  sample.particleStrength = ramp(progress, 0.34, 0.82);
  sample.atmosphereStrength = ramp(progress, 0.42, 0.85);
  sample.phase = ambientTime * 0.18 * clamp01(ambientIntensity);
  return sample;
}

function profileFor(variant: Exclude<S01AuraVariant, "off">, mobile: boolean): AuraProfile {
  if (variant === "controlled") return mobile ? CONTROLLED_MOBILE : CONTROLLED_DESKTOP;
  return mobile ? CINEMATIC_MOBILE : CINEMATIC_DESKTOP;
}

function seeded(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function ribbonPoint(index: number, t: number, filament: boolean, target: Vector3) {
  const seed = index * 1.713 + (filament ? 9.41 : 0);
  const family = index % 3;
  const controls = family === 0
    ? [[-1.55, -2.05, -0.42], [-2.15, -0.55, 0.7], [1.62, 0.72, 0.84], [1.48, 2.42, -0.46]]
    : family === 1
      ? [[1.55, -1.92, -0.88], [2.1, -0.35, -1.12], [-1.82, 0.52, -1.04], [-1.38, 2.28, -0.36]]
      : [[-1.72, -1.58, 0.52], [-2.28, -0.12, 0.86], [-1.46, 1.46, -0.3], [0.7, 2.48, 0.28]];
  const inverse = 1 - t;
  const basis0 = inverse * inverse * inverse;
  const basis1 = 3 * inverse * inverse * t;
  const basis2 = 3 * inverse * t * t;
  const basis3 = t * t * t;
  const spread = filament ? (index - 2.5) * 0.055 : 0;
  const ripple = Math.sin(t * Math.PI * (2.4 + seeded(seed) * 1.8) + seed) * (filament ? 0.085 : 0.12);
  target.set(
    controls[0][0] * basis0 + controls[1][0] * basis1 + controls[2][0] * basis2 + controls[3][0] * basis3 + spread + ripple,
    controls[0][1] * basis0 + controls[1][1] * basis1 + controls[2][1] * basis2 + controls[3][1] * basis3 + Math.sin(t * Math.PI * 3 + seed) * 0.07,
    controls[0][2] * basis0 + controls[1][2] * basis1 + controls[2][2] * basis2 + controls[3][2] * basis3 + spread * 1.7 + ripple * 0.72,
  );
  return target;
}

function createRibbonGeometry(profile: AuraProfile) {
  const segments = 76;
  const total = profile.ribbons + profile.filaments;
  const vertexCount = total * (segments + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const kinds = new Float32Array(vertexCount);
  const seeds = new Float32Array(vertexCount);
  const indices = new Uint32Array(total * segments * 6);
  const point = new Vector3();
  const before = new Vector3();
  const after = new Vector3();
  const tangent = new Vector3();
  const radial = new Vector3();
  const side = new Vector3();
  let vertex = 0;
  let index = 0;

  for (let strand = 0; strand < total; strand++) {
    const filament = strand >= profile.ribbons;
    const localIndex = filament ? strand - profile.ribbons : strand;
    const seed = strand * 1.713 + (filament ? 9.41 : 0);
    const baseWidth = filament ? 0.014 + seeded(seed) * 0.012 : 0.075 + seeded(seed) * 0.035;
    for (let segment = 0; segment <= segments; segment++) {
      const t = segment / segments;
      ribbonPoint(localIndex, t, filament, point);
      ribbonPoint(localIndex, Math.max(0, t - 0.004), filament, before);
      ribbonPoint(localIndex, Math.min(1, t + 0.004), filament, after);
      tangent.subVectors(after, before).normalize();
      radial.set(point.x, 0, point.z).normalize();
      side.crossVectors(tangent, radial).normalize();
      if (side.lengthSq() < 0.1) side.set(1, 0, 0);
      const taper = Math.sin(Math.PI * t);
      const width = baseWidth * (0.28 + 0.72 * taper);
      for (let edge = 0; edge < 2; edge++) {
        const offset = edge === 0 ? -width : width;
        const cursor = vertex * 3;
        positions[cursor] = point.x + side.x * offset;
        positions[cursor + 1] = point.y + side.y * offset;
        positions[cursor + 2] = point.z + side.z * offset;
        uvs[vertex * 2] = t;
        uvs[vertex * 2 + 1] = edge;
        kinds[vertex] = filament ? 1 : 0;
        seeds[vertex] = seed;
        vertex++;
      }
      if (segment < segments) {
        const a = vertex - 2;
        const b = vertex - 1;
        const c = vertex;
        const d = vertex + 1;
        indices[index++] = a;
        indices[index++] = b;
        indices[index++] = c;
        indices[index++] = b;
        indices[index++] = d;
        indices[index++] = c;
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setAttribute("aKind", new BufferAttribute(kinds, 1));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

function createParticleGeometry(count: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let index = 0; index < count; index++) {
    const seed = index + 1;
    const angle = seeded(seed * 1.7) * Math.PI * 2;
    const radius = 0.72 + seeded(seed * 3.1) * 1.55;
    positions[index * 3] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = -2.15 + seeded(seed * 5.3) * 4.75;
    positions[index * 3 + 2] = Math.sin(angle) * radius * 0.82;
    seeds[index] = seeded(seed * 8.7);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createS01Aura(
  scene: Scene,
  variant: Exclude<S01AuraVariant, "off">,
  mobile: boolean,
) {
  const profile = profileFor(variant, mobile);
  const group = new Group();
  group.name = `s01-aura-${variant}`;
  group.visible = false;
  scene.add(group);

  const ribbonUniforms = {
    uRibbonStrength: { value: 0 },
    uFilamentStrength: { value: 0 },
    uPhase: { value: 0 },
    uIntensity: { value: profile.intensity },
    uAcid: { value: new Color("#B6FF00") },
    uSilver: { value: new Color("#DFE8E5") },
    uViolet: { value: new Color("#9364EB") },
    uCyan: { value: new Color("#55D7E5") },
    uRose: { value: new Color("#E6A8CE") },
  };
  const ribbonGeometry = createRibbonGeometry(profile);
  const ribbonMaterial = new ShaderMaterial({
    uniforms: ribbonUniforms,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: true,
    vertexShader: `
      attribute float aKind;
      attribute float aSeed;
      uniform float uPhase;
      varying vec2 vUv;
      varying float vKind;
      varying float vSeed;
      void main() {
        vUv = uv;
        vKind = aKind;
        vSeed = aSeed;
        vec3 transformed = position;
        float boundedDrift = sin(uv.x * 15.0 + aSeed * 2.7 + uPhase) * (0.018 + aKind * 0.014);
        transformed.xz += normalize(vec2(position.x + 0.001, position.z + 0.001)) * boundedDrift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uRibbonStrength;
      uniform float uFilamentStrength;
      uniform float uPhase;
      uniform float uIntensity;
      uniform vec3 uAcid;
      uniform vec3 uSilver;
      uniform vec3 uViolet;
      uniform vec3 uCyan;
      uniform vec3 uRose;
      varying vec2 vUv;
      varying float vKind;
      varying float vSeed;
      float hash(float value) { return fract(sin(value * 91.3458) * 47453.5453); }
      void main() {
        float edge = 1.0 - abs(vUv.y * 2.0 - 1.0);
        float core = smoothstep(0.0, 0.78, edge);
        float soft = smoothstep(0.0, 0.34, edge);
        float endpoints = smoothstep(0.0, 0.1, vUv.x) * smoothstep(0.0, 0.13, 1.0 - vUv.x);
        float breakup = smoothstep(0.1, 0.36, sin(vUv.x * (31.0 + hash(vSeed) * 19.0) + vSeed * 5.0 + uPhase * 0.65) * 0.5 + 0.5);
        breakup = mix(0.42 + 0.58 * breakup, 0.7 + 0.3 * breakup, vKind);
        float flow = sin(vUv.x * 12.0 - uPhase * 1.6 + vSeed * 1.9) * 0.5 + 0.5;
        vec3 color = mix(uViolet, uCyan, smoothstep(0.05, 0.72, vUv.x + 0.16 * sin(vSeed)));
        color = mix(color, uAcid, smoothstep(0.52, 0.94, flow) * 0.56);
        color = mix(color, uRose, smoothstep(0.78, 1.0, vUv.x) * 0.28);
        color = mix(color, uSilver, core * (0.12 + 0.2 * flow));
        float strength = mix(uRibbonStrength, uFilamentStrength, vKind);
        float alpha = endpoints * breakup * strength * mix(soft * 0.34 + core * 0.66, core, vKind) * uIntensity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color * (0.52 + core * 0.55), alpha);
      }
    `,
  });
  const ribbons = new Mesh(ribbonGeometry, ribbonMaterial);
  ribbons.frustumCulled = false;
  ribbons.renderOrder = 8;
  group.add(ribbons);

  const particleUniforms = {
    uStrength: { value: 0 },
    uPhase: { value: 0 },
    uPixelRatio: { value: 1 },
    uAcid: { value: new Color("#B6FF00") },
    uCyan: { value: new Color("#55D7E5") },
    uViolet: { value: new Color("#9364EB") },
  };
  const particleGeometry = createParticleGeometry(profile.particles);
  const particleMaterial = new ShaderMaterial({
    uniforms: particleUniforms,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: true,
    vertexShader: `
      attribute float aSeed;
      uniform float uPhase;
      uniform float uPixelRatio;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vec3 transformed = position;
        transformed.y += sin(uPhase * 0.72 + aSeed * 19.0) * 0.065;
        transformed.x += sin(uPhase * 0.41 + aSeed * 31.0) * 0.028;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        gl_PointSize = (1.4 + aSeed * 2.1) * uPixelRatio * clamp(5.5 / -mvPosition.z, 0.55, 1.7);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uStrength;
      uniform vec3 uAcid;
      uniform vec3 uCyan;
      uniform vec3 uViolet;
      varying float vSeed;
      void main() {
        vec2 point = gl_PointCoord - 0.5;
        float shape = 1.0 - smoothstep(0.17, 0.5, length(point * vec2(0.72, 1.0)));
        vec3 color = mix(uAcid, uCyan, step(0.34, vSeed));
        color = mix(color, uViolet, step(0.82, vSeed) * 0.72);
        float alpha = shape * uStrength * (0.34 + vSeed * 0.5);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
  const particles = new Points(particleGeometry, particleMaterial);
  particles.frustumCulled = false;
  particles.renderOrder = 9;
  group.add(particles);

  const lastSample = sampleS01Aura(0, false, 0, 0);
  return {
    requiresCompilation: true,
    profile,
    geometry: {
      ribbonVertices: ribbonGeometry.getAttribute("position").count,
      particleVertices: profile.particles,
    },
    setState(
      ascentProgress: number,
      segmentReached: boolean,
      ambientTime: number,
      ambientIntensity: number,
      anchor: Vector3,
      pixelRatio: number,
    ) {
      sampleS01Aura(ascentProgress, segmentReached, ambientTime, ambientIntensity, lastSample);
      group.position.copy(anchor);
      group.visible = lastSample.reveal > 0;
      ribbonUniforms.uRibbonStrength.value = lastSample.ribbonStrength;
      ribbonUniforms.uFilamentStrength.value = lastSample.filamentStrength;
      ribbonUniforms.uPhase.value = lastSample.phase;
      particleUniforms.uStrength.value = lastSample.particleStrength * profile.intensity;
      particleUniforms.uPhase.value = lastSample.phase;
      particleUniforms.uPixelRatio.value = Math.max(1, Math.min(2, pixelRatio));
      return lastSample;
    },
    getSample() {
      return lastSample;
    },
    dispose() {
      scene.remove(group);
      ribbonGeometry.dispose();
      ribbonMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
    },
  };
}
