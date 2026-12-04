import { Color, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from "three";
import { clamp01, ramp } from "./cinematic-shot-plan";

export type S01StripeVariant = "off" | "precision" | "bold";

type StripeControls = {
  visible?: boolean;
  opacity?: number;
  offset?: number;
  reveal?: number;
  maskProgress?: number;
};

// H3.1.1-R5 — one opaque, screen-space graphic layer between the atmosphere
// and character. Fragment discard keeps the rest of the atmosphere visible
// without moving this plane into Three's post-character transparent pass.
export function createS01IndustrialStripes(scene: Scene, variant: Exclude<S01StripeVariant, "off">) {
  const bold = variant === "bold" ? 1 : 0;
  const uniforms = {
    uResolution: { value: new Vector2(1, 1) },
    uBold: { value: bold },
    uAcid: { value: new Color("#B6FF00") },
    uBlack: { value: new Color("#080A08") },
    uVisible: { value: 1 },
    uOpacity: { value: 1 },
    uOffset: { value: 0 },
    uReveal: { value: 1 },
    uMaskProgress: { value: 1 },
  };
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    transparent: false,
    vertexShader: `
      void main() {
        gl_Position = vec4(position.xy, 0.998, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 uResolution;
      uniform float uBold;
      uniform vec3 uAcid;
      uniform vec3 uBlack;
      uniform float uVisible;
      uniform float uOpacity;
      uniform float uOffset;
      uniform float uReveal;
      uniform float uMaskProgress;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 345.45));
        p += dot(p, p + 34.345);
        return fract(p.x * p.y);
      }

      void main() {
        if (uVisible < 0.5 || uOpacity <= 0.001) discard;

        vec2 resolution = max(uResolution, vec2(1.0));
        vec2 uv = gl_FragCoord.xy / resolution;
        vec2 p = uv - 0.5;
        p.x *= resolution.x / resolution.y;

        float mobileScale = mix(0.84, 1.0, smoothstep(0.58, 1.05, resolution.x / resolution.y));
        float bandHeight = mix(0.25, 0.295, uBold) * mobileScale * max(uMaskProgress, 0.001);
        float bandCenter = 0.54;
        if (abs(uv.y - bandCenter) > bandHeight * 0.5 || uv.x > uReveal) discard;

        // Constant x - .84y forms rising stripes at approximately 50 degrees.
        // Values are normalized to viewport height so the graphic scales as a
        // single composition rather than becoming a dense line texture.
        float period = mix(0.108, 0.142, uBold);
        float brightRatio = mix(0.58, 0.62, uBold);
        float phase = fract((p.x - p.y * 0.84 + uOffset) / period);
        float edge = max(fwidth(phase) * 0.72, 0.001);
        float acidMask = 1.0 - smoothstep(brightRatio - edge, brightRatio + edge, phase);

        // Opaque screen-door coverage preserves correct pre-character ordering
        // if a future timeline animates opacity. R5 always renders at 1.0.
        float coverage = hash21(floor(gl_FragCoord.xy));
        if (coverage > uOpacity) discard;

        vec3 color = mix(uBlack, uAcid, acidMask);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const plane = new Mesh(geometry, material);
  plane.frustumCulled = false;
  plane.renderOrder = -110;
  scene.add(plane);
  let cssHeight = 1;

  return {
    resize(width: number, height: number, pixelRatio: number) {
      uniforms.uResolution.value.set(width * pixelRatio, height * pixelRatio);
      cssHeight = Math.max(1, height);
    },
    setTime(elapsedSeconds: number, intensity: number) {
      const amount = Math.max(0, Math.min(1, intensity));
      uniforms.uOffset.value = elapsedSeconds * 9 * amount / cssHeight;
    },
    setTransitionProgress(progress: number) {
      const p = clamp01(progress);
      const geometricExit = ramp(p, .24, .45);
      uniforms.uReveal.value = 1 - geometricExit;
      uniforms.uMaskProgress.value = 1 - geometricExit * .22;
      uniforms.uOpacity.value = 1 - ramp(p, .34, .45);
    },
    setControls(controls: StripeControls) {
      if (controls.visible !== undefined) uniforms.uVisible.value = controls.visible ? 1 : 0;
      if (controls.opacity !== undefined) uniforms.uOpacity.value = Math.min(1, Math.max(0, controls.opacity));
      if (controls.offset !== undefined) uniforms.uOffset.value = controls.offset;
      if (controls.reveal !== undefined) uniforms.uReveal.value = Math.min(1, Math.max(0, controls.reveal));
      if (controls.maskProgress !== undefined) uniforms.uMaskProgress.value = Math.min(1, Math.max(0, controls.maskProgress));
    },
    dispose() {
      scene.remove(plane);
      geometry.dispose();
      material.dispose();
    },
  };
}
