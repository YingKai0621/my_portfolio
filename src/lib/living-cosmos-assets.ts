export type LivingCosmosTier = "2048" | "4096" | "6144";

export const LIVING_COSMOS_ASSET_ROOT = "/assets/contact/living-cosmos";

export const LIVING_COSMOS_MIDNIGHT_TARGET: Record<LivingCosmosTier, { x: number; y: number }> = {
  "2048": { x: 1291.884955515203, y: 70.84011092576503 },
  "4096": { x: 1291.6145973780551, y: 70.65748780056056 },
  "6144": { x: 1291.6862895571214, y: 70.58801917726004 },
};

export function livingCosmosAtlasPath(tier: LivingCosmosTier) {
  return `${LIVING_COSMOS_ASSET_ROOT}/celestial-atlas-${tier}.webp`;
}

export function livingCosmosFallbackPath(tier: LivingCosmosTier) {
  return `${LIVING_COSMOS_ASSET_ROOT}/entry-static-fallback-${tier}.webp`;
}

export function selectLivingCosmosTier(): LivingCosmosTier {
  if (typeof window === "undefined") return "4096";

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const longEdge = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, 2);

  if (memory >= 8 && longEdge >= 2_800) return "6144";
  if (memory >= 4 && longEdge >= 1_300) return "4096";
  return "2048";
}
