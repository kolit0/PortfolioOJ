// Foreground Macro Bokeh (creamy flower & olive-green pillbox discs) + Sunlit Floating Pollen Specks
// Rendered in 1 particle draw call.

export const PARTICLES_VERTEX_SHADER = /* glsl */ `
attribute float aKind;  // 0.0 = cream bokeh, 1.0 = olive bokeh, 2.0 = pollen speck
attribute float aPhase;
attribute float aSize;

uniform float uTime;
uniform float uWindStrength;
uniform float uPixelRatio;
uniform vec2 uMouseNDC;

varying float vKind;
varying float vAlpha;

const vec2 WIND_DIR = vec2(0.8819, 0.4714);

void main() {
  vec3 pos = position;

  if (aKind < 1.5) {
    // Foreground macro bokeh: gentle organic float + subtle pointer parallax
    float t = uTime * 0.45 + aPhase * 6.28318;
    pos.x += sin(t * 0.7) * 0.14 + uMouseNDC.x * 0.18;
    pos.y += cos(t * 0.55) * 0.09 + uMouseNDC.y * 0.10;
    vAlpha = (aKind < 0.5) ? 0.24 : 0.20;
  } else {
    // Sunlit pollen specks launching diagonally during wind gusts
    float speed = (0.35 + 0.55 * aPhase) * max(0.15, uWindStrength);
    float travel = mod(uTime * speed + aPhase * 14.0, 14.0);
    pos.xz += WIND_DIR * (travel - 7.0) * 0.85;
    pos.y += sin(uTime * 1.8 + aPhase * 12.0) * 0.18 + travel * 0.045;
    // Fade in and out smoothly over cycle
    float cycle = travel / 14.0;
    vAlpha = sin(cycle * 3.14159) * 0.72 * clamp(0.4 + 0.6 * uWindStrength, 0.25, 1.0);
  }

  vKind = aKind;
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float distScale = (aKind < 1.5) ? (7.5 / max(-mvPos.z, 1.5)) : (11.0 / max(-mvPos.z, 2.0));
  gl_PointSize = aSize * uPixelRatio * distScale;
}
`;

export const PARTICLES_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uFlowerGlow;
uniform float uGoldenMix;

varying float vKind;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv) * 2.0; // [0, ~1.414]
  if (r > 1.0) discard;

  vec3 col;
  float alpha;

  if (vKind < 1.5) {
    // Soft pillbox bokeh disc with gentle bright rim
    float disc = 1.0 - smoothstep(0.72, 1.0, r);
    float rim = smoothstep(0.55, 0.88, r) * (1.0 - smoothstep(0.88, 1.0, r));
    alpha = (disc * 0.82 + rim * 0.32) * vAlpha;

    if (vKind < 0.5) {
      // Creamy flower bokeh
      col = mix(vec3(0.94, 0.95, 0.88), vec3(1.0, 0.91, 0.76), uGoldenMix * 0.55) * mix(1.0, uFlowerGlow, 0.4);
    } else {
      // Olive-green leaf bokeh
      col = mix(vec3(0.42, 0.72, 0.14), vec3(0.62, 0.68, 0.16), uGoldenMix * 0.6);
    }
  } else {
    // Crisp glowing sunlit pollen speck
    float glow = exp(-r * r * 4.5);
    alpha = glow * vAlpha;
    col = mix(vec3(0.98, 0.96, 0.76), vec3(1.0, 0.88, 0.52), uGoldenMix * 0.6);
  }

  gl_FragColor = vec4(col, alpha);
}
`;
