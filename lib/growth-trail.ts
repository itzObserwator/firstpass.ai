import * as THREE from 'three';

/** A small, fading interaction mask. This is data for the shader, not visible UI. */
export class GrowthTrail {
  readonly canvas = document.createElement('canvas');
  readonly texture: THREE.CanvasTexture;
  private readonly context: CanvasRenderingContext2D;
  private point: THREE.Vector2 | null = null;
  private smoothed: THREE.Vector2 | null = null;
  private previous: THREE.Vector2 | null = null;
  private remaining = 0;
  private hoverAge = 0;
  private displayWidth = 1;

  private readonly profile: { minRadius: number; maxRadius: number; decay: number };

  constructor(profile: { minRadius?: number; maxRadius?: number; decay?: number } = {}) {
    this.profile = {
      minRadius: profile.minRadius ?? 120,
      maxRadius: profile.maxRadius ?? 180,
      decay: profile.decay ?? 5.2,
    };
    this.canvas.width = 768;
    this.canvas.height = 256;
    this.context = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
  }

  resize(width: number, height: number) {
    this.displayWidth = width;
    const nextHeight = Math.max(128, Math.round((768 * height) / width));
    if (this.canvas.height !== nextHeight) {
      this.canvas.height = nextHeight;
      this.previous = null;
      this.smoothed = null;
      this.texture.needsUpdate = true;
    }
  }

  get active() {
    return this.point !== null || this.remaining > 0;
  }

  hover(uv: THREE.Vector2 | null) {
    if (!uv) {
      this.point = null;
      return;
    }
    if (!this.active) {
      this.smoothed = null;
      this.previous = null;
      this.hoverAge = 0;
    }
    this.point = new THREE.Vector2(uv.x * this.canvas.width, (1 - uv.y) * this.canvas.height);
    this.remaining = 1.25;
  }

  update(delta: number) {
    const dt = Math.min(delta, 0.05);
    const { width, height } = this.canvas;
    const ctx = this.context;
    // Ease old growth back into neutral stone instead of snapping it off.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * this.profile.decay)})`;
    ctx.fillRect(0, 0, width, height);

    if (this.point) {
      this.hoverAge += dt;
      // A wider 120–180px footprint spreads the wave across more of the rock.
      const radius =
        ((this.profile.minRadius +
          (this.profile.maxRadius - this.profile.minRadius) *
            (1 - Math.exp(-this.hoverAge * 3.8))) *
          width) /
        this.displayWidth;
      // A short, frame-rate independent lag filters pointer jitter without
      // turning the brush into a long trailing paint stroke.
      this.smoothed ??= this.point.clone();
      this.smoothed.lerp(this.point, 1 - Math.exp(-dt * 22));
      const current = this.smoothed;
      const from = this.previous ?? current;
      const steps = Math.min(
        40,
        Math.max(1, Math.ceil(from.distanceTo(current) / (radius * 0.22))),
      );
      ctx.globalCompositeOperation = 'source-over';
      // Depositing at several interpolated points must not multiply opacity.
      ctx.globalAlpha = 1 - Math.exp((-dt * 36) / steps);
      for (let step = 1; step <= steps; step++) {
        const x = THREE.MathUtils.lerp(from.x, current.x, step / steps);
        const y = THREE.MathUtils.lerp(from.y, current.y, step / steps);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.52, 'rgba(255,255,255,.97)');
        gradient.addColorStop(0.82, 'rgba(255,255,255,.46)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      this.previous = current.clone();
      this.remaining = 1.25;
    } else {
      this.remaining = Math.max(0, this.remaining - dt);
      if (!this.remaining) ctx.clearRect(0, 0, width, height);
    }
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
