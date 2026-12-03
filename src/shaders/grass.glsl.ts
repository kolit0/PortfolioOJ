import { MEADOW_COMMON_GLSL } from './meadowCommon.glsl';

export const GRASS_VERTEX_SHADER = /* glsl */ `
attribute vec3 aOffset;
attribute vec2 aScale;     // x = height, y = width
attribute float aRotation;
attribute float aPhase;

uniform float uTime;
uniform float uCloudTime;
uniform float uWindStrength;
uniform sampler2D uTrailTex;
uniform vec3 uCameraPos;

varying float vHeightT;
varying float vBendMag;
varying float vGust;
varying float vMouseAmt;
varying float vPhase;
varying float vCloudLight;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

${MEADOW_COMMON_GLSL}

void main() {
  float h = position.y; // [0.0, 1.0]
  float bladeH = aScale.x;
  float distToCam = length(uCameraPos - aOffset);
  // Distance-adaptive width & tip taper prevents sub-pixel horizon fuzz speckles
  float bladeW = max(aScale.y, distToCam * 0.0020);
  float minTaper = mix(0.04, 0.22, smoothstep(8.0, 26.0, distToCam));
  float taper = max(minTaper, 1.0 - pow(h, 1.12));
  float localX = position.x * bladeW * taper;

  // Random yaw around Y
  float c = cos(aRotation);
  float s = sin(aRotation);
  vec3 rotatedLocal = vec3(localX * c, 0.0, localX * s);

  // Stiffness: taller stalks flex slightly more
  float stiffness = mix(0.92, 1.16, clamp((bladeH - 0.35) / 0.45, 0.0, 1.0));

  MeadowDisp disp = computeMeadowDisp(
    aOffset,
    bladeH,
    h,
    aPhase,
    stiffness,
    uTime,
    uWindStrength,
    uTrailTex
  );

  // Base position + cantilever arc displacement
  vec3 worldPos = aOffset + rotatedLocal + disp.offset;

  // Rotate blade normal with yaw + tilt along bendDir as blade bends
  vec3 baseNormal = normalize(vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c));
  float tiltAngle = disp.bendMag * (0.35 + 0.65 * h);
  vec3 bentNormal = normalize(mix(
    baseNormal,
    vec3(disp.bendDir.x * 0.45, 0.88, disp.bendDir.y * 0.45),
    clamp(tiltAngle * 0.68, 0.0, 0.85)
  ));

  vHeightT = h;
  vBendMag = disp.bendMag;
  vGust = disp.gust;
  vMouseAmt = disp.mouseAmount;
  vPhase = aPhase;
  vCloudLight = smoothstep(-0.35, 0.35, fbm2(worldPos.xz * 0.045 + vec2(uCloudTime * 0.024, uCloudTime * 0.007)));
  vWorldNormal = bentNormal;
  vWorldPos = worldPos;

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

export const GRASS_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uCameraPos;
uniform float uGoldenMix;
uniform float uTime;

varying float vHeightT;
varying float vBendMag;
varying float vGust;
varying float vMouseAmt;
varying float vPhase;
varying float vCloudLight;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  // Photorealistic warm-emerald summer meadow palette (ZERO black fragments!)
  vec3 cDeepRoot = vec3(0.176, 0.290, 0.094); // #2d4a18
  vec3 cBaseRoot = vec3(0.227, 0.369, 0.118); // #3a5e1e
  vec3 cMid      = vec3(0.329, 0.541, 0.153); // #4e7b23 -> Bliss #5b9a2a
  vec3 cTip      = vec3(0.620, 0.757, 0.282); // #8fb63e -> sunlit #b5cd57

  // Subtle golden-hour warmth when uGoldenMix -> 1
  cMid = mix(cMid, vec3(0.36, 0.48, 0.12), uGoldenMix * 0.65);
  cTip = mix(cTip, vec3(0.74, 0.72, 0.22), uGoldenMix * 0.70);

  // Per-blade organic hue/brightness micro-variation
  float micro = (vPhase - 0.5) * 0.14;
  vec3 baseCol = mix(cDeepRoot, cBaseRoot, smoothstep(0.0, 0.28, vHeightT));
  baseCol = mix(baseCol, cMid, smoothstep(0.24, 0.60, vHeightT));
  baseCol = mix(baseCol, cTip * (1.0 + micro), smoothstep(0.52, 1.0, vHeightT));

  // Taller seed-head blades gently warm upper tip toward straw-olive (#b8b068)
  if (vPhase > 0.90) {
    vec3 strawOlive = vec3(0.722, 0.690, 0.408); // #b8b068
    baseCol = mix(baseCol, strawOlive, smoothstep(0.75, 1.0, vHeightT) * 0.75);
  }

  // Subtle warm chartreuse breeze-wave sheen across midground hillside
  vec3 sssInner = vec3(0.612, 0.839, 0.220); // #9cd638
  vec3 sssPeak  = vec3(0.831, 0.922, 0.471); // #d4eb78
  sssPeak = mix(sssPeak, vec3(0.98, 0.85, 0.38), uGoldenMix * 0.65);

  float bendHighlight = smoothstep(0.14, 0.55, vBendMag);
  float gustWave = clamp(smoothstep(0.15, 0.95, vGust) * 0.75 + vMouseAmt * 0.65, 0.0, 1.0);
  float sssFactor = clamp((bendHighlight * 0.45 + gustWave * 0.55) * smoothstep(0.22, 0.94, vHeightT), 0.0, 1.0);
  vec3 sssColor = mix(sssInner, sssPeak, smoothstep(0.35, 0.95, sssFactor));

  vec3 col = mix(baseCol, sssColor, sssFactor * 0.42);

  // Unified left-back sun vector + wrapped half-Lambert lighting + gentle root AO
  vec3 sunDir = normalize(mix(vec3(-0.56, 0.23, -0.79), vec3(-0.60, 0.085, -0.79), uGoldenMix));
  vec3 viewDir = normalize(uCameraPos - vWorldPos);
  vec3 n = normalize(vWorldNormal);
  if (!gl_FrontFacing) n = -n;

  float wrapNdotL = dot(n, sunDir) * 0.5 + 0.5;
  float rootAO = mix(0.68, 1.0, smoothstep(0.0, 0.50, vHeightT));
  col *= (0.74 + 0.34 * wrapNdotL) * rootAO;

  // Soft drifting cloud-shadow & sunbeam dapples (computed per-vertex for 60 FPS)
  float sunPatch = vCloudLight;
  vec3 shadeTint = mix(vec3(0.424, 0.659, 0.910), vec3(0.475, 0.510, 0.690), uGoldenMix); // #6ca8e8 / #7982B0
  col = mix(col * shadeTint * 1.15, col * 1.12, sunPatch);

  // Backlit sun rim-light & crisp micro-specular glints on sunlit left slope & upper tips
  float leftSlope = smoothstep(10.0, -10.0, vWorldPos.x);
  float backlit = pow(max(dot(viewDir, -sunDir), 0.0), 4.0);
  float tipMask = smoothstep(0.45, 1.0, vHeightT);
  vec3 rimGold = mix(vec3(0.902, 0.961, 0.596), mix(vec3(1.000, 0.729, 0.290), vec3(1.000, 0.890, 0.541), backlit), uGoldenMix); // #e6f598 / #FFBA4A -> #FFE38A

  vec3 halfVec = normalize(sunDir + viewDir);
  float spec = pow(max(dot(n, halfVec), 0.0), 22.0);
  float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.5);
  col += rimGold * (backlit * 0.42 + spec * 0.30 + fresnel * 0.12) * (0.55 + 0.45 * leftSlope) * tipMask * (0.45 + 0.55 * sunPatch);

  // Keep crest (z < -9.0) 100% solid opaque grass with zero horizon haze washout
  float dist = length(uCameraPos - vWorldPos);
  float fog = smoothstep(22.0, 38.0, dist) * smoothstep(-13.0, -9.0, vWorldPos.z);
  vec3 fogCol = mix(vec3(0.45, 0.72, 0.88), vec3(0.88, 0.68, 0.50), uGoldenMix);
  col = mix(col, fogCol, fog * 0.12);

  gl_FragColor = vec4(col, 1.0);
}
`;

export const TERRAIN_VERTEX_SHADER = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vNormal;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uCloudTime;
uniform float uWindStrength;
uniform float uGoldenMix;
uniform vec3 uCameraPos;
uniform float uBgMix;

varying vec3 vWorldPos;
varying vec3 vNormal;

${MEADOW_COMMON_GLSL}

void main() {
  // Seamless warm-emerald ground bed (#2d4a18 -> #528524 -> #6ea534) with high-freq grass grain
  float windCoord = dot(vWorldPos.xz, WIND_DIR);
  float eddy = fbm2(vWorldPos.xz * 0.075 - WIND_DIR * uTime * 0.22);
  float phase1 = fract(windCoord * 0.038 - uTime * 0.16 + eddy * 0.28);
  float gust = exp(-pow((phase1 - 0.5) * 3.2, 2.0)) * clamp(uWindStrength, 0.0, 2.0);

  float grain = snoise(vWorldPos.xz * 18.0) * 0.5 + 0.5;

  vec3 darkBed = vec3(0.176, 0.290, 0.094); // #2d4a18
  vec3 litBed  = mix(vec3(0.322, 0.522, 0.141), vec3(0.42, 0.48, 0.12), uGoldenMix * 0.7); // #528524
  vec3 gustBed = mix(vec3(0.431, 0.647, 0.204), vec3(0.68, 0.68, 0.20), uGoldenMix * 0.65); // #6ea534

  vec3 sunDir = normalize(mix(vec3(-0.56, 0.23, -0.79), vec3(-0.60, 0.085, -0.79), uGoldenMix));
  float ndotl = clamp(dot(normalize(vNormal), sunDir) * 0.5 + 0.5, 0.0, 1.0);

  vec3 col = mix(darkBed, litBed, smoothstep(0.22, 0.88, ndotl * 0.75 + grain * 0.28));
  col = mix(col, gustBed, clamp(gust * 0.38, 0.0, 0.55));

  // Synced cloud-shadow & sunbeam dapples
  float dapple = smoothstep(0.28, 0.72, fbm2(vWorldPos.xz * 0.045 + vec2(uCloudTime * 0.024, uCloudTime * 0.007)));
  vec3 shadeTint = mix(vec3(0.424, 0.659, 0.910), vec3(0.475, 0.510, 0.690), uGoldenMix);
  col = mix(col * shadeTint * 1.15, col * 1.10, dapple);

  float dist = length(uCameraPos - vWorldPos);
  float fgFog = smoothstep(22.0, 38.0, dist) * smoothstep(-13.0, -9.0, vWorldPos.z);
  vec3 fgFogCol = mix(vec3(0.45, 0.72, 0.88), vec3(0.88, 0.68, 0.50), uGoldenMix);
  col = mix(col, fgFogCol, fgFog * 0.12 * (1.0 - uBgMix));

  if (uBgMix > 0.01) {
    float bgFog = smoothstep(26.0, 52.0, dist);
    vec3 bgHazeCol = mix(vec3(0.72, 0.80, 0.86), vec3(0.83, 0.72, 0.52), uGoldenMix);
    col = mix(col, bgHazeCol, (0.42 + bgFog * 0.34) * uBgMix);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

// Ultra-lightweight 1-triangle distant grass shader (no trailTex, simplified breeze, atmospheric haze)
export const BG_GRASS_VERTEX_SHADER = /* glsl */ `
attribute vec3 aOffset;
attribute vec2 aScale; // x = height, y = width
attribute float aPhase;

uniform float uTime;
uniform float uWindStrength;

varying float vHeightT;
varying float vGust;
varying float vPhase;
varying float vDist;

const vec2 BG_WIND_DIR = vec2(0.8819, 0.4714);

void main() {
  float h = position.y;
  float windCoord = dot(aOffset.xz, BG_WIND_DIR);
  float phase1 = fract(windCoord * 0.038 - uTime * 0.16);
  float gust = exp(-pow((phase1 - 0.5) * 3.0, 2.0));
  float sway = (0.08 + gust * 0.24 + 0.03 * sin(uTime * 2.1 + aPhase * 6.28318)) * uWindStrength;

  float bend = clamp(sway * h * h, 0.0, 0.55);
  vec3 offset = vec3(
    BG_WIND_DIR.x * aScale.x * 0.55 * bend,
    aScale.x * h * cos(bend * 0.55),
    BG_WIND_DIR.y * aScale.x * 0.55 * bend
  );

  float taper = 1.0 - h * 0.88;
  vec3 worldPos = aOffset + vec3(position.x * aScale.y * taper, 0.0, 0.0) + offset;

  vHeightT = h;
  vGust = gust;
  vPhase = aPhase;
  vDist = length(cameraPosition - worldPos);
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

export const BG_GRASS_FRAGMENT_SHADER = /* glsl */ `
precision mediump float;

uniform float uGoldenMix;

varying float vHeightT;
varying float vGust;
varying float vPhase;
varying float vDist;

void main() {
  vec3 cRoot = vec3(0.20, 0.34, 0.11);
  vec3 cMid  = mix(vec3(0.33, 0.54, 0.15), vec3(0.38, 0.48, 0.13), uGoldenMix * 0.65);
  vec3 cTip  = mix(vec3(0.62, 0.76, 0.28), vec3(0.75, 0.72, 0.24), uGoldenMix * 0.70);

  vec3 col = mix(cRoot, cMid, smoothstep(0.0, 0.5, vHeightT));
  col = mix(col, cTip * (0.94 + vPhase * 0.12), smoothstep(0.45, 1.0, vHeightT));
  col += mix(vec3(0.10, 0.14, 0.04), vec3(0.14, 0.11, 0.03), uGoldenMix) * vGust * vHeightT;

  // Soft atmospheric diffusion matching the distant hill horizon haze
  float bgFog = smoothstep(26.0, 52.0, vDist);
  vec3 bgHazeCol = mix(vec3(0.72, 0.80, 0.86), vec3(0.83, 0.72, 0.52), uGoldenMix);
  col = mix(col, bgHazeCol, 0.44 + bgFog * 0.34);

  gl_FragColor = vec4(col, 1.0);
}
`;
