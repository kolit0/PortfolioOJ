import * as THREE from 'three';

/**
 * Lightweight 128x72 ribbon-stroke trail simulator for clouds.
 * Disperses clouds ONLY along the exact narrow stroke where the pointer travels
 * (zero large stationary radius around an idle cursor) and gently re-condenses over ~2s.
 */
export class CloudTrailSim {
  public readonly width = 128;
  public readonly height = 72;
  public readonly texture: THREE.DataTexture;

  private readonly field: Float32Array;
  private readonly scratch: Float32Array;
  private readonly rgba: Uint8Array;

  private prevU = -1;
  private prevV = -1;
  private hasPrev = false;

  constructor() {
    const count = this.width * this.height;
    this.field = new Float32Array(count);
    this.scratch = new Float32Array(count);
    this.rgba = new Uint8Array(count * 4);

    for (let i = 0; i < count; i++) {
      this.rgba[i * 4 + 3] = 255;
    }

    this.texture = new THREE.DataTexture(
      this.rgba,
      this.width,
      this.height,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.needsUpdate = true;
  }

  public resetStroke(): void {
    this.hasPrev = false;
  }

  /**
   * Stamps a tight, soft-edged ribbon stroke ONLY along the moved path (u, v) in [0, 1].
   */
  public addStrokePoint(u: number, v: number, aspect: number): void {
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      this.hasPrev = false;
      return;
    }

    if (!this.hasPrev) {
      this.prevU = u;
      this.prevV = v;
      this.hasPrev = true;
      return;
    }

    const du = u - this.prevU;
    const dv = v - this.prevV;
    const dist = Math.hypot(du * aspect, dv);

    // Ignore micro-jitter / stationary cursor so idle mouse NEVER carves a circle
    if (dist < 0.0025) return;

    // Narrow stroke width (~3.2% of viewport height) strictly along the drawn segment
    const radiusV = 0.032;
    const radiusU = radiusV / Math.max(0.5, aspect);

    const steps = Math.min(24, Math.max(1, Math.ceil(dist / 0.012)));
    const strength = Math.min(1.0, 0.45 + dist * 6.5);

    const radCellsX = Math.ceil(radiusU * this.width) + 1;
    const radCellsY = Math.ceil(radiusV * this.height) + 1;

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const su = this.prevU + du * t;
      const sv = this.prevV + dv * t;

      const cx = su * this.width;
      const cy = sv * this.height;

      const x0 = Math.max(0, Math.floor(cx - radCellsX));
      const x1 = Math.min(this.width - 1, Math.ceil(cx + radCellsX));
      const y0 = Math.max(0, Math.floor(cy - radCellsY));
      const y1 = Math.min(this.height - 1, Math.ceil(cy + radCellsY));

      for (let gy = y0; gy <= y1; gy++) {
        const ny = ((gy + 0.5) / this.height - sv) / radiusV;
        const ny2 = ny * ny;
        if (ny2 >= 1.0) continue;

        const row = gy * this.width;
        for (let gx = x0; gx <= x1; gx++) {
          const nx = ((gx + 0.5) / this.width - su) / radiusU;
          const r2 = nx * nx + ny2;
          if (r2 >= 1.0) continue;

          // Smooth cubic falloff strictly inside the narrow stroke ribbon
          const w = 1.0 - r2;
          const stamp = w * w * strength;
          const idx = row + gx;
          if (stamp > this.field[idx]) {
            this.field[idx] = Math.min(1.0, this.field[idx] + (stamp - this.field[idx]) * 0.85);
          }
        }
      }
    }

    this.prevU = u;
    this.prevV = v;
  }

  /**
   * Gently diffuses and decays the dispersed vapor stroke so clouds heal cleanly back over ~2.2s.
   */
  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    if (clampedDt <= 0) return;

    const decay = Math.exp(-clampedDt * 0.72);
    const diff = Math.min(0.18, clampedDt * 2.2);
    const w = this.width;
    const h = this.height;

    let anyActive = false;

    for (let y = 0; y < h; y++) {
      const row = y * w;
      const rowUp = Math.max(0, y - 1) * w;
      const rowDn = Math.min(h - 1, y + 1) * w;
      for (let x = 0; x < w; x++) {
        const idx = row + x;
        const c = this.field[idx];
        const l = this.field[row + Math.max(0, x - 1)];
        const r = this.field[row + Math.min(w - 1, x + 1)];
        const u = this.field[rowUp + x];
        const d = this.field[rowDn + x];

        const avg = (l + r + u + d) * 0.25;
        let next = (c + (avg - c) * diff) * decay;
        if (next < 0.002) next = 0;
        else anyActive = true;

        this.scratch[idx] = next;
      }
    }

    for (let i = 0; i < w * h; i++) {
      const val = this.scratch[i];
      this.field[i] = val;
      const byte = Math.min(255, Math.round(val * 255));
      const p = i * 4;
      this.rgba[p] = byte;
      this.rgba[p + 1] = byte;
      this.rgba[p + 2] = byte;
    }

    if (anyActive || this.hasPrev) {
      this.texture.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
