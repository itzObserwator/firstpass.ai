import * as THREE from 'three';

type Pulse = { u: number; v: number; started: number };

/**
 * A travelling wave field, separate from the fading cursor footprint.
 * R: arrival; G: crest height; B/A: outward bend direction.
 * Small CPU field avoids evaluating several wave equations for every blade.
 */
export class GrowthWave {
  readonly texture: THREE.DataTexture;
  private readonly width = 256;
  private height = 96;
  private pixels = new Uint8Array(256 * 96 * 4);
  private displayWidth = 1;
  private displayHeight = 1;
  private time = 0;
  private pulses: Pulse[] = [];
  private settled = false;
  private field = new Float32Array(256 * 96 * 4);
  peak = 0;
  emissionCount = 0;

  constructor() {
    this.texture = new THREE.DataTexture(
      this.pixels,
      this.width,
      this.height,
      THREE.RGBAFormat,
    );
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
    this.texture.needsUpdate = true;
  }

  resize(width: number, height: number) {
    this.displayWidth = width;
    this.displayHeight = height;
    const next = Math.max(48, Math.round((this.width * height) / width));
    if (this.height !== next) {
      this.height = next;
      this.pixels = new Uint8Array(this.width * next * 4);
      this.field = new Float32Array(this.pixels.length);
      this.texture.image = { data: this.pixels, width: this.width, height: next };
      this.texture.needsUpdate = true;
    }
    this.settled = false;
  }

  /** Only clear once the cursor footprint has completely faded away. */
  reset() {
    this.pulses = [];
    this.field.fill(0);
    this.pixels.fill(0);
    for (let i = 0; i < this.pixels.length; i += 4) {
      this.pixels[i + 2] = this.pixels[i + 3] = 128;
    }
    this.peak = 0;
    this.settled = false;
    this.texture.needsUpdate = true;
  }

  emit(uv: THREE.Vector2, newHover: boolean) {
    // Re-entering an edge must not collapse grass that is still visible.
    if (newHover) this.settled = false;
    const previous = this.pulses.at(-1);
    if (previous) {
      const distance = Math.hypot(
        (uv.x - previous.u) * this.displayWidth,
        (uv.y - previous.v) * this.displayHeight,
      );
      if (this.time - previous.started < 0.075 || distance < 17) return;
    }
    this.pulses.push({ u: uv.x, v: uv.y, started: this.time });
    if (this.pulses.length > 8) this.pulses.shift();
    this.settled = false;
    this.emissionCount++;
  }

  update(delta: number) {
    const dt = Math.min(delta, 0.05);
    this.time += dt;
    const smoothing = 1 - Math.exp(-dt * 30);
    if (!this.pulses.length) return;
    const newest = this.pulses[this.pulses.length - 1];
    if (this.time - newest.started > 1.35) {
      if (!this.settled) {
        for (let i = 0; i < this.pixels.length; i += 4) {
          // Preserve arrival locally; untouched rock must still reveal on approach.
          this.pixels[i + 1] = 0;
          this.pixels[i + 2] = this.pixels[i + 3] = 128;
          this.field[i + 1] = this.field[i + 2] = this.field[i + 3] = 0;
        }
        this.texture.needsUpdate = true;
        this.settled = true;
      }
      this.peak = 0;
      return;
    }

    let peak = 0;
    for (let y = 0; y < this.height; y++) {
      const v = (y + 0.5) / this.height;
      for (let x = 0; x < this.width; x++) {
        const u = (x + 0.5) / this.width;
        let arrival = 0;
        let crest = 0;
        let bendX = 0;
        let bendY = 0;
        for (const pulse of this.pulses) {
          const age = this.time - pulse.started;
          const dx = (u - pulse.u) * this.displayWidth;
          const dy = (v - pulse.v) * this.displayHeight;
          const distance = Math.hypot(dx, dy);
          // Keep mature fronts until they have crossed the wider 180px brush.
          const radius = Math.max(0, age - 0.015) * 430;
          arrival = Math.max(arrival, THREE.MathUtils.smoothstep(radius - distance, -17, 17));
          const band = (distance - radius) / 23;
          if (Math.abs(band) > 3 || age > 1.2) continue;
          const height = Math.exp(-band * band * 0.5) * Math.exp(-age * 2.2);
          // Blend overlapping fronts, rather than switching bend direction
          // abruptly whenever a different pulse becomes the highest.
          crest += height;
          bendX += (dx / Math.max(distance, 1)) * height;
          bendY += (dy / Math.max(distance, 1)) * height;
        }
        const offset = (y * this.width + x) * 4;
        const total = Math.max(crest, 1);
        bendX /= total;
        bendY /= total;
        crest = Math.min(crest, 1);
        // Arrival is persistent for this interaction. Evicting an old pulse
        // must never lower standing grass; the cursor mask owns recession.
        this.field[offset] = Math.max(this.field[offset], arrival);
        this.field[offset + 1] += (crest - this.field[offset + 1]) * smoothing;
        this.field[offset + 2] += (bendX - this.field[offset + 2]) * smoothing;
        this.field[offset + 3] += (bendY - this.field[offset + 3]) * smoothing;
        const visibleCrest = this.field[offset + 1];
        this.pixels[offset] = Math.round(this.field[offset] * 255);
        this.pixels[offset + 1] = Math.round(visibleCrest * 255);
        // Store weighted bend, decoded directly by the shared shader.
        this.pixels[offset + 2] = Math.round((this.field[offset + 2] * 0.5 + 0.5) * 255);
        this.pixels[offset + 3] = Math.round((this.field[offset + 3] * 0.5 + 0.5) * 255);
        peak = Math.max(peak, visibleCrest);
      }
    }
    this.peak = peak;
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
