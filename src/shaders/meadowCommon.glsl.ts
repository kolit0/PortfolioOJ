// Shared GLSL noise, hillside trail mapping, and wind/pointer cantilever displacement
// Used identically by both Grass Blades and Wildflowers so they sway and part in unison.

export const MEADOW_COMMON_GLSL = /* glsl */ `
const vec2 WIND_DIR = vec2(0.8819, 0.4714); // normalize(vec2(0.88, 0.47))

vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289_2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute_3(vec3 x) { return mod289_3(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289_2(i);
  vec3 p = permute_3(permute_3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm2(vec2 p) {
  float val = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 2; i++) {
    val += amp * snoise(p);
    p = rot * p * 2.07 + vec2(17.1, 31.7);
    amp *= 0.45;
  }
  return val;
}

vec2 worldToTrailUV(vec2 xz) {
  return vec2((xz.x + 18.0) / 36.0, (xz.y + 18.0) / 27.0);
}

struct MeadowDisp {
  vec3 offset;
  vec2 bendDir;
  float bendMag;
  float gust;
  float mouseAmount;
};

// Computes length-preserving cantilever arc displacement for normalized height h in [0, 1].
// At h = 0 (root), offset is strictly (0, 0, 0) so blades are always anchored to the terrain.
MeadowDisp computeMeadowDisp(
  vec3 basePos,
  float totalHeight,
  float h,
  float phase,
  float stiffness,
  float time,
  float windStrength,
  sampler2D trailTex
) {
  MeadowDisp res;

  // 1. Calm, languid 4-6s rolling summer breeze + broad wave trains
  float windCoord = dot(basePos.xz, WIND_DIR);
  float eddy = fbm2(basePos.xz * 0.075 - WIND_DIR * time * 0.22);

  float baseBreeze = 0.05 + 0.03 * sin(time * 0.85 + windCoord * 0.18 + eddy * 0.9);

  float phase1 = fract(windCoord * 0.038 - time * 0.16 + eddy * 0.28);
  float gust1 = exp(-pow((phase1 - 0.5) * 3.2, 2.0));

  float phase2 = fract(windCoord * 0.064 - time * 0.24 - eddy * 0.22 + 0.41);
  float gust2 = exp(-pow((phase2 - 0.5) * 3.8, 2.0)) * 0.45;

  float gust = clamp(gust1 + gust2, 0.0, 1.15);

  // Soft organic blade sway instead of jittery buzz
  float sway = sin(time * 2.3 + phase * 6.28318 + windCoord * 0.7) * 0.025 * (0.5 + gust * 0.6);

  float windAngle = (baseBreeze + gust * 0.22 + sway) * windStrength * stiffness;

  // Slight cross-wind swirl from eddy
  vec2 windPerp = vec2(-WIND_DIR.y, WIND_DIR.x);
  vec2 windVec = (WIND_DIR + windPerp * (eddy * 0.22)) * windAngle;

  // Gentle permanent botanical rest arch even when windStrength == 0.0
  float yawAngle = phase * 6.28318;
  vec2 restArch = vec2(cos(yawAngle), sin(yawAngle)) * 0.10;

  // 2. Clean, subtle interactive pointer ripple DataTexture
  vec2 trailUV = worldToTrailUV(basePos.xz);
  float inBounds =
    smoothstep(0.0, 0.06, trailUV.x) * (1.0 - smoothstep(0.94, 1.0, trailUV.x)) *
    smoothstep(0.0, 0.06, trailUV.y) * (1.0 - smoothstep(0.94, 1.0, trailUV.y));

  vec4 trailSample = texture2D(trailTex, clamp(trailUV, 0.004, 0.996));
  vec2 mouseVec = (trailSample.rg * 2.0 - 1.0) * 0.48 * inBounds;
  float mouseAmt = clamp(length(mouseVec), 0.0, 0.60);

  // Combine botanical rest arch + breeze + subtle mouse ripple
  vec2 totalVec = restArch + windVec + mouseVec;
  float bendMag = clamp(length(totalVec), 0.0, 0.58);
  vec2 bendDir = (bendMag > 0.0001) ? (totalVec / bendMag) : WIND_DIR;

  // 3. Length-preserving cantilever arc bending (strictly anchored at h = 0)
  float arcCurve = pow(h, 1.85);
  float theta = bendMag * arcCurve;
  float horiz = totalHeight * (0.58 * sin(theta) + 0.10 * theta * h);
  float vert = totalHeight * h * cos(theta * 0.62);

  res.offset = vec3(bendDir.x * horiz, vert, bendDir.y * horiz);
  res.bendDir = bendDir;
  res.bendMag = bendMag;
  res.gust = gust;
  res.mouseAmount = mouseAmt;
  return res;
}
`;
