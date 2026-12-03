// Spherical-Shell 3D Volumetric Cloud Raymarching (44 steps + 5 light steps + Data3DTexture + 0.58x RenderTarget)
// + Exact Mouse Ribbon-Stroke Vapor Dispersal (via uCloudTrailTex — zero stationary cursor circle)
// + Full-Resolution 3-Layer World-Locked Faceted Alpine Mountains Composite + ACES Filmic

export const CLOUD_PASS_VERTEX_SHADER = /* glsl */ `
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const CLOUD_PASS_FRAGMENT_SHADER = /* glsl */ `
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform float uCloudTime;
uniform float uGoldenMix; // 0.0 = 'bliss', 1.0 = 'golden'

uniform vec3  uCamForward;
uniform vec3  uCamRight;
uniform vec3  uCamUp;
uniform float uTanHalfFov;
uniform float uAspect;

uniform sampler3D uCloudNoiseTex;
uniform sampler2D uCloudTrailTex;

const float PI            = 3.14159265;
const float PLANET_RADIUS = 60.0;
const float CLOUD_BOTTOM  = 61.5;
const float CLOUD_TOP     = 63.7;
const int   MARCH_STEPS   = 44;
const int   LIGHT_STEPS   = 5;

// Interleaved Gradient Noise for band-free raymarch jitter
float ign(vec2 pixelCoord) {
  return fract(52.9829189 * fract(dot(pixelCoord, vec2(0.06711056, 0.00583715))));
}

// Ray intersection from origin with planetary atmosphere shell centered at (0, -PLANET_RADIUS, 0)
float intersectShell(vec3 rd, float radius) {
  float b = PLANET_RADIUS * rd.y;
  float c = PLANET_RADIUS * PLANET_RADIUS - radius * radius;
  return -b + sqrt(max(b * b - c, 0.0));
}

// Dual-lobe Henyey-Greenstein phase function (silver/golden lining near sun)
float henyeyGreenstein(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * PI * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.001), 1.5));
}

// Hardware-trilinear 3D volumetric cloud density using precomputed 64^3 Data3DTexture
// R = 4-octave billowy cumulus, G = 3-octave fine edge detail, B = macro weather patch
float sampleCloud(vec3 pos, float dynamicCov, float strokeDisperse, bool highDetail) {
  float r = length(pos - vec3(0.0, -PLANET_RADIUS, 0.0));
  float h = clamp((r - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM), 0.0, 1.0);

  // Classic cumulus profile: flat grounded condensation base + plump rounded domes
  float heightProfile = smoothstep(0.0, 0.16, h) * smoothstep(1.0, 0.30, h);
  if (heightProfile <= 0.001) return 0.0;

  // Right-to-left wind drift + subtle convective upward evolution
  vec3 wind = vec3(uCloudTime * 0.042, -uCloudTime * 0.004, uCloudTime * 0.015);
  vec3 q = pos * 0.055 + wind;

  vec3 texSample = texture(uCloudNoiseTex, q).rgb;
  float base = texSample.r;
  float spatialWeather = texSample.b;

  // Dynamic coverage: slightly more dispersed so more open sky shines between cumulus groups
  float localCov = clamp(dynamicCov + (spatialWeather - 0.5) * 0.40, 0.16, 0.64);
  float threshold = (1.0 - localCov) * 0.58 + 0.16;
  float density = (base - threshold) * heightProfile;

  // Ribbon-stroke mouse dispersal ONLY along the exact moved path (zero stationary circle)
  if (strokeDisperse > 0.001) {
    float vaporBreak = 0.68 + 0.32 * texSample.g;
    density -= strokeDisperse * 0.44 * vaporBreak * heightProfile;
  }

  if (density <= 0.0) return 0.0;

  if (highDetail) {
    float detail = texture(uCloudNoiseTex, q * 2.65 - vec3(0.0, uCloudTime * 0.010, 0.0)).g;
    float edgeMask = 1.0 - clamp(density * 2.5, 0.0, 1.0);
    density -= detail * 0.22 * edgeMask;
  }

  return clamp(density * 2.9, 0.0, 1.0);
}

// Secondary raymarch toward the left sun for physical self-shadowing & multi-scattering
float computeLightEnergy(vec3 pos, vec3 shadowDir, float cosTheta, float dynamicCov, float strokeDisperse) {
  float shadowDensity = 0.0;
  float stepL = 0.20;
  vec3 p = pos;

  for (int j = 0; j < LIGHT_STEPS; j++) {
    p += shadowDir * stepL;
    shadowDensity += sampleCloud(p, dynamicCov, strokeDisperse * 0.5, false) * stepL;
    stepL *= 1.48;
  }

  // Dual-octave Beer-Lambert: deeper shadow cores at golden hour so backlit cumulus pop against the bright sky
  float beerExp = mix(1.85, 2.40, uGoldenMix);
  float minScatter = mix(0.68, 0.20, uGoldenMix);
  float beer = max(exp(-shadowDensity * beerExp), exp(-shadowDensity * mix(0.42, 0.45, uGoldenMix)) * minScatter);

  // Powder effect accentuates sunlit cauliflower ridges and golden-hour rim edges
  float powder = 1.0 - exp(-shadowDensity * mix(3.0, 4.2, uGoldenMix));

  float forwardG = mix(0.74, 0.80, uGoldenMix);
  float phase = mix(
    henyeyGreenstein(cosTheta, -0.22),
    henyeyGreenstein(cosTheta,  forwardG),
    mix(0.72, 0.82, uGoldenMix)
  );

  return beer * mix(1.0, powder, mix(0.32, 0.48, uGoldenMix)) * (mix(0.68, 0.42, uGoldenMix) + phase * mix(1.35, 2.25, uGoldenMix));
}

// ACES Filmic Tone Mapping
vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 rayScreen = vUv * 2.0 - 1.0;

  vec3 rd = normalize(
    uCamForward +
    uCamRight * (rayScreen.x * uAspect * uTanHalfFov) +
    uCamUp * (rayScreen.y * uTanHalfFov)
  );

  // Early-out pixels hidden behind the foreground meadow (0 GPU raymarch cost!)
  if (rd.y < -0.06) {
    fragColor = vec4(mix(vec3(0.56, 0.76, 0.94), vec3(0.75, 0.48, 0.28), uGoldenMix), 1.0);
    return;
  }

  // Unified left-back sun behind the rolling meadow crest
  vec3 sunDir = normalize(mix(vec3(-0.56, 0.24, -0.79), vec3(-0.60, 0.09, -0.79), uGoldenMix));
  float cosTheta = dot(rd, sunDir);
  float sunDot = max(cosTheta, 0.0);

  // --- 1. Atmospheric Sky Dome (Windows Bliss Cerulean vs. Pixabay Golden Sunset) ---
  float up = clamp(rd.y, 0.0, 1.0);

  vec3 blissZenith = vec3(0.09, 0.37, 0.88);
  vec3 blissUpper  = vec3(0.20, 0.56, 1.05);
  vec3 blissHoriz  = vec3(0.76, 0.90, 1.06);

  vec3 blissSky = mix(blissHoriz, blissUpper, smoothstep(0.0, 0.28, up));
  blissSky = mix(blissSky, blissZenith, smoothstep(0.24, 0.85, up));

  vec3 goldZenith  = vec3(0.30, 0.43, 0.72);
  vec3 goldMid     = vec3(0.74, 0.63, 0.60);
  vec3 goldHoriz   = vec3(1.12, 0.76, 0.38);

  vec3 goldSky = mix(goldHoriz, goldMid, smoothstep(0.0, 0.22, up));
  goldSky = mix(goldSky, goldZenith, smoothstep(0.20, 0.78, up));

  float sunColumn = pow(max(0.0, dot(normalize(vec3(rd.x, 0.0, rd.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z)))), 2.5);
  goldSky = mix(goldSky, mix(vec3(1.32, 1.02, 0.48), vec3(0.46, 0.52, 0.72), smoothstep(0.05, 0.62, up)), sunColumn * 0.62);

  vec3 skyColor = mix(blissSky, goldSky, uGoldenMix);
  vec3 sunColor = mix(vec3(1.52, 1.48, 1.38), vec3(2.45, 1.54, 0.56), uGoldenMix);
  vec3 zenithColor  = mix(blissZenith, goldZenith, uGoldenMix);
  vec3 horizonColor = mix(blissHoriz, mix(goldHoriz, vec3(1.18, 0.88, 0.48), sunColumn * 0.5), uGoldenMix);

  // Mie solar glow around left sun (kept balanced before ACES, with luminous golden core in golden hour)
  skyColor += sunColor * pow(sunDot, 7.0)   * mix(0.12, 0.20, uGoldenMix);
  skyColor += sunColor * pow(sunDot, 48.0)  * mix(0.18, 0.36, uGoldenMix);
  skyColor += vec3(1.45, 1.24, 0.72) * pow(sunDot, 180.0) * (0.48 * uGoldenMix);

  vec3 col = skyColor;

  // --- 2. Spherical-Shell 44-Step Volumetric Cumulus Raymarch ---
  if (rd.y > 0.005) {
    // Organic temporal weather cycle: dispersed sparse (~24%) <-> intermediate (~40%) <-> moderately fuller (~56%)
    float weatherWave = 0.50 + 0.36 * sin(uCloudTime * 0.036 + 0.4) + 0.14 * sin(uCloudTime * 0.092 + 1.9);
    float dynamicCov = mix(0.24, 0.56, weatherWave);

    // Exact mouse ribbon-stroke dispersal sampled from 128x72 trail texture
    float strokeDisperse = texture(uCloudTrailTex, vUv).r;

    float tMin = intersectShell(rd, CLOUD_BOTTOM);
    float tMax = intersectShell(rd, CLOUD_TOP);
    float marchDist = min(tMax - tMin, 14.0);
    float stepSize = marchDist / float(MARCH_STEPS);

    // Per-pixel IGN jitter eliminates horizontal layer slicing completely
    float jitter = ign(gl_FragCoord.xy);
    float t = tMin + stepSize * jitter;

    float transmittance = 1.0;
    vec3 cloudLight = vec3(0.0);

    // Slightly elevate the shadow-sampling ray at golden hour so top ridges catch blazing gold light
    vec3 shadowDir = normalize(mix(sunDir, vec3(sunDir.x, max(sunDir.y, 0.21), sunDir.z), uGoldenMix * 0.85));

    // Cool periwinkle-violet ambient shadows contrast sharply against glowing golden-amber rims
    vec3 blissAmbTop    = mix(zenithColor, vec3(0.92, 0.95, 1.00), 0.62) * 0.84;
    vec3 blissAmbBottom = vec3(0.38, 0.50, 0.68) * 0.58;
    vec3 goldAmbTop     = vec3(0.42, 0.45, 0.66);
    vec3 goldAmbBottom  = vec3(0.16, 0.15, 0.27);
    vec3 ambientTop     = mix(blissAmbTop, goldAmbTop, uGoldenMix);
    vec3 ambientBottom  = mix(blissAmbBottom, goldAmbBottom, uGoldenMix);

    float extinction = mix(1.95, 2.65, uGoldenMix);

    for (int i = 0; i < MARCH_STEPS; i++) {
      if (transmittance < 0.015) break;

      vec3 pos = rd * t;
      float dens = sampleCloud(pos, dynamicCov, strokeDisperse, true);

      if (dens > 0.002) {
        float energy = computeLightEnergy(pos, shadowDir, cosTheta, dynamicCov, strokeDisperse);
        float r = length(pos - vec3(0.0, -PLANET_RADIUS, 0.0));
        float h = clamp((r - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM), 0.0, 1.0);

        // Golden-lining rim lift along the upper/outer edges of cumulus puffs
        float rimBoost = 1.0 + uGoldenMix * 0.80 * exp(-dens * 1.45) * smoothstep(0.12, 0.82, h);

        vec3 ambient = mix(ambientBottom, ambientTop, smoothstep(0.0, 0.85, h));
        vec3 sampleCol = sunColor * (energy * rimBoost) + ambient;

        float stepTrans = exp(-dens * stepSize * extinction);
        cloudLight += transmittance * sampleCol * (1.0 - stepTrans);
        transmittance *= stepTrans;
      }

      t += stepSize;
    }

    // Aerial perspective blends far horizon clouds naturally into horizon haze without erasing golden-hour contrast
    float aerialFade = exp(-max(tMin - 2.0, 0.0) * mix(0.068, 0.022, uGoldenMix));
    float horizonFade = smoothstep(mix(0.005, 0.002, uGoldenMix), mix(0.065, 0.032, uGoldenMix), rd.y);
    float visibility = mix(aerialFade * horizonFade, mix(0.58, 1.0, aerialFade) * horizonFade, uGoldenMix);
    vec3 cloudHorizonMist = mix(horizonColor, vec3(0.56, 0.44, 0.50), uGoldenMix * 0.55);

    vec3 finalClouds = mix(cloudHorizonMist * (1.0 - transmittance), cloudLight, visibility);
    col = skyColor * transmittance + finalClouds;
  }

  // ACES Filmic Tone Mapping (clean dynamic range in both Bliss & Golden Hour)
  col = acesToneMap(col);
  fragColor = vec4(col, 1.0);
}
`;

// --- Full-Resolution Sky + 3-Layer World-Locked Faceted Alpine Mountain Composite ---
export const SKY_COMPOSITE_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

export const SKY_COMPOSITE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform sampler2D uCloudSkyTex;
uniform float uCloudTime;
uniform float uGoldenMix;

uniform vec3  uCamForward;
uniform vec3  uCamRight;
uniform vec3  uCamUp;
uniform float uTanHalfFov;
uniform float uAspect;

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

// Smooth, low, rounded distant rolling hill (zero sharp mountain spikes)
float farRollingHeight(float az) {
  float mask = smoothstep(-0.35, 0.14, az);
  float swell = 0.50 + 0.50 * sin(az * 3.1 - 0.55);
  float softUndul = fbm3(vec2(az * 1.8 + 4.2, 7.1));
  return -0.012 + (swell * 0.024 + softUndul * 0.028) * mask;
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  // Sample smoothly upscaled volumetric sky + clouds RenderTarget
  vec3 skyColor = texture2D(uCloudSkyTex, vUv).rgb;

  vec2 rayScreen = vUv * 2.0 - 1.0;

  vec3 rayDir = normalize(
    uCamForward +
    uCamRight * (rayScreen.x * uAspect * uTanHalfFov) +
    uCamUp * (rayScreen.y * uTanHalfFov)
  );

  // Softly diffused, smaller rounded distant horizon ridge behind the 3D background meadow hill
  float az = atan(rayDir.x, -rayDir.z);
  float el = rayDir.y;

  if (el > -0.06 && el < 0.09 && az > -0.40) {
    vec3 horizMist = mix(vec3(0.72, 0.82, 0.90), vec3(0.84, 0.72, 0.52), uGoldenMix);
    float hFar = farRollingHeight(az);

    if (el < hFar + 0.008) {
      // Wide feathered edge makes the distant silhouette naturally soft and atmospheric
      float inFar = 1.0 - smoothstep(hFar - 0.0055, hFar + 0.0055, el);
      float aboveFar = smoothstep(-0.06, -0.01, el);

      float dh = (farRollingHeight(az + 0.015) - farRollingHeight(az - 0.015)) / 0.030;
      float sunFace = clamp(0.55 - dh * 2.2, 0.0, 1.0);
      float cloudBreak = smoothstep(0.30, 0.72, fbm3(vec2(az * 2.4 + uCloudTime * 0.028, el * 5.0)));
      float litMix = sunFace * (0.55 + 0.45 * cloudBreak);

      vec3 farBliss = mix(vec3(0.28, 0.43, 0.25), vec3(0.45, 0.60, 0.30), litMix);
      vec3 farGold  = mix(vec3(0.30, 0.28, 0.28), vec3(0.62, 0.52, 0.28), litMix);
      vec3 colFar = acesToneMap(mix(farBliss, farGold, uGoldenMix));

      // Strong atmospheric diffusion into horizon haze so it recedes softly
      float mistWeight = 0.56 + 0.28 * (1.0 - smoothstep(-0.01, max(hFar, 0.01), el));
      colFar = mix(colFar, horizMist, clamp(mistWeight, 0.0, 0.85));

      skyColor = mix(skyColor, colFar, inFar * aboveFar * smoothstep(-0.35, 0.02, az) * 0.78);
    }
  }

  gl_FragColor = vec4(skyColor, 1.0);
}
`;
