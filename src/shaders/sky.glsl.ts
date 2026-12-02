// Photorealistic Windows Bliss Sky + Pixabay 4K Golden Sunset Lighting Model
// + 3-Tier Volumetric-Look Clouds (Dual-Lobe HG + Beer-Powder Rim) + Clean Vapor Hover Dispersal
// + Two Crisp Multi-Layered Atmospheric Distant Foothills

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

// --- Fast Hash, Value Noise, Lean 3-Octave & 4-Octave FBM ---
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

float fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.03 + vec2(13.7, 29.3);
    a *= 0.5;
  }
  return v;
}

float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * 3.14159265 * pow(max(0.001, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
}

float fbmRidge(float x, float seed) {
  float v = 0.0;
  float a = 0.54;
  float f = 1.0;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(vec2(x * f + seed, seed * 0.7 + float(i) * 3.1));
    f *= 2.12;
    a *= 0.46;
  }
  return v;
}

float farRidgeHeight(float rx) {
  float mask = smoothstep(-0.35, 0.08, rx);
  return 0.012 + (fbmRidge(rx * 3.9, 4.2) * 0.070 + vnoise(vec2(rx * 16.0, 9.1)) * 0.014) * mask;
}

float nearFoothillHeight(float rx) {
  float mask = smoothstep(-0.22, 0.26, rx);
  float roll = fbmRidge(rx * 2.5, 17.5);
  return -0.004 + (roll * 0.046 + sin(rx * 4.5 + 0.6) * 0.008) * mask;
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

  // Unified left-back sun behind the rolling meadow crest
  vec3 sunDir = normalize(mix(vec3(-0.56, 0.23, -0.79), vec3(-0.60, 0.085, -0.79), uGoldenMix));
  float sunDot = max(dot(rayDir, sunDir), 0.0);

  // Early-out pixels hidden behind the foreground meadow (saves FBM cost for 60 FPS)
  if (rayDir.y < -0.06) {
    gl_FragColor = vec4(mix(vec3(0.60, 0.78, 0.94), vec3(0.75, 0.48, 0.28), uGoldenMix), 1.0);
    return;
  }

  // --- 1. Sky Dome Gradient (Bliss Cerulean vs. Dual-Zone Pixabay 4K Sunset) ---
  float skyT = clamp(rayDir.y, 0.0, 1.0);

  // Windows Bliss daytime cerulean (calibrated for ACES filmic pass)
  vec3 blissZenith = vec3(0.070, 0.380, 0.920);
  vec3 blissUpper  = vec3(0.175, 0.560, 1.150);
  vec3 blissLower  = vec3(0.500, 0.840, 1.240);
  vec3 blissHoriz  = vec3(0.980, 1.080, 1.200);

  vec3 blissSky = mix(blissHoriz, blissLower, smoothstep(0.00, 0.13, skyT));
  blissSky = mix(blissSky, blissUpper, smoothstep(0.11, 0.40, skyT));
  blissSky = mix(blissSky, blissZenith, smoothstep(0.36, 0.88, skyT));
  blissSky += vec3(0.95, 0.97, 1.0) * pow(sunDot, 7.0) * 0.12;
  blissSky += vec3(1.00, 0.99, 0.95) * pow(sunDot, 42.0) * 0.16;

  // Pixabay 4K Golden Sunset: away from sun (cool Rayleigh) + near sun column (warm Mie)
  vec3 awayZenith = vec3(0.360, 0.405, 0.560); // #69759E post-ACES
  vec3 awayUpper  = vec3(0.490, 0.530, 0.700); // #8A94BF
  vec3 awayMauve  = vec3(0.700, 0.620, 0.590); // #BEADA6
  vec3 awayApric  = vec3(0.860, 0.540, 0.270); // #E09953
  vec3 awayAmber  = vec3(0.780, 0.430, 0.190); // #CC7D3C

  vec3 goldAway = mix(awayAmber, awayApric, smoothstep(0.00, 0.08, skyT));
  goldAway = mix(goldAway, awayMauve, smoothstep(0.07, 0.22, skyT));
  goldAway = mix(goldAway, awayUpper, smoothstep(0.20, 0.48, skyT));
  goldAway = mix(goldAway, awayZenith, smoothstep(0.45, 0.90, skyT));

  vec3 sunTop    = vec3(0.480, 0.475, 0.620); // #8B8AAF
  vec3 sunRose   = vec3(0.790, 0.710, 0.680); // #D7C7C1
  vec3 sunButter = vec3(0.980, 0.790, 0.580); // #FFD8AA
  vec3 sunGold   = vec3(0.960, 0.810, 0.480); // #FAE195
  vec3 sunCore   = vec3(0.980, 0.680, 0.200); // #FFC643

  vec3 goldSunCol = mix(sunCore, sunGold, smoothstep(0.02, 0.14, skyT));
  goldSunCol = mix(goldSunCol, sunButter, smoothstep(0.12, 0.26, skyT));
  goldSunCol = mix(goldSunCol, sunRose, smoothstep(0.24, 0.46, skyT));
  goldSunCol = mix(goldSunCol, sunTop, smoothstep(0.44, 0.88, skyT));

  float sunColumn = pow(max(0.0, dot(normalize(vec3(rayDir.x, 0.0, rayDir.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z)))), 3.0);
  vec3 goldSky = mix(goldAway, goldSunCol, sunColumn * 0.85);

  // Controlled golden-amber Mie aureole + tight incandescent sun core behind left crest (NO blowout!)
  goldSky += vec3(1.000, 0.780, 0.520) * pow(sunDot, 5.0) * 0.16;
  goldSky += vec3(1.000, 0.720, 0.240) * pow(sunDot, 22.0) * 0.18;
  goldSky += vec3(1.000, 0.960, 0.740) * pow(sunDot, 96.0) * 0.28;

  // Subtle soft crepuscular rays fanning gently upward-right from left sun
  vec2 sunRel = rayDir.xy - sunDir.xy;
  float rayAngle = atan(sunRel.y, sunRel.x);
  float crepuscular = pow(0.5 + 0.5 * sin(rayAngle * 9.0 + uCloudTime * 0.08), 3.0);
  goldSky += vec3(1.0, 0.84, 0.48) * crepuscular * pow(sunDot, 5.0) * 0.06 * smoothstep(0.0, 0.25, rayDir.y);

  vec3 skyColor = mix(blissSky, goldSky, uGoldenMix);
  vec3 horizBase = mix(blissHoriz, mix(awayApric, sunButter, sunColumn * 0.65), uGoldenMix);

  // --- 2. Clean, Silky Gaussian Vapor Hover Dispersal (ZERO UV Distortion!) ---
  float dCursor = length(vec2((ndc.x - uCloudCursorNDC.x) * uAspect, ndc.y - uCloudCursorNDC.y));
  float wisp = 0.72 + 0.28 * vnoise(ndc * 7.5 + uCloudTime * 0.08);
  float disperse = exp(-dCursor * dCursor * 10.5) * uCloudDisperse * wisp;

  // --- 3. 3-Tier Atmospheric Cloud Deck (Drifting Smoothly Right-to-Left) ---
  if (rayDir.y > 0.004) {
    float horizonFade = smoothstep(0.012, 0.14, rayDir.y);

    // Tier 1: Gentle Organic Wavy High-Veil Clouds (aspect ~1.8:1 warped by fbm3 — NO straight contrails!)
    vec2 cirrusUV = rayDir.xz / (rayDir.y + 0.25) * 1.15;
    cirrusUV += vec2(uCloudTime * 0.014, uCloudTime * 0.004);
    float cWarp = fbm3(cirrusUV * 0.75 + vec2(3.1, 8.4));
    vec2 organicUV = vec2(cirrusUV.x * 1.1 + cWarp * 0.55, cirrusUV.y * 1.85 - cWarp * 0.45);
    float cirrusNoise = fbm3(organicUV * 1.10);
    float cirrusDetail = vnoise(organicUV * 2.5 + cirrusNoise * 0.9);
    float cirrusMask = smoothstep(0.51, 0.79, cirrusNoise * 0.68 + cirrusDetail * 0.34);
    cirrusMask *= (1.0 - disperse * 0.60);

    vec3 cirrusCol = mix(vec3(1.05, 1.07, 1.10), vec3(0.988, 0.910, 0.840), uGoldenMix);
    cirrusCol += mix(vec3(0.96, 0.98, 1.0), vec3(1.0, 0.82, 0.48), uGoldenMix) * pow(sunDot, 6.0) * 0.14;
    skyColor = mix(skyColor, cirrusCol, cirrusMask * 0.44 * horizonFade);

    // Tier 2: Rich, Sculpted Mid-Altitude Domain-Warped FBM Cumulus Deck
    vec2 cumUV = rayDir.xz / (rayDir.y + 0.14) * 0.95;
    cumUV += vec2(uCloudTime * 0.024, uCloudTime * 0.007); // smooth right-to-left drift toward left sun

    float baseFbm = fbm4(cumUV * 1.02 + vec2(2.4, 7.1));
    vec2 warpOff = vec2(baseFbm - 0.5, fbm3(cumUV * 1.25 + vec2(9.2, 1.3)) - 0.5) * 0.62;
    float billow = fbm4(cumUV * 1.95 + warpOff);
    float detail = vnoise(cumUV * 3.8 - vec2(uCloudTime * 0.015, 0.0));

    float cloudDensity = baseFbm * 0.55 + billow * 0.34 + detail * 0.14;
    cloudDensity -= disperse * 0.24;

    float cloudAlpha = smoothstep(0.46, 0.67, cloudDensity) * horizonFade;

    // 1 directional fbm3 sun-march shadow sample
    float sunSample = fbm3((cumUV + sunDir.xz * 0.09) * 1.02 + vec2(2.4, 7.1));
    float opticalDepth = clamp(0.52 + (cloudDensity - sunSample) * 3.4 + rayDir.y * 0.30, 0.0, 1.0);

    // Dual-Lobe Henyey-Greenstein + Beer-Powder silver/golden-lining rims (non-clipping!)
    float dualHG = mix(hgPhase(sunDot, 0.76), hgPhase(sunDot, -0.22), 0.22);
    float edgeMask = (1.0 - smoothstep(0.52, 0.74, cloudDensity)) * smoothstep(0.44, 0.57, cloudDensity);

    vec3 blissLit    = vec3(1.120, 1.110, 1.090); // crisp photographic white after ACES
    vec3 blissShadow = vec3(0.494, 0.643, 0.812); // #7EA4CF
    vec3 goldLit     = vec3(1.000, 0.740, 0.320); // rich golden-amber
    vec3 goldShadow  = vec3(0.320, 0.285, 0.345); // cool slate-violet belly

    vec3 cumLit    = mix(blissLit, goldLit, uGoldenMix);
    vec3 cumShadow = mix(blissShadow, goldShadow, uGoldenMix);
    vec3 cumColor  = mix(cumShadow, cumLit, smoothstep(0.16, 0.82, opticalDepth));

    vec3 blissLining = vec3(1.100, 1.090, 1.070);
    vec3 goldLining  = mix(vec3(1.000, 0.560, 0.090), vec3(1.000, 0.920, 0.620), clamp(dualHG * 0.40, 0.0, 1.0));
    vec3 liningCol   = mix(blissLining, goldLining, uGoldenMix);

    cumColor += liningCol * clamp(dualHG * 0.30, 0.0, 0.85) * (0.20 + edgeMask * 1.25) * mix(0.45, 0.80, uGoldenMix);
    // Delicate sunlit mist rim where cursor disperses cloud vapor
    cumColor += liningCol * disperse * smoothstep(0.38, 0.56, cloudDensity) * 0.24;

    skyColor = mix(skyColor, cumColor, cloudAlpha * 0.94);

    // Tier 3: Perspective-compressed low stratocumulus horizon bands
    float lowBand = exp(-pow((rayDir.y - 0.036) * 22.0, 2.0));
    float lowPuffs = smoothstep(0.47, 0.73, fbm3(vec2(rayDir.x * 5.6 + uCloudTime * 0.020, 1.7)));
    lowPuffs *= (1.0 - disperse * 0.45);
    vec3 lowRim = mix(vec3(0.98, 0.99, 1.0), mix(vec3(0.95, 0.68, 0.44), vec3(1.0, 0.92, 0.64), sunColumn), uGoldenMix);
    skyColor = mix(skyColor, lowRim, lowBand * lowPuffs * 0.52);
  }

  // --- 4. Two Crisp Multi-Layered Atmospheric Distant Foothills ---
  if (rayDir.x > -0.35 && rayDir.y < 0.14) {
    // Layer 1 (Back): Far Mountain Ridge (crisp edge 0.0012 + directional slope shading)
    float hFar = farRidgeHeight(rayDir.x);
    if (rayDir.y < hFar + 0.003) {
      float inFar = 1.0 - smoothstep(hFar - 0.0012, hFar + 0.0012, rayDir.y);
      float aboveFloor = smoothstep(-0.08, -0.01, rayDir.y);
      float dhFar = (farRidgeHeight(rayDir.x + 0.009) - farRidgeHeight(rayDir.x - 0.009)) / 0.018;
      float sunSlopeFar = clamp(0.5 - dhFar * 1.5, 0.0, 1.0);

      vec3 farBliss = mix(vec3(0.353, 0.537, 0.769), vec3(0.635, 0.784, 0.933), sunSlopeFar * 0.72); // #5a89c4 -> #a2c8ee
      vec3 farGold  = mix(vec3(0.612, 0.431, 0.361), vec3(0.922, 0.706, 0.478), sunSlopeFar * 0.78); // #9c6e5c -> #ebb47a
      vec3 farCol   = mix(farBliss, farGold, uGoldenMix);

      float baseMist = smoothstep(-0.01, hFar, rayDir.y);
      farCol = mix(horizBase, farCol, 0.48 + 0.52 * baseMist);
      skyColor = mix(skyColor, farCol, inFar * aboveFloor * smoothstep(-0.35, -0.05, rayDir.x) * 0.92);
    }

    // Layer 2 (Closer): Rolling Woodland Foothill (crisp edge 0.0012 + sunlit left faces + valley mist)
    float hNear = nearFoothillHeight(rayDir.x);
    if (rayDir.y < hNear + 0.003) {
      float inNear = 1.0 - smoothstep(hNear - 0.0012, hNear + 0.0012, rayDir.y);
      float aboveFloor = smoothstep(-0.08, -0.01, rayDir.y);
      float dhNear = (nearFoothillHeight(rayDir.x + 0.009) - nearFoothillHeight(rayDir.x - 0.009)) / 0.018;
      float sunFacing = clamp(0.52 - dhNear * 2.5, 0.0, 1.0);

      vec3 nearBliss = mix(vec3(0.184, 0.357, 0.200), vec3(0.369, 0.569, 0.239), sunFacing); // #2f5b33 -> #5e913d
      vec3 nearGold  = mix(vec3(0.290, 0.361, 0.212), vec3(0.549, 0.490, 0.231), sunFacing); // #4a5c36 -> #8c7d3b
      vec3 nearCol   = mix(nearBliss, nearGold, uGoldenMix);

      // Subtle procedural woodland/pasture grain + crisp sunlit rim along ridge crest
      float foliageGrain = (vnoise(vec2(rayDir.x * 55.0, rayDir.y * 85.0)) - 0.5) * 0.14;
      nearCol *= (1.0 + foliageGrain);

      float ridgeRim = smoothstep(hNear - 0.005, hNear, rayDir.y) * sunFacing;
      nearCol += mix(vec3(0.22, 0.34, 0.14), vec3(0.50, 0.36, 0.12), uGoldenMix) * ridgeRim * 0.50;

      // Soft luminous valley mist dissolving lower edge seamlessly into horizon
      float nearHaze = 1.0 - smoothstep(-0.02, hNear + 0.008, rayDir.y);
      nearCol = mix(nearCol, horizBase, nearHaze * 0.42);

      skyColor = mix(skyColor, nearCol, inNear * aboveFloor * smoothstep(-0.22, 0.04, rayDir.x) * 0.96);
    }
  }

  // Soft ACES filmic tone-mapping shoulder so sunlit clouds & sunset glow never clip harshly to flat white
  skyColor = (skyColor * (2.51 * skyColor + 0.03)) / (skyColor * (2.43 * skyColor + 0.59) + 0.14);
  skyColor = clamp(skyColor, 0.0, 1.0);

  gl_FragColor = vec4(skyColor, 1.0);
}
`;
