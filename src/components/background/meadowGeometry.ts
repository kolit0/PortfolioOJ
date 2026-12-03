import * as THREE from 'three';
import { getHillHeight, getBgHillHeight } from './meadowPhysics';

// Deterministic PRNG (Mulberry32) so meadow layout is crisp and reproducible
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Simple 2D value noise for organic wildflower drift clustering
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return (a * (1 - ux) + b * ux) * (1 - uz) + (c * (1 - ux) + d * ux) * uz;
}

function flowerClusterNoise(x: number, z: number): number {
  return valueNoise2(x * 0.35, z * 0.35) * 0.65 + valueNoise2(x * 0.85, z * 0.85) * 0.35;
}

/**
 * Samples a perspective-aware (x, z) point on the Bliss hillside so foreground & midground
 * have dense macro coverage while still carpeting the distant rolling crest.
 */
function sampleHillXZ(rng: () => number, minZ = -11.3, maxZ = 8.4): [number, number] {
  const t = rng();
  // Concentrate density across visible camera-facing hillside (z in [-11.3, 8.4])
  const z = maxZ - Math.pow(t, 1.18) * (maxZ - minZ);
  const distFromCam = Math.max(0.8, 9.2 - z);
  const halfW = distFromCam * 1.05 + 1.8;
  const x = (rng() * 2 - 1) * halfW;
  return [x, z];
}

/**
 * Builds 5-segment (12-vertex) GPU-instanced grass blade geometry.
 */
export function buildGrassGeometry(instanceCount: number): THREE.InstancedBufferGeometry {
  const segments = 5;
  const vertexCount = (segments + 1) * 2; // 12 vertices
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const h = i / segments;
    const vIdx = i * 2;

    // Left vertex
    positions[vIdx * 3] = -0.5;
    positions[vIdx * 3 + 1] = h;
    positions[vIdx * 3 + 2] = 0;
    normals[vIdx * 3] = -0.28;
    normals[vIdx * 3 + 1] = 0.25;
    normals[vIdx * 3 + 2] = 0.92;

    // Right vertex
    positions[(vIdx + 1) * 3] = 0.5;
    positions[(vIdx + 1) * 3 + 1] = h;
    positions[(vIdx + 1) * 3 + 2] = 0;
    normals[(vIdx + 1) * 3] = 0.28;
    normals[(vIdx + 1) * 3 + 1] = 0.25;
    normals[(vIdx + 1) * 3 + 2] = 0.92;

    if (i < segments) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);

  const offsets = new Float32Array(instanceCount * 3);
  const scales = new Float32Array(instanceCount * 2);
  const rotations = new Float32Array(instanceCount);
  const phases = new Float32Array(instanceCount);

  const rng = createRng(42069);

  for (let i = 0; i < instanceCount; i++) {
    const [x, z] = sampleHillXZ(rng, -11.3, 8.4);
    // Anchor roots solidly into terrain (-0.02) so crest blades never float
    const y = getHillHeight(x, z) - 0.02;

    offsets[i * 3] = x;
    offsets[i * 3 + 1] = y;
    offsets[i * 3 + 2] = z;

    // Smoothly taper blade height near the crest (0.14 at crest) so ZERO sparse blades float above horizon
    const crestT = Math.max(0, Math.min(1, (z - (-11.4)) / 2.8));
    const crestFactor = 0.14 + 0.86 * (crestT * crestT * (3 - 2 * crestT));

    // Natural upright height variance (0.80x-1.27x -> ~0.42m-0.66m) + ~6% occasional taller seed stalks
    const isSeedStalk = z >= -8.5 && rng() < 0.06;
    const heightMul = (isSeedStalk ? 1.32 + rng() * 0.28 : 0.80 + rng() * 0.47) * crestFactor;
    const baseHeight = 0.52;
    const baseWidth = 0.032 + rng() * 0.018;

    scales[i * 2] = baseHeight * heightMul;
    scales[i * 2 + 1] = baseWidth;

    rotations[i] = rng() * Math.PI * 2;
    phases[i] = rng();
  }

  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 2));
  geo.setAttribute('aRotation', new THREE.InstancedBufferAttribute(rotations, 1));
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

  geo.instanceCount = instanceCount;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, -8), 42);

  return geo;
}

/**
 * Builds 5-petal upward-cupped (~38 deg bowl) ivory wildflower + slender stem + golden-ochre center.
 * Clustered organically via 2-octave noise in drifts of 2-6 blossoms at 55%-85% of local grass height.
 */
export function buildFlowerGeometry(instanceCount: number): THREE.InstancedBufferGeometry {
  const posList: number[] = [];
  const normList: number[] = [];
  const partList: number[] = [];

  const pushTri = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
    partType: number
  ) => {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;

    posList.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    normList.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    partList.push(partType, partType, partType);
  };

  // 1. Slender 4-segment stem (crossed/tapered ribbon from y = 0 to 1)
  const stemSegs = 4;
  const stemW = 0.009;
  for (let i = 0; i < stemSegs; i++) {
    const y0 = i / stemSegs;
    const y1 = (i + 1) / stemSegs;
    const w0 = stemW * (1 - y0 * 0.35);
    const w1 = stemW * (1 - y1 * 0.35);
    pushTri(-w0, y0, 0, w0, y0, 0, -w1, y1, 0, 0.0);
    pushTri(w0, y0, 0, w1, y1, 0, -w1, y1, 0, 0.0);
  }

  // 2. 5 rounded upward-cupped (~36 deg bowl) petals around (0, 1.0, 0)
  const cupAngle = (36 * Math.PI) / 180;
  const sinCup = Math.sin(cupAngle);
  const cosCup = Math.cos(cupAngle);
  const petalLen = 1.05;
  const petalHalfW = 0.48;

  for (let p = 0; p < 5; p++) {
    const angle = (p / 5) * Math.PI * 2;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);

    // Helper to transform local petal (r, w) into upward-cupped 3D around (0, 1.0, 0)
    const pt = (r: number, w: number): [number, number, number] => {
      const radial = r * cosCup;
      const lift = 1.0 + r * sinCup;
      const lx = radial;
      const lz = w;
      return [
        lx * ca - lz * sa,
        lift,
        lx * sa + lz * ca,
      ];
    };

    const [b0x, b0y, b0z] = pt(0.12, 0.0);
    const [mLx, mLy, mLz] = pt(0.55, -petalHalfW);
    const [mRx, mRy, mRz] = pt(0.55, petalHalfW);
    const [tLx, tLy, tLz] = pt(0.88, -petalHalfW * 0.62);
    const [tRx, tRy, tRz] = pt(0.88, petalHalfW * 0.62);
    const [tipX, tipY, tipZ] = pt(petalLen, 0.0);

    pushTri(b0x, b0y, b0z, mRx, mRy, mRz, mLx, mLy, mLz, 1.0);
    pushTri(mLx, mLy, mLz, mRx, mRy, mRz, tRx, tRy, tRz, 1.0);
    pushTri(mLx, mLy, mLz, tRx, tRy, tRz, tLx, tLy, tLz, 1.0);
    pushTri(tLx, tLy, tLz, tRx, tRy, tRz, tipX, tipY, tipZ, 1.0);
  }

  // 3. Warm golden-ochre domed center (6-sided cone/disc at y = 1.04)
  const centerR = 0.28;
  const centerBaseY = 1.03;
  const centerTopY = 1.15;
  for (let s = 0; s < 6; s++) {
    const a0 = (s / 6) * Math.PI * 2;
    const a1 = ((s + 1) / 6) * Math.PI * 2;
    pushTri(
      0, centerTopY, 0,
      Math.cos(a0) * centerR, centerBaseY, Math.sin(a0) * centerR,
      Math.cos(a1) * centerR, centerBaseY, Math.sin(a1) * centerR,
      2.0
    );
  }

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posList, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normList, 3));
  geo.setAttribute('aPartType', new THREE.Float32BufferAttribute(partList, 1));

  // Cluster wildflowers in organic drifts of 2-6 blossoms via 2-octave noise
  const offsets = new Float32Array(instanceCount * 3);
  const scales = new Float32Array(instanceCount * 2);
  const rotations = new Float32Array(instanceCount);
  const phases = new Float32Array(instanceCount);

  const rng = createRng(91337);
  let placed = 0;

  while (placed < instanceCount) {
    // Pick a cluster anchor using rejection sampling against 2-octave noise
    let ax = 0;
    let az = 0;
    for (let attempt = 0; attempt < 16; attempt++) {
      const [cx, cz] = sampleHillXZ(rng, -10.2, 8.0);
      const n = flowerClusterNoise(cx, cz);
      if (n > 0.48 || attempt === 15) {
        ax = cx;
        az = cz;
        break;
      }
    }

    const driftCount = Math.min(instanceCount - placed, 2 + Math.floor(rng() * 5)); // 2-6 blossoms
    for (let k = 0; k < driftCount; k++) {
      const angle = rng() * Math.PI * 2;
      const radius = 0.06 + rng() * 0.42;
      const fx = ax + Math.cos(angle) * radius;
      const fz = az + Math.sin(angle) * radius;
      const fy = getHillHeight(fx, fz) - 0.025;

      offsets[placed * 3] = fx;
      offsets[placed * 3 + 1] = fy;
      offsets[placed * 3 + 2] = fz;

      // Embedded naturally at 62%-88% of local grass height (~0.52m)
      const stemH = 0.52 * (0.62 + rng() * 0.26);
      const headScale = 0.044 + rng() * 0.026;
      scales[placed * 2] = stemH;
      scales[placed * 2 + 1] = headScale;

      rotations[placed] = rng() * Math.PI * 2;
      phases[placed] = rng();
      placed++;
    }
  }

  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 2));
  geo.setAttribute('aRotation', new THREE.InstancedBufferAttribute(rotations, 1));
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

  geo.instanceCount = instanceCount;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, -8), 42);

  return geo;
}

/**
 * Builds solid rolling Bliss hillside terrain mesh beneath the grass blades.
 */
export function buildTerrainGeometry(): THREE.BufferGeometry {
  const segX = 110;
  const segZ = 84;
  const width = 58;
  const depth = 36;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 7.5; // cover z in [-25.5, 10.5]
    pos.setZ(i, z);
    pos.setY(i, getHillHeight(x, z) - 0.02);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds low-quality 1-triangle GPU-instanced distant grass for the background rolling hill.
 * Minimal vertex/triangle footprint (~90% cheaper than foreground grass) while preserving meadow motion.
 */
export function buildBgGrassGeometry(instanceCount: number): THREE.InstancedBufferGeometry {
  // Single triangle per blade (3 vertices total, 1 triangle)
  const positions = new Float32Array([
    -0.5, 0.0, 0.0,
     0.5, 0.0, 0.0,
     0.0, 1.0, 0.0,
  ]);
  const normals = new Float32Array([
    0.0, 0.35, 0.94,
    0.0, 0.35, 0.94,
    0.0, 0.55, 0.84,
  ]);

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex([0, 1, 2]);

  const offsets = new Float32Array(instanceCount * 3);
  const scales = new Float32Array(instanceCount * 2);
  const phases = new Float32Array(instanceCount);

  const rng = createRng(77315);
  const minZ = -39.5;
  const maxZ = -25.0;

  for (let i = 0; i < instanceCount; i++) {
    const t = rng();
    const z = maxZ - Math.pow(t, 1.1) * (maxZ - minZ);
    // Cover the visible right/center-right background hillside
    const x = -8.0 + rng() * 44.0;
    const y = getBgHillHeight(x, z) - 0.04;

    offsets[i * 3] = x;
    offsets[i * 3 + 1] = y;
    offsets[i * 3 + 2] = z;

    // Smooth crest height taper so far silhouette stays soft without stray spikes
    const crestT = Math.max(0, Math.min(1, (z - (-39.5)) / 5.5));
    const crestFactor = 0.22 + 0.78 * (crestT * crestT * (3 - 2 * crestT));

    scales[i * 2] = (0.48 + rng() * 0.30) * crestFactor;
    scales[i * 2 + 1] = 0.14 + rng() * 0.08;
    phases[i] = rng();
  }

  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 2));
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

  geo.instanceCount = instanceCount;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(14, 2.0, -33), 40);
  return geo;
}

/**
 * Builds coarse low-poly terrain mesh for the distant rolling hill.
 */
export function buildBgTerrainGeometry(): THREE.BufferGeometry {
  const segX = 44;
  const segZ = 24;
  const width = 64;
  const depth = 25;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 14.0; // span x in [-18, +46]
    const z = pos.getZ(i) - 34.5; // span z in [-47, -22]
    pos.setX(i, x);
    pos.setZ(i, z);
    pos.setY(i, getBgHillHeight(x, z) - 0.03);
  }

  geo.computeVertexNormals();
  return geo;
}
