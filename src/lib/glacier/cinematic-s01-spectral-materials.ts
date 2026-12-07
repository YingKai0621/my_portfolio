import type { MeshStandardMaterial } from "three";

import type { MaterialRole } from "./character";

export type S01SpectralMaterialVariant = "baseline" | "controlled" | "iridescent";

type SpectralUniforms = {
  amount: { value: number };
  phase: { value: number };
};

type SpectralSurface = {
  material: MeshStandardMaterial;
  response: number;
  baseRoughness: number;
  uniforms: SpectralUniforms | null;
  previousCompile: MeshStandardMaterial["onBeforeCompile"];
  previousCacheKey: MeshStandardMaterial["customProgramCacheKey"];
};

export type S01SpectralMaterialSample = {
  progress: number;
  phase: number;
};

export type S01SpectralMaterialDiagnostics = {
  responses: string;
  properties: string;
};

const CONTROLLED_RESPONSE: Record<MaterialRole, number> = {
  silver: .72,
  graphite: .075,
  gold: .16,
  emissive: .08,
};

const IRIDESCENT_RESPONSE: Record<MaterialRole, number> = {
  silver: 1,
  graphite: .13,
  gold: .22,
  emissive: .1,
};

const SLOT_RESPONSE_SCALE: Record<string, number> = {
  AI_White_A: .92,
  AI_White_B: .78,
  AI_White_C: 1.08,
  AI_Black_A: .82,
  AI_Black_B: 1,
  AI_Black_C: .72,
  AI_Gold: 1,
  MAT_Emissive_Limbs: .84,
};

const SLOT_DELAY: Record<string, number> = {
  AI_White_C: 0,
  AI_White_A: .035,
  AI_White_B: .075,
  AI_Gold: .055,
  MAT_Emissive_Limbs: .065,
  AI_Black_B: .09,
  AI_Black_A: .11,
  AI_Black_C: .135,
};

const SLOT_PHASE: Record<string, number> = {
  AI_White_A: .3,
  AI_White_B: 1.55,
  AI_White_C: 2.7,
  AI_Black_A: .8,
  AI_Black_B: 2.1,
  AI_Black_C: 3.15,
  AI_Gold: 1.05,
  MAT_Emissive_Limbs: 2.45,
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smootherstep(value: number) {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function parseS01SpectralMaterialVariant(value: string | null): S01SpectralMaterialVariant {
  return value === "controlled" || value === "iridescent" ? value : "baseline";
}

export function sampleS01SpectralTransformation(ascentProgress: number, segmentReached: boolean) {
  if (!segmentReached) return 0;
  const progress = clamp01(ascentProgress);
  if (progress <= .15) return 0;
  if (progress >= .85) return 1;
  return smootherstep((progress - .15) / .7);
}

export function sampleS01SpectralSlotAmount(
  ascentProgress: number,
  segmentReached: boolean,
  slotName: string,
) {
  if (!segmentReached) return 0;
  const timeline = clamp01((clamp01(ascentProgress) - .15) / .7);
  const delay = SLOT_DELAY[slotName] ?? .06;
  return smootherstep((timeline - delay) / Math.max(.001, 1 - delay));
}

function spectralShaderBlock(variant: Exclude<S01SpectralMaterialVariant, "baseline">, response: number, slotPhase: number) {
  const chroma = variant === "controlled" ? .55 : .84;
  const intensity = variant === "controlled" ? 1.05 : 1.42;
  const rose = variant === "controlled" ? .06 : .32;
  return `
    float s01NdotV = clamp(dot(normalize(normal), normalize(geometryViewDir)), 0.0, 1.0);
    float s01Fresnel = pow(1.0 - s01NdotV, 2.15);
    float s01Film = s01Fresnel * 13.0 + normal.x * 3.2 + normal.y * 2.1 +
      uS01SpectralPhase * 2.4 + ${slotPhase.toFixed(3)};
    float s01BandA = 0.5 + 0.5 * sin(s01Film);
    float s01BandB = 0.5 + 0.5 * sin(s01Film + 2.094395);
    vec3 s01Silver = vec3(0.738, 0.807, 0.784);
    vec3 s01Acid = vec3(0.468, 1.0, 0.0);
    vec3 s01Violet = vec3(0.292, 0.127, 0.831);
    vec3 s01Cyan = vec3(0.091, 0.680, 0.784);
    vec3 s01Rose = vec3(0.791, 0.392, 0.617);
    vec3 s01Spectrum = mix(s01Violet, s01Cyan, s01BandA);
    s01Spectrum = mix(s01Spectrum, s01Acid, smoothstep(0.64, 1.0, s01BandB) * 0.34);
    s01Spectrum = mix(s01Spectrum, s01Rose, smoothstep(0.76, 1.0, 1.0 - s01BandA) * ${rose.toFixed(3)});
    s01Spectrum = mix(s01Silver, s01Spectrum, ${chroma.toFixed(3)});
    float s01SpecularEnergy = clamp(dot(totalSpecular, vec3(0.2126, 0.7152, 0.0722)) * 2.2, 0.0, 1.0);
    float s01Reflection = (0.2 + 0.8 * s01Fresnel) * (0.42 + 0.58 * s01SpecularEnergy);
    float s01SilverEdge = pow(s01Fresnel, 4.0) * (0.4 + 0.6 * s01SpecularEnergy);
    float s01Strength = uS01SpectralAmount * ${response.toFixed(4)};
    outgoingLight += s01Spectrum * s01Reflection * s01Strength * ${intensity.toFixed(3)};
    outgoingLight += s01Silver * s01SilverEdge * s01Strength * ${variant === "controlled" ? ".34" : ".48"};
  `;
}

/**
 * Development-only bounded PBR extension for S01. It preserves the original
 * standard materials, maps, skinning and lighting. It owns shader uniforms and
 * a bounded roughness adjustment derived from a captured base; environment and
 * emissive variation remain owned by the existing S01 ambient controller.
 */
export function createS01SpectralMaterialController(
  slots: Map<MeshStandardMaterial, MaterialRole>,
  variant: S01SpectralMaterialVariant,
) {
  const surfaces: SpectralSurface[] = [];
  const spectralVariant = variant === "baseline" ? null : variant;
  const baseResponses = variant === "controlled" ? CONTROLLED_RESPONSE : IRIDESCENT_RESPONSE;

  for (const [material, role] of slots) {
    const previousCompile = material.onBeforeCompile;
    const previousCacheKey = material.customProgramCacheKey;
    const response = variant === "baseline"
      ? 0
      : baseResponses[role] * (SLOT_RESPONSE_SCALE[material.name] ?? 1);
    const uniforms = spectralVariant === null
      ? null
      : { amount: { value: 0 }, phase: { value: 0 } };
    const surface: SpectralSurface = {
      material,
      response,
      baseRoughness: material.roughness,
      uniforms,
      previousCompile,
      previousCacheKey,
    };
    surfaces.push(surface);
    if (!uniforms || spectralVariant === null) continue;

    const slotPhase = SLOT_PHASE[material.name] ?? 0;
    material.onBeforeCompile = (shader, renderer) => {
      previousCompile.call(material, shader, renderer);
      shader.uniforms.uS01SpectralAmount = uniforms.amount;
      shader.uniforms.uS01SpectralPhase = uniforms.phase;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <common>",
        "#include <common>\nuniform float uS01SpectralAmount;\nuniform float uS01SpectralPhase;",
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;",
        `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;${spectralShaderBlock(spectralVariant, response, slotPhase)}`,
      );
    };
    material.customProgramCacheKey = () => `${previousCacheKey.call(material)}|s01-spectral-${spectralVariant}-${material.name}-h316d`;
    material.needsUpdate = true;
  }

  return {
    requiresCompilation: variant !== "baseline",
    setState(ascentProgress: number, segmentReached: boolean, ambientTime: number, ambientIntensity: number): S01SpectralMaterialSample {
      const progress = variant === "baseline"
        ? 0
        : sampleS01SpectralTransformation(ascentProgress, segmentReached);
      const phase = progress > 0 ? ambientTime * .035 * clamp01(ambientIntensity) : 0;
      for (const surface of surfaces) {
        const amount = variant === "baseline"
          ? 0
          : sampleS01SpectralSlotAmount(ascentProgress, segmentReached, surface.material.name);
        if (surface.uniforms) {
          surface.uniforms.amount.value = amount;
          surface.uniforms.phase.value = phase;
        }
        const roughnessReduction = variant === "controlled" ? .16 : variant === "iridescent" ? .28 : 0;
        surface.material.roughness = surface.baseRoughness * (1 - amount * roughnessReduction * Math.min(1, surface.response));
      }
      return { progress, phase };
    },
    serializeDiagnostics(ascentProgress: number, segmentReached: boolean): S01SpectralMaterialDiagnostics {
      const responseValues: string[] = [];
      const propertyValues: string[] = [];
      for (const surface of surfaces) {
        const amount = variant === "baseline"
          ? 0
          : sampleS01SpectralSlotAmount(ascentProgress, segmentReached, surface.material.name);
        responseValues.push(`${surface.material.name}:${(amount * surface.response).toFixed(4)}`);
        propertyValues.push(
          `${surface.material.name}:${surface.material.metalness.toFixed(3)}/${surface.material.roughness.toFixed(3)}/${surface.material.envMapIntensity.toFixed(3)}/${surface.material.emissiveIntensity.toFixed(3)}`,
        );
      }
      return { responses: responseValues.join("|"), properties: propertyValues.join("|") };
    },
    dispose() {
      for (const surface of surfaces) {
        surface.material.roughness = surface.baseRoughness;
        surface.material.onBeforeCompile = surface.previousCompile;
        surface.material.customProgramCacheKey = surface.previousCacheKey;
        surface.material.needsUpdate = true;
      }
    },
  };
}
