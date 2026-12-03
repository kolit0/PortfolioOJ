import * as THREE from 'three';

/**
 * Rolling convex Windows Bliss hillside heightfield.
 * Crest peaks on the left-center (x ≈ -6.5, z ≈ -10.5), slopes gracefully down to the right
 * and into a gentle foreground swale before rising softly near the lower camera margin.
 */
export function getHillHeight(x: number, z: number): number {
  // Primary Bliss dome on left-center
  const dx1 = (x + 6.5) / 14.5;
  const dz1 = (z + 10.5) / 10.5;
  const dome1 = 2.95 * Math.exp(-(dx1 * dx1 * 0.85 + dz1 * dz1 * 0.95));

  // Secondary gentle shoulder extending across mid-hill
  const dx2 = (x - 4.0) / 18.0;
  const dz2 = (z + 13.0) / 11.0;
  const dome2 = 1.15 * Math.exp(-(dx2 * dx2 + dz2 * dz2));

  // Gentle foreground rise for lush close-up framing (Reference Image 1)
  const fgT = Math.max(0, (z - 3.5) / 6.5);
  const fgRise = 0.48 * fgT * fgT;

  // Subtle organic ground undulation
  const undulation = 0.08 * Math.sin(x * 0.18 + z * 0.13) + 0.04 * Math.cos(x * 0.31 - z * 0.22);

  return dome1 + dome2 + fgRise + undulation;
}

/**
 * Smaller, gentler rounded background rolling hill positioned behind the right-side saddle
 * of the main Bliss hillside (zero sharp peaks, softly receding into the horizon).
 */
export function getBgHillHeight(x: number, z: number): number {
  const dx1 = (x - 15.0) / 14.5;
  const dz1 = (z + 33.0) / 9.2;
  const dome1 = 2.65 * Math.exp(-(dx1 * dx1 * 0.90 + dz1 * dz1));

  const dx2 = (x - 28.5) / 15.0;
  const dz2 = (z + 35.0) / 9.5;
  const dome2 = 1.55 * Math.exp(-(dx2 * dx2 + dz2 * dz2));

  const dx3 = (x - 2.0) / 11.5;
  const dz3 = (z + 34.5) / 8.5;
  const dome3 = 1.25 * Math.exp(-(dx3 * dx3 + dz3 * dz3));

  const undulation = 0.05 * Math.sin(x * 0.14 + z * 0.12);
  return dome1 + dome2 + dome3 + undulation;
}

/**
 * Raycasts a 3D ray onto the hill heightfield using coarse marching + binary refinement.
 */
export function raycastHill(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  outHit: THREE.Vector3
): boolean {
  let prevT = 0.5;
  let prevDiff = origin.y + dir.y * prevT - getHillHeight(origin.x + dir.x * prevT, origin.z + dir.z * prevT);

  const maxT = 42.0;
  const stepT = 0.65;

  for (let t = prevT + stepT; t <= maxT; t += stepT) {
    const px = origin.x + dir.x * t;
    const py = origin.y + dir.y * t;
    const pz = origin.z + dir.z * t;
    const diff = py - getHillHeight(px, pz);

    if (diff <= 0 && prevDiff > 0) {
      // Binary search refinement
      let lo = prevT;
      let hi = t;
      for (let i = 0; i < 6; i++) {
        const mid = 0.5 * (lo + hi);
        const mx = origin.x + dir.x * mid;
        const my = origin.y + dir.y * mid;
        const mz = origin.z + dir.z * mid;
        if (my - getHillHeight(mx, mz) > 0) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const hitT = 0.5 * (lo + hi);
      outHit.set(
        origin.x + dir.x * hitT,
        origin.y + dir.y * hitT,
        origin.z + dir.z * hitT
      );
      return true;
    }

    prevT = t;
    prevDiff = diff;
  }

  return false;
}

/**
 * Samples representative gust intensity [0..1] for audio/UI feedback callback.
 */
export function sampleGustLevel(time: number, windStrength: number): number {
  const phase1 = ((0.0 - time * 0.31) % 1 + 1) % 1;
  const gust1 = Math.exp(-Math.pow((phase1 - 0.5) * 4.1, 2));
  const phase2 = ((0.41 - time * 0.46) % 1 + 1) % 1;
  const gust2 = Math.exp(-Math.pow((phase2 - 0.5) * 4.7, 2)) * 0.62;
  const raw = Math.min(1.0, (0.22 + (gust1 + gust2) * 0.65) * Math.min(windStrength, 2.2) * 0.65);
  return Math.max(0, raw);
}

/**
 * 128x128 spring-damped DataTexture simulation for clean, subtle pointer ripple physics.
 * ω₀ = 5.2 rad/s, ζ = 0.72 (smooth critically-ish damped recovery).
 */
export class MeadowTrailSim {
  public readonly size = 128;
  public readonly texture: THREE.DataTexture;

  private readonly dispX: Float32Array;
  private readonly dispZ: Float32Array;
  private readonly velX: Float32Array;
  private readonly velZ: Float32Array;
  private readonly rgba: Uint8Array;

  // World coverage matching worldToTrailUV in meadowCommon.glsl.ts:
  // x in [-18, 18] (width 36), z in [-18, 9] (depth 27)
  private readonly minX = -18.0;
  private readonly spanX = 36.0;
  private readonly minZ = -18.0;
  private readonly spanZ = 27.0;

  // Spring constants: ω₀ = 5.2, ζ = 0.72
  private readonly stiffness = 5.2 * 5.2; // 27.04
  private readonly damping = 2.0 * 0.72 * 5.2; // 7.488

  constructor() {
    const count = this.size * this.size;
    this.dispX = new Float32Array(count);
    this.dispZ = new Float32Array(count);
    this.velX = new Float32Array(count);
    this.velZ = new Float32Array(count);
    this.rgba = new Uint8Array(count * 4);

    // Initialize neutral 0.5 (zero displacement)
    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      this.rgba[idx] = 128;
      this.rgba[idx + 1] = 128;
      this.rgba[idx + 2] = 0;
      this.rgba[idx + 3] = 255;
    }

    this.texture = new THREE.DataTexture(
      this.rgba,
      this.size,
      this.size,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.needsUpdate = true;
  }

  /**
   * Applies a smooth Gaussian brushing/parting impulse at world (wx, wz).
   */
  public applyBrush(wx: number, wz: number, sweepVX: number, sweepVZ: number, speed: number): void {
    const u = (wx - this.minX) / this.spanX;
    const v = (wz - this.minZ) / this.spanZ;
    if (u < -0.05 || u > 1.05 || v < -0.05 || v > 1.05) return;

    const cx = u * this.size;
    const cz = v * this.size;
    const radiusWorld = 1.15;
    const radCellsX = Math.ceil((radiusWorld / this.spanX) * this.size);
    const radCellsZ = Math.ceil((radiusWorld / this.spanZ) * this.size);

    const x0 = Math.max(0, Math.floor(cx - radCellsX));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + radCellsX));
    const z0 = Math.max(0, Math.floor(cz - radCellsZ));
    const z1 = Math.min(this.size - 1, Math.ceil(cz + radCellsZ));

    const impulseGain = Math.min(0.60, 0.20 + speed * 0.035);

    for (let gz = z0; gz <= z1; gz++) {
      const cellWorldZ = this.minZ + ((gz + 0.5) / this.size) * this.spanZ;
      const dz = cellWorldZ - wz;
      for (let gx = x0; gx <= x1; gx++) {
        const cellWorldX = this.minX + ((gx + 0.5) / this.size) * this.spanX;
        const dx = cellWorldX - wx;
        const distSq = dx * dx + dz * dz;
        if (distSq > radiusWorld * radiusWorld) continue;

        const falloff = Math.exp(-distSq / (radiusWorld * radiusWorld * 0.38));
        const dist = Math.sqrt(distSq) + 0.001;
        // Clean localized parting outward + gentle sweep direction push
        const partX = (dx / dist) * 0.55;
        const partZ = (dz / dist) * 0.55;

        const idx = gz * this.size + gx;
        this.velX[idx] += (sweepVX * 0.32 + partX) * falloff * impulseGain;
        this.velZ[idx] += (sweepVZ * 0.32 + partZ) * falloff * impulseGain;
      }
    }
  }

  /**
   * Advances spring-damped ODE and packs displacement into RGBA DataTexture.
   */
  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.033);
    if (clampedDt <= 0) return;

    const substeps = 2;
    const h = clampedDt / substeps;
    const k = this.stiffness;
    const c = this.damping;
    const count = this.size * this.size;

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < count; i++) {
        const x = this.dispX[i];
        const z = this.dispZ[i];
        let vx = this.velX[i];
        let vz = this.velZ[i];

        const ax = -k * x - c * vx;
        const az = -k * z - c * vz;

        vx += ax * h;
        vz += az * h;

        let nx = x + vx * h;
        let nz = z + vz * h;

        // Soft clamp displacement to [-0.36, 0.36]
        const magSq = nx * nx + nz * nz;
        if (magSq > 0.1296) {
          const inv = 0.36 / Math.sqrt(magSq);
          nx *= inv;
          nz *= inv;
        }

        this.velX[i] = vx;
        this.velZ[i] = vz;
        this.dispX[i] = nx;
        this.dispZ[i] = nz;
      }
    }

    // Pack into Uint8 RGBA: [-0.5, 0.5] -> [0, 255]
    for (let i = 0; i < count; i++) {
      const dx = this.dispX[i];
      const dz = this.dispZ[i];
      const mag = Math.min(1.0, Math.sqrt(dx * dx + dz * dz) / 0.36);

      const r = Math.max(0, Math.min(255, Math.round((dx / 0.5 * 0.5 + 0.5) * 255)));
      const g = Math.max(0, Math.min(255, Math.round((dz / 0.5 * 0.5 + 0.5) * 255)));
      const b = Math.max(0, Math.min(255, Math.round(mag * 255)));

      const p = i * 4;
      this.rgba[p] = r;
      this.rgba[p + 1] = g;
      this.rgba[p + 2] = b;
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
