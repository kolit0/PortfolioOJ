// True 3D Raymarched Volumetric Cumulus Clouds (11 IGN-jittered steps, 60 FPS)
// + 3-Layer Faceted Alpine Mountains (World-locked Spherical Coordinates, 3D Facet Normals & Valley Mist)
// + Dual-Zone Bliss / Pixabay 4K Sunset Sky + Clean Non-Deforming Mouse Vapor Dispersal + ACES Filmic

export const SKY_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

export const SKY_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uCloudTime;
uniform vec2 uMouseNDC;
uniform vec2 uCloudCursorNDC;
uniform float uCloudDisperse;
uniform float uGoldenMix; // 0.0 = 'bliss', 1.0 = 'golden'

uniform vec3 uCamForward;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uTanHalfFov;
uniform float uAspect;

// --- Fast Hash, 2D/3D Value Noise & FBM ---
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.05 + vec2(11.3, 27.9);
    a *= 0.48;
  }
  return v;
}

float hash31(vec3 p) {
  float n = dot(p, vec3(1.0, 57.0, 113.0));
  return fract(sin(n) * 43758.5453123);
}

float noise3D(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, u.x);
  float nx10 = mix(n010, n110, u.x);
  float nx01 = mix(n001, n101, u.x);
  float nx11 = mix(n011, n111, u.x);

  float nxy0 = mix(nx00, nx10, u.y);
  float nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z);
}

float fbm3D(vec3 p) {
  float v = 0.0;
  float a = 0.54;
  for (int i = 0; i < 3; i++) {
    v += a * noise3D(p);
    p = p * 2.07 + vec3(13.7, 29.3, 7.1);
    a *= 0.48;
  }
  return v;
}

float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * 3.14159265 * pow(max(0.001, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
}

// --- 3D Volumetric Cumulus Density (Multi-Scale Cauliflower Puffs, ~58% Coverage, Zero Stipple) ---
const float CLOUD_BOTTOM = 1.55;
const float CLOUD_TOP    = 2.95;
const float CLOUD_THICK  = 1.40;

float cloudWeather(vec2 xz) {
  float w1 = vnoise(xz * 0.48 + vec2(3.1, 7.4));
  float w2 = vnoise(xz * 1.08 - vec2(1.4, 5.2));
  // Rich field of distinct billowing cumulus groups with crisp azure sky openings
  return smoothstep(0.40, 0.72, w1 * 0.62 + w2 * 0.38);
}

float cloudDensityFast(vec3 p, float h, float disperse) {
  vec3 q = p;
  q.x += uCloudTime * 0.26;
  q.z += uCloudTime * 0.05;
  q.y -= uCloudTime * 0.036;

  float cov = cloudWeather(q.xz);
  if (cov <= 0.005) return 0.0;

  // Flat grounded condensation base + towering rounded cauliflower domes
  float env = smoothstep(0.0, 0.16, h) * smoothstep(1.0, 0.30, h);
  float n1 = noise3D(q * 1.15 + vec3(1.7, 0.4, 3.2));
  float n2 = noise3D(q * 2.55 + vec3(4.1, 2.3, 8.7));
  float billow = (1.0 - abs(n2 * 2.0 - 1.0));
  float puff = n1 * 0.58 + billow * 0.42;

  // Crisp cauliflower silhouette carving
  float d = (cov * env * (0.44 + 0.92 * puff) - 0.28) * 2.65;
  d -= disperse * 0.45;
  return max(0.0, d);
}

// --- 3-Layer Faceted Alpine Mountain Functions (World-Locked Spherical az, el) ---
float ridgedMtn(float x, float seed) {
  float v = 0.0;
  float a = 0.56;
  float f = 1.0;
  for (int i = 0; i < 4; i++) {
    float n = vnoise(vec2(x * f + seed, seed * 0.7 + float(i) * 4.3));
    float r = 1.0 - abs(n * 2.0 - 1.0);
    v += a * r * r;
    f *= 2.08;
    a *= 0.48;
  }
  return v;
}

float layer0FarHeight(float az) {
  float mask = smoothstep(-0.55, -0.05, az);
  float n = fbm3(vec2(az * 2.6 + 3.1, 5.4));
  return 0.015 + n * 0.068 * mask;
}

float layer1HeroHeight(float az) {
  float mask = smoothstep(-0.32, 0.15, az);
  float peaks = ridgedMtn(az * 2.8, 11.7);
  float spurs = fbm3(vec2(az * 6.5 + 2.3, 9.1)) * 0.25;
  return -0.008 + (peaks * 0.115 + spurs * 0.035) * mask;
}

float layer2NearHeight(float az) {
  float mask = smoothstep(-0.18, 0.28, az);
  float roll = fbm3(vec2(az * 3.4 + 7.2, 3.8));
  float pineMicro = (vnoise(vec2(az * 170.0, 2.0)) - 0.5) * 0.0020;
  return -0.014 + (roll * 0.062 + pineMicro) * mask;
}

// 2D alpine ridge/gully relief field across Layer 1 mountain face (fine rocky erosion detail)
float mtnRelief(float az, float el) {
  float r1 = 1.0 - abs(vnoise(vec2(az * 22.0 + el * 26.0, el * 34.0)) * 2.0 - 1.0);
  float r2 = 1.0 - abs(vnoise(vec2(az * 52.0 - el * 40.0, el * 68.0 + 5.1)) * 2.0 - 1.0);
  return r1 * 0.62 + r2 * 0.38;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0;

  // Very subtle, grounded sky parallax
  vec2 parallaxOffset = uMouseNDC * vec2(0.006, 0.004);
  vec2 rayScreen = ndc - parallaxOffset;

  vec3 rayDir = normalize(
    uCamForward +
    uCamRight * (rayScreen.x * uAspect * uTanHalfFov) +
    uCamUp * (rayScreen.y * uTanHalfFov)
  );

  // Early-out pixels hidden behind the foreground meadow (0 GPU cycles for clouds/mountains)
  if (rayDir.y < -0.06) {
    gl_FragColor = vec4(mix(vec3(0.60, 0.78, 0.94), vec3(0.75, 0.48, 0.28), uGoldenMix), 1.0);
    return;
  }

  // Unified left-back sun behind the rolling meadow crest
  vec3 sunDir = normalize(mix(vec3(-0.56, 0.23, -0.79), vec3(-0.60, 0.085, -0.79), uGoldenMix));
  float sunDot = max(dot(rayDir, sunDir), 0.0);

  // --- 1. Sky Dome Gradient (Bliss Cerulean vs. Dual-Zone Pixabay 4K Sunset) ---
  float skyT = clamp(rayDir.y, 0.0, 1.0);

  vec3 blissZenith = vec3(0.070, 0.380, 0.920);
  vec3 blissUpper  = vec3(0.175, 0.560, 1.150);
  vec3 blissLower  = vec3(0.500, 0.840, 1.240);
  vec3 blissHoriz  = vec3(0.980, 1.080, 1.200);

  vec3 blissSky = mix(blissHoriz, blissLower, smoothstep(0.00, 0.13, skyT));
  blissSky = mix(blissSky, blissUpper, smoothstep(0.11, 0.40, skyT));
  blissSky = mix(blissSky, blissZenith, smoothstep(0.36, 0.88, skyT));
  blissSky += vec3(0.95, 0.97, 1.0) * pow(sunDot, 7.0) * 0.12;
  blissSky += vec3(1.00, 0.99, 0.95) * pow(sunDot, 42.0) * 0.16;

  vec3 awayZenith = vec3(0.360, 0.405, 0.560);
  vec3 awayUpper  = vec3(0.490, 0.530, 0.700);
  vec3 awayMauve  = vec3(0.700, 0.620, 0.590);
  vec3 awayApric  = vec3(0.860, 0.540, 0.270);
  vec3 awayAmber  = vec3(0.780, 0.430, 0.190);

  vec3 goldAway = mix(awayAmber, awayApric, smoothstep(0.00, 0.08, skyT));
  goldAway = mix(goldAway, awayMauve, smoothstep(0.07, 0.22, skyT));
  goldAway = mix(goldAway, awayUpper, smoothstep(0.20, 0.48, skyT));
  goldAway = mix(goldAway, awayZenith, smoothstep(0.45, 0.90, skyT));

  vec3 sunTop    = vec3(0.480, 0.475, 0.620);
  vec3 sunRose   = vec3(0.790, 0.710, 0.680);
  vec3 sunButter = vec3(0.980, 0.790, 0.580);
  vec3 sunGold   = vec3(0.960, 0.810, 0.480);
  vec3 sunCore   = vec3(0.980, 0.680, 0.200);

  vec3 goldSunCol = mix(sunCore, sunGold, smoothstep(0.02, 0.14, skyT));
  goldSunCol = mix(goldSunCol, sunButter, smoothstep(0.12, 0.26, skyT));
  goldSunCol = mix(goldSunCol, sunRose, smoothstep(0.24, 0.46, skyT));
  goldSunCol = mix(goldSunCol, sunTop, smoothstep(0.44, 0.88, skyT));

  float sunColumn = pow(max(0.0, dot(normalize(vec3(rayDir.x, 0.0, rayDir.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z)))), 3.0);
  vec3 goldSky = mix(goldAway, goldSunCol, sunColumn * 0.85);
  goldSky += vec3(1.000, 0.780, 0.520) * pow(sunDot, 5.0) * 0.16;
  goldSky += vec3(1.000, 0.720, 0.240) * pow(sunDot, 22.0) * 0.18;
  goldSky += vec3(1.000, 0.960, 0.740) * pow(sunDot, 96.0) * 0.28;

  vec3 skyColor = mix(blissSky, goldSky, uGoldenMix);
  vec3 horizBase = mix(blissHoriz, mix(awayApric, sunButter, sunColumn * 0.65), uGoldenMix);

  // --- 2. Clean Non-Deforming Mouse Vapor Dispersal ---
  float dCursor = length(vec2((ndc.x - uCloudCursorNDC.x) * uAspect, ndc.y - uCloudCursorNDC.y));
  float wisp = 0.72 + 0.28 * vnoise(ndc * 7.5 + uCloudTime * 0.08);
  float disperse = exp(-dCursor * dCursor * 10.5) * uCloudDisperse * wisp;

  // --- 3. True 3D Raymarched Volumetric Cumulus Clouds + High Wispy Veil ---
  if (rayDir.y > 0.02) {
    float horizonFade = smoothstep(0.02, 0.13, rayDir.y);

    // Light high-altitude wispy veil above cumulus slab
    vec2 veilUV = rayDir.xz / (rayDir.y + 0.25) * 1.15 + vec2(uCloudTime * 0.014, uCloudTime * 0.004);
    float veilWarp = fbm3(veilUV * 0.75 + vec2(3.1, 8.4));
    vec2 organicVeil = vec2(veilUV.x * 1.1 + veilWarp * 0.55, veilUV.y * 1.85 - veilWarp * 0.45);
    float veilMask = smoothstep(0.54, 0.82, fbm3(organicVeil * 1.10)) * (1.0 - disperse * 0.60);
    vec3 veilCol = mix(vec3(1.04, 1.06, 1.10), vec3(0.988, 0.910, 0.840), uGoldenMix);
    skyColor = mix(skyColor, veilCol, veilMask * 0.26 * horizonFade);

    // 3D Horizontal Cloud Slab Raymarch (8 smooth steps, zero stipple grain + 1 sun-march sample)
    float denom = max(rayDir.y, 0.048);
    float tStart = CLOUD_BOTTOM / denom;
    float tEnd   = min(CLOUD_TOP / denom, tStart + 9.2);
    float dt     = (tEnd - tStart) / 8.0;
    float t      = tStart + dt * 0.5;

    float dualHG = mix(hgPhase(sunDot, 0.74), hgPhase(sunDot, -0.25), 0.28);

    // Crisp photographic cumulus palettes (gleaming snow-white domes in Bliss, golden-amber in Sunset)
    vec3 blissBase   = vec3(0.410, 0.530, 0.690); // sculpted cool sky-blue flat bases
    vec3 blissMid    = vec3(1.020, 1.045, 1.080); // luminous silver-white flanks
    vec3 blissCrown  = vec3(1.620, 1.615, 1.595); // gleaming sunlit snow-white crowns post-ACES

    vec3 goldBase    = vec3(0.320, 0.280, 0.375); // cool plum-slate grounded bases
    vec3 goldMid     = vec3(0.980, 0.740, 0.530); // luminous warm apricot midtones
    vec3 goldCrown   = vec3(1.320, 0.920, 0.380); // glowing golden-amber domes

    vec3 cBase  = mix(blissBase, goldBase, uGoldenMix);
    vec3 cMid   = mix(blissMid, goldMid, uGoldenMix);
    vec3 cCrown = mix(blissCrown, goldCrown, uGoldenMix);
    vec3 cRim   = mix(vec3(1.35, 1.35, 1.32), vec3(1.24, 1.12, 0.70), uGoldenMix);

    vec3 accumLight = vec3(0.0);
    float totalTrans = 1.0;

    for (int i = 0; i < 8; i++) {
      if (totalTrans < 0.04) break;

      vec3 p = rayDir * t;
      float h = clamp((p.y - CLOUD_BOTTOM) / CLOUD_THICK, 0.0, 1.0);
      float density = cloudDensityFast(p, h, disperse);

      if (density > 0.005) {
        // 1 fast directional sun-march sample for crisp 3D dome self-shadowing
        vec3 pSun = p + sunDir * 0.48;
        float hSun = clamp((pSun.y - CLOUD_BOTTOM) / CLOUD_THICK, 0.0, 1.0);
        float sunDepth = cloudDensityFast(pSun, hSun, disperse) * 1.10;

        // Beer-Lambert + multi-scatter + Powder-Sugar illumination
        float trans = exp(-sunDepth * 1.30) * 0.76 + exp(-sunDepth * 0.40) * 0.24;
        float powder = 1.0 - exp(-density * 3.8);
        float lightMix = clamp(trans * (0.62 + 0.38 * powder) * (0.45 + 0.55 * h), 0.0, 1.0);

        vec3 ambientCol = mix(cBase, cMid, smoothstep(0.0, 0.55, h));
        vec3 sampleCol  = mix(ambientCol, cCrown, smoothstep(0.12, 0.74, lightMix));
        sampleCol += cRim * clamp(dualHG * 0.38, 0.0, 0.95) * trans * (0.35 + 0.65 * powder) * mix(0.40, 0.85, uGoldenMix);

        // Distant horizon clouds blend organically into atmospheric mist
        float distMist = smoothstep(8.5, 16.5, t);
        sampleCol = mix(sampleCol, horizBase, distMist * (1.0 - exp(-t * 0.040)));

        float stepAlpha = 1.0 - exp(-density * dt * 1.45);
        accumLight += totalTrans * sampleCol * stepAlpha;
        totalTrans *= (1.0 - stepAlpha);
      }

      t += dt;
    }

    float cloudVis = (1.0 - totalTrans) * horizonFade;
    skyColor = skyColor * (1.0 - cloudVis) + accumLight * horizonFade;
  }

  // --- 4. 3-Layer Faceted Alpine Mountains (World-Locked Spherical az, el — ZERO Lighting Bugs!) ---
  float az = atan(rayDir.x, -rayDir.z);
  float el = rayDir.y;

  if (el > -0.06 && el < 0.17 && az > -0.60) {
    // Layer 0: Far Alpine Horizon Range (soft aerial perspective haze)
    float h0 = layer0FarHeight(az);
    if (el < h0 + 0.003) {
      float in0 = 1.0 - smoothstep(h0 - 0.0014, h0 + 0.0014, el);
      float above0 = smoothstep(-0.06, -0.01, el);
      vec3 farBliss = mix(vec3(0.549, 0.639, 0.722), vec3(0.776, 0.831, 0.886), clamp((el / max(h0, 0.01)), 0.0, 1.0)); // #8CA3B8 -> #C6D4E2
      vec3 farGold  = vec3(0.788, 0.596, 0.471); // #C99878
      vec3 col0 = mix(farBliss, farGold, uGoldenMix);
      col0 = mix(horizBase, col0, 0.45 + 0.55 * smoothstep(-0.01, h0, el));
      skyColor = mix(skyColor, col0, in0 * above0 * smoothstep(-0.55, -0.15, az) * 0.90);
    }

    // Layer 1: Hero Faceted Alpine Massif (3D Facet Normal N_mtn + Cloud Sun-Breaks + Valley Mist)
    float h1 = layer1HeroHeight(az);
    if (el < h1 + 0.002) {
      float in1 = 1.0 - smoothstep(h1 - 0.0009, h1 + 0.0009, el);
      float above1 = smoothstep(-0.06, -0.01, el);

      // Finite differences on relief + macro ridge slope for true 3D faceted normal N_mtn
      float eps = 0.0045;
      float rC = mtnRelief(az, el);
      float rAz = mtnRelief(az + eps, el);
      float rEl = mtnRelief(az, el + eps);
      float dhAz = (layer1HeroHeight(az + 0.008) - layer1HeroHeight(az - 0.008)) / 0.016;

      vec3 N_mtn = normalize(vec3(
        -(rAz - rC) / eps * 0.42 - dhAz * 1.15,
        0.72,
        -(rEl - rC) / eps * 0.38 + 0.55
      ));

      float nDotSun = clamp(dot(N_mtn, sunDir) * 0.75 + 0.25, 0.0, 1.0);
      float cloudBreak = smoothstep(0.32, 0.70, fbm3(vec2(az * 3.2 + uCloudTime * 0.035, el * 6.0)));
      float sunlit = nDotSun * (0.45 + 0.55 * cloudBreak);

      // Sunlit alpine grass/pine + exposed limestone crags on steep upper faces
      float cragMask = smoothstep(h1 * 0.55, h1 * 0.95, el) * smoothstep(0.45, 0.85, rC);
      vec3 litGrassBliss = mix(vec3(0.353, 0.490, 0.204), vec3(0.537, 0.659, 0.259), sunlit); // #5A7D34 -> #89A842
      vec3 litGrassGold  = vec3(0.722, 0.596, 0.235); // #B8983C
      vec3 litRock       = mix(vec3(0.812, 0.812, 0.776), vec3(0.941, 0.776, 0.549), uGoldenMix); // #CFCFC6 / #F0C68C
      vec3 lit1 = mix(mix(litGrassBliss, litGrassGold, uGoldenMix), litRock, cragMask * 0.75);

      // Cool atmospheric steel-blue / glacial teal-indigo shadows (NEVER flat muddy grey!)
      vec3 shdBliss = mix(vec3(0.149, 0.282, 0.376), vec3(0.322, 0.447, 0.541), 0.5 + 0.5 * N_mtn.y); // #264860 -> #52728A
      vec3 shdGold  = mix(vec3(0.227, 0.231, 0.329), vec3(0.380, 0.333, 0.420), 0.5 + 0.5 * N_mtn.y); // #3A3B54 -> #61556B
      vec3 shd1 = mix(shdBliss, shdGold, uGoldenMix);

      vec3 col1 = mix(shd1, lit1, smoothstep(0.16, 0.84, sunlit));
      float rockGrain = (vnoise(vec2(az * 95.0, el * 130.0)) - 0.5) * 0.14;
      col1 *= (1.0 + rockGrain);

      // Height-dependent valley mist separating Layer 1 cleanly from Layer 0
      float valleyMist = exp(-(el + 0.01) * 28.0);
      col1 = mix(col1, horizBase, clamp(valleyMist * 0.58, 0.0, 0.72));

      skyColor = mix(skyColor, col1, in1 * above1 * smoothstep(-0.32, -0.02, az) * 0.97);
    }

    // Layer 2: Closer Sunlit Conifer/Pasture Foothill Ridge
    float h2 = layer2NearHeight(az);
    if (el < h2 + 0.002) {
      float in2 = 1.0 - smoothstep(h2 - 0.0009, h2 + 0.0009, el);
      float above2 = smoothstep(-0.06, -0.01, el);
      float dh2 = (layer2NearHeight(az + 0.008) - layer2NearHeight(az - 0.008)) / 0.016;
      float sunFace2 = clamp(0.52 - dh2 * 2.4, 0.0, 1.0);
      float cloudBreak2 = smoothstep(0.32, 0.70, fbm3(vec2(az * 3.2 + uCloudTime * 0.035 + 1.7, el * 6.0)));
      float litMix2 = sunFace2 * (0.50 + 0.50 * cloudBreak2);

      vec3 nearLitBliss = mix(vec3(0.294, 0.478, 0.173), vec3(0.482, 0.639, 0.243), litMix2); // #4B7A2C -> #7BA33E
      vec3 nearShdBliss = vec3(0.118, 0.235, 0.259); // #1E3C42 blue-pine shadow
      vec3 nearLitGold  = vec3(0.620, 0.530, 0.220);
      vec3 nearShdGold  = vec3(0.200, 0.235, 0.245);

      vec3 col2 = mix(mix(nearShdBliss, nearShdGold, uGoldenMix), mix(nearLitBliss, nearLitGold, uGoldenMix), smoothstep(0.18, 0.80, litMix2));
      float baseMist2 = exp(-(el + 0.015) * 32.0);
      col2 = mix(col2, horizBase, clamp(baseMist2 * 0.45, 0.0, 0.55));

      skyColor = mix(skyColor, col2, in2 * above2 * smoothstep(-0.18, 0.06, az) * 0.98);
    }
  }

  // Smooth ACES filmic tone-mapping shoulder
  skyColor = (skyColor * (2.51 * skyColor + 0.03)) / (skyColor * (2.43 * skyColor + 0.59) + 0.14);
  skyColor = clamp(skyColor, 0.0, 1.0);

  gl_FragColor = vec4(skyColor, 1.0);
}
`;
