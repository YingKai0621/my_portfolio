// Asset-specific replacement boundary for the approved production character.
export const CHARACTER_MANIFEST = {
  url: "/assets/hero/mecha-aa69672c.glb",
  height: 5,
  clips: ["power_on", "build", "descent", "idle"] as const,
  nodes: { head: ["Head_Jt", "Helmet_Jt"], hips: "Hips_Jt" },
} as const;

export type CharacterClip = (typeof CHARACTER_MANIFEST.clips)[number];
