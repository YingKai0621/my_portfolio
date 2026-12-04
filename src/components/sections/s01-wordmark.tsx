import { useId } from "react";

type WordmarkVariant = "precision" | "signature";
type WordmarkTreatment = "solid" | "outline";

type Props = {
  className?: string;
  name: string;
  treatment?: WordmarkTreatment;
  variant: WordmarkVariant;
};

type GlyphPath = {
  d: string;
  evenOdd?: boolean;
};

const GLYPHS: Record<string, readonly GlyphPath[]> = {
  D: [{ d: "M0 0H4.9L7.8 2.15V7.85L4.9 10H0ZM2.2 2.15V7.85H4.2L5.55 6.85V3.15L4.2 2.15Z", evenOdd: true }],
  G: [{ d: "M1.25 0H7.8V2.2H2.25V7.8H5.6V6.25H4.2V4.2H7.8V10H1.25L0 8.75V1.25Z" }],
  H: [{ d: "M0 0H2.2V3.8H5.55V0H7.75V10H5.55V6H2.2V10H0Z" }],
  K: [{ d: "M0 0H2.2V3.75L5.35 0H8.05L4.15 4.8L8.15 10H5.4L2.2 6.2V10H0Z" }],
  L: [{ d: "M0 0H2.25V7.75H7.1V10H0Z" }],
  N: [{ d: "M0 0H2.2L5.55 5.8V0H7.75V10H5.55L2.2 4.2V10H0Z" }],
  O: [{ d: "M1.3 0H6.5L7.8 1.3V8.7L6.5 10H1.3L0 8.7V1.3ZM2.3 2.2V7.8H5.5V2.2Z", evenOdd: true }],
  U: [{ d: "M0 0H2.2V7.15L3.15 8.05H4.65L5.6 7.15V0H7.8V8.05L5.85 10H1.95L0 8.05Z" }],
  Y: [{ d: "M0 0H2.4L3.9 3.4L5.4 0H7.8L5.05 5.6V10H2.75V5.6Z" }],
};

const HORN: GlyphPath = {
  d: "M5.85-.15H7.25L8.05-.95H9.05L8.25 1.35H6.5L6.85.7H5.85Z",
};

function normalizeName(name: string) {
  return name.toLocaleUpperCase("vi-VN").replaceAll("Ư", "U").replaceAll("Ơ", "O");
}

function glyphLayout(name: string, variant: WordmarkVariant) {
  const source = name.toLocaleUpperCase("vi-VN");
  const normalized = normalizeName(name);
  const letterAdvance = variant === "signature" ? 8.7 : 8.55;
  const wordAdvance = variant === "signature" ? 3.15 : 3.45;
  let x = 0;

  const glyphs = Array.from(normalized).flatMap((character, index) => {
    if (character === " ") {
      x += wordAdvance;
      return [];
    }

    const paths = GLYPHS[character];
    if (!paths) return [];
    const originalCharacter = Array.from(source)[index];
    const glyph = { character, horn: originalCharacter === "Ư" || originalCharacter === "Ơ", paths, x };
    x += letterAdvance;
    return [glyph];
  });

  return { glyphs, width: Math.max(1, x - letterAdvance + 7.8) };
}

function Glyphs({ name, variant }: Pick<Props, "name" | "variant">) {
  const { glyphs } = glyphLayout(name, variant);

  return glyphs.map((glyph, glyphIndex) => (
    <g key={`${glyph.character}-${glyphIndex}`} transform={`translate(${glyph.x} 0)`}>
      {glyph.paths.map((path, pathIndex) => (
        <path
          clipRule={path.evenOdd ? "evenodd" : undefined}
          d={path.d}
          fillRule={path.evenOdd ? "evenodd" : undefined}
          key={pathIndex}
        />
      ))}
      {glyph.horn && <path d={HORN.d} />}
    </g>
  ));
}

function CutGeometry({ name, variant }: Pick<Props, "name" | "variant">) {
  const { glyphs } = glyphLayout(name, variant);

  return (
    <>
      {glyphs.map((glyph, index) => {
        if (variant === "precision" && index % 3 !== 1) return null;
        const y = variant === "precision" ? (index % 2 ? 2.8 : 6.9) : (index % 2 ? 2.2 : 6.25);
        const depth = variant === "precision" ? 0.34 : 0.58;
        return (
          <path
            d={`M${glyph.x - .45} ${y + depth}L${glyph.x + 8.3} ${y - depth}V${y + .18}L${glyph.x - .45} ${y + depth + .7}Z`}
            key={index}
          />
        );
      })}
    </>
  );
}

export function S01Wordmark({ className, name, treatment = "solid", variant }: Props) {
  const rawId = useId();
  const maskId = `s01-wordmark-${rawId.replaceAll(":", "")}`;
  const { width } = glyphLayout(name, variant);
  const slant = variant === "signature" ? -8 : -3.5;

  return (
    <svg
      aria-hidden="true"
      className={className}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      role="presentation"
      shapeRendering="geometricPrecision"
      viewBox={`-2 -1.45 ${width + 4} 12.2`}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-3" y="-2" width={width + 6} height="14">
          <g fill="white" transform={`skewX(${slant})`}>
            <Glyphs name={name} variant={variant} />
          </g>
          <g fill="black">
            <CutGeometry name={name} variant={variant} />
          </g>
        </mask>
      </defs>
      <g
        fill={treatment === "solid" ? "currentColor" : "none"}
        mask={`url(#${maskId})`}
        stroke={treatment === "outline" ? "currentColor" : "none"}
        strokeLinejoin="miter"
        strokeWidth={treatment === "outline" ? .22 : 0}
        transform={`skewX(${slant})`}
        vectorEffect="non-scaling-stroke"
      >
        <Glyphs name={name} variant={variant} />
      </g>
    </svg>
  );
}
