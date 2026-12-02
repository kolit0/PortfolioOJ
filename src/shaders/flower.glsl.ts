import { MEADOW_COMMON_GLSL } from './meadowCommon.glsl';

export const FLOWER_VERTEX_SHADER = /* glsl */ `
attribute vec3 aOffset;
attribute vec2 aScale;     // x = stemHeight, y = headScale
attribute float aRotation;
attribute float aPhase;
attribute float aPartType; // 0.0 = stem, 1.0 = petal, 2.0 = center

uniform float uTime;
uniform float uCloudTime;
uniform float uWindStrength;
uniform sampler2D uTrailTex;
uniform vec3 uCameraPos;

varying float vPartType;
varying float vStemT;
varying float vPhase;
varying float vBendMag;
varying float vCloudLight;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

${MEADOW_COMMON_GLSL}

void main() {
  float stemH = aScale.x;
  float headScale = aScale.y;
  float c = cos(aRotation);
  float s = sin(aRotation);

  vec3 worldPos;
  vec3 worldNormal;
  float bendMagOut = 0.0;

  if (aPartType < 0.5) {
    // Stem vertex: position.y in [0, 1]
    float h = clamp(position.y, 0.0, 1.0);
    MeadowDisp disp = computeMeadowDisp(
      aOffset,
      stemH,
      h,
      aPhase,
      0.95,
      uTime,
      uWindStrength,
      uTrailTex
    );
    vec3 localXZ = vec3(position.x * c - position.z * s, 0.0, position.x * s + position.z * c);
    worldPos = aOffset + localXZ + disp.offset;
    worldNormal = normalize(vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c));
    vStemT = h;
    bendMagOut = disp.bendMag;
  } else {
    // Flower head (petals + golden center): attached to stem tip (h = 1.0)
    MeadowDisp dispTip = computeMeadowDisp(
      aOffset,
      stemH,
      1.0,
      aPhase,
      0.95,
      uTime,
      uWindStrength,
      uTrailTex
    );

    // Subtle perspective boost in mid-ground so 5-petal rosettes remain legible
    float distToCam = length(uCameraPos - aOffset);
    float distScale = 1.0 + clamp((distToCam - 4.5) * 0.026, 0.0, 0.48);

    // Local head coordinates relative to (0, 1, 0)
    vec3 headLocal = vec3(position.x, position.y - 1.0, position.z) * headScale * distScale;
    // Rotate around Y by instance yaw
    vec3 headRotY = vec3(
      headLocal.x * c - headLocal.z * s,
      headLocal.y,
      headLocal.x * s + headLocal.z * c
    );
    vec3 normRotY = vec3(
      normal.x * c - normal.z * s,
      normal.y,
      normal.x * s + normal.z * c
    );

    // Tilt head along bent stem tip tangent
    float thetaTip = dispTip.bendMag;
    vec3 tipUp = normalize(vec3(
      dispTip.bendDir.x * sin(thetaTip * 0.85),
      cos(thetaTip * 0.78),
      dispTip.bendDir.y * sin(thetaTip * 0.85)
    ));
    // Construct smooth orthonormal basis from tipUp
    vec3 upY = tipUp;
    vec3 tangentX = normalize(cross(vec3(0.0, 0.0, 1.0), upY));
    if (length(cross(vec3(0.0, 0.0, 1.0), upY)) < 0.001) {
      tangentX = vec3(1.0, 0.0, 0.0);
    }
    vec3 bitangentZ = normalize(cross(tangentX, upY));
    // Re-orthonormalize relative to world XZ so yaw doesn't twist abruptly
    vec3 tiltedPos = tangentX * headRotY.x + upY * headRotY.y + bitangentZ * headRotY.z;
    vec3 tiltedNorm = normalize(tangentX * normRotY.x + upY * normRotY.y + bitangentZ * normRotY.z);

    // Keep refRight unused-free by using it? No, GLSL doesn't warn, but let's remove unused refRight cleanly:
    worldPos = aOffset + dispTip.offset + tiltedPos;
    worldNormal = tiltedNorm;
    vStemT = 1.0;
    bendMagOut = dispTip.bendMag;
  }

  vPartType = aPartType;
  vPhase = aPhase;
  vBendMag = bendMagOut;
  vCloudLight = smoothstep(-0.35, 0.35, fbm2(worldPos.xz * 0.045 + vec2(uCloudTime * 0.024, uCloudTime * 0.007)));
  vWorldNormal = worldNormal;
  vWorldPos = worldPos;

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

export const FLOWER_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uCameraPos;
uniform float uFlowerGlow;
uniform float uGoldenMix;

varying float vPartType;
varying float vStemT;
varying float vPhase;
varying float vBendMag;
varying float vCloudLight;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 sunDir = normalize(mix(vec3(-0.56, 0.23, -0.79), vec3(-0.60, 0.085, -0.79), uGoldenMix));
  vec3 viewDir = normalize(uCameraPos - vWorldPos);
  vec3 n = normalize(vWorldNormal);
  if (!gl_FrontFacing) n = -n;

  float ndotl = max(dot(n, sunDir), 0.0);
  float sunPatch = vCloudLight;
  float backlit = pow(max(dot(viewDir, -sunDir), 0.0), 4.0);
  vec3 col;

  if (vPartType < 0.5) {
    // Slender stem (warm moss-olive -> sunlit emerald, never black)
    vec3 sRoot = vec3(0.176, 0.290, 0.094);
    vec3 sTip  = vec3(0.380, 0.580, 0.170);
    float wrap = dot(n, sunDir) * 0.5 + 0.5;
    col = mix(sRoot, sTip, vStemT) * (0.76 + 0.30 * wrap);
  } else if (vPartType < 1.5) {
    // White oxeye daisies (#f7f9f4), plus ~8% subtle lilac (#b6a3ec) & ~6% buttercup (#ebc934) accents
    vec3 petalCream = vec3(0.969, 0.976, 0.957); // #f7f9f4
    vec3 petalBase  = vec3(0.875, 0.910, 0.824); // #dfe8d2

    if (vPhase > 0.94) {
      // ~6% tiny buttercup yellow accent
      petalCream = vec3(0.922, 0.788, 0.204); // #ebc934
      petalBase  = vec3(0.780, 0.630, 0.140);
    } else if (vPhase > 0.86) {
      // ~8% subtle summer lilac accent
      petalCream = vec3(0.714, 0.639, 0.925); // #b6a3ec
      petalBase  = vec3(0.560, 0.490, 0.780);
    }

    petalCream = mix(petalCream, vec3(1.0, 0.91, 0.78), uGoldenMix * 0.50);

    // Subtle backlit translucency + uFlowerGlow boost
    float wrapLight = clamp(dot(n, sunDir) * 0.5 + 0.5, 0.0, 1.0);
    float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.0) * 0.16;

    col = mix(petalBase, petalCream, 0.52 + 0.48 * wrapLight);
    col *= (0.84 + 0.28 * wrapLight + backlit * 0.32 + rim) * uFlowerGlow;
    vec3 sunRim = mix(vec3(0.90, 0.96, 0.60), vec3(1.00, 0.89, 0.54), uGoldenMix);
    col += sunRim * backlit * 0.24 * sunPatch;
  } else {
    // Warm golden-ochre center (#e5b82e)
    vec3 centerWarm = vec3(0.898, 0.722, 0.180); // #e5b82e
    vec3 centerSoft = vec3(0.769, 0.580, 0.145);
    col = mix(centerSoft, centerWarm, 0.45 + 0.55 * ndotl) * (0.86 + 0.26 * ndotl) * mix(1.0, uFlowerGlow, 0.40);
  }

  // Synced cloud-shadow & sunbeam dapple modulation (warm-ivory/pearl daisy shade, NEVER cool blue!)
  vec3 daisyShade = mix(vec3(0.875, 0.898, 0.863), vec3(0.922, 0.824, 0.722), uGoldenMix); // #dfe5dc / #ebd2b8
  vec3 stemShade  = mix(vec3(0.424, 0.659, 0.910), vec3(0.475, 0.510, 0.690), uGoldenMix);
  vec3 shadeTarget = (vPartType > 0.5 && vPartType < 1.5 && vPhase <= 0.86) ? col * daisyShade : col * stemShade * 1.15;
  col = mix(shadeTarget, col * 1.08, sunPatch);

  // Subtle distance haze (zero washout on crest)
  float dist = length(uCameraPos - vWorldPos);
  float fog = smoothstep(20.0, 36.0, dist) * smoothstep(-13.0, -9.0, vWorldPos.z);
  vec3 fogCol = mix(vec3(0.48, 0.74, 0.90), vec3(0.88, 0.68, 0.50), uGoldenMix);
  col = mix(col, fogCol, fog * 0.14);

  gl_FragColor = vec4(col, 1.0);
}
`;
