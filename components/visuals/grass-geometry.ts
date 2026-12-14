import * as THREE from 'three';
import { growthMaskShader } from './growth-mask';

/** Small curved ribbons, rooted only in opaque parts of the rock photograph. */
export function createGrassGeometry(
  image: HTMLImageElement,
  options: { vegetationOnly?: boolean; count?: number; surfaceWrap?: boolean } = {},
) {
  const sample = document.createElement('canvas');
  sample.width = 768;
  sample.height = Math.round((768 * image.height) / image.width);
  const context = sample.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, sample.width, sample.height);
  const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
  const roots: number[] = [];
  const sizes: number[] = [];
  const seeds: number[] = [];
  const directions: number[] = [];
  const shades: number[] = [];
  const tops = new Int16Array(sample.width).fill(sample.height);
  const bottoms = new Int16Array(sample.width).fill(-1);
  if (options.surfaceWrap) {
    for (let y = 0; y < sample.height; y++)
      for (let x = 0; x < sample.width; x++) {
        if (pixels[(y * sample.width + x) * 4 + 3] < 225) continue;
        tops[x] = Math.min(tops[x], y);
        bottoms[x] = Math.max(bottoms[x], y);
      }
  }
  let seed = 28417;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (
    let attempt = 0;
    attempt < 1400000 && seeds.length < (options.count ?? 68000);
    attempt++
  ) {
    const u = random();
    const v = random();
    const x = Math.min(sample.width - 1, Math.floor(u * sample.width));
    const y = Math.min(sample.height - 1, Math.floor((1 - v) * sample.height));
    const offset = (y * sample.width + x) * 4;
    if (pixels[offset + 3] < 225) continue;
    const green =
      pixels[offset + 1] > pixels[offset + 2] * 1.12 &&
      pixels[offset + 1] > pixels[offset] * 0.91;
    if (options.vegetationOnly && !green) continue;
    // Prefer lit shelves and existing vegetation; leave deep vertical crevices open.
    const light =
      (pixels[offset] * 0.299 + pixels[offset + 1] * 0.587 + pixels[offset + 2] * 0.114) / 255;
    const shelf = THREE.MathUtils.smoothstep(light, 0.1, 0.48);
    if (
      random() > (options.surfaceWrap ? 0.5 + shelf * 0.5 : green ? 0.98 : 0.06 + shelf * 0.55)
    )
      continue;
    roots.push(u, v);
    const colony =
      (Math.sin(u * 183 + Math.sin(v * 97) * 2) * Math.cos(v * 131 + u * 37) + 1) / 2;
    shades.push(options.surfaceWrap ? (0.4 + light * 0.8) * (0.65 + colony * 0.5) : 1);
    if (options.surfaceWrap) {
      const t = THREE.MathUtils.clamp((y - tops[x]) / Math.max(1, bottoms[x] - tops[x]), 0, 1);
      const left = Math.max(0, x - 8);
      const right = Math.min(sample.width - 1, x + 8);
      const slope =
        (tops[right] + bottoms[right] - (tops[left] + bottoms[left])) /
        (2 * Math.max(1, right - left));
      const facing = Math.cos(t * Math.PI);
      const projection = Math.sign(facing || 1) * (0.35 + Math.abs(facing) * 0.65);
      const length = Math.hypot(slope, 1);
      const turn = (random() - 0.5) * 0.8;
      const dx = (slope / length) * projection;
      const dy = projection / length;
      directions.push(
        dx * Math.cos(turn) - dy * Math.sin(turn),
        dx * Math.sin(turn) + dy * Math.cos(turn),
      );
    } else directions.push(0, 1);
    const wisp = random() > (options.surfaceWrap ? 0.95 : 0.91);
    sizes.push(
      options.surfaceWrap ? 0.04 + random() * 0.04 : 0.007 + random() * 0.006,
      options.surfaceWrap
        ? wisp
          ? 0.13 + random() * 0.09
          : (0.045 + Math.pow(random(), 1.5) * 0.1) * (0.65 + colony * 0.7)
        : wisp
          ? 0.16 + random() * 0.12
          : 0.055 + Math.pow(random(), 0.6) * 0.12,
    );
    seeds.push(random());
  }

  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.5, 0, 0, 0.5, 0, 0, -0.4, 0.33, 0.015, 0.4, 0.33, 0.015, -0.22, 0.7, 0.045, 0.22,
        0.7, 0.045, 0, 1, 0.09, 0, 1, 0.09,
      ],
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6, 5, 7, 6]);
  geometry.setAttribute(
    'aRoot',
    new THREE.InstancedBufferAttribute(new Float32Array(roots), 2),
  );
  geometry.setAttribute(
    'aSize',
    new THREE.InstancedBufferAttribute(new Float32Array(sizes), 2),
  );
  geometry.setAttribute(
    'aSeed',
    new THREE.InstancedBufferAttribute(new Float32Array(seeds), 1),
  );
  geometry.setAttribute(
    'aDirection',
    new THREE.InstancedBufferAttribute(new Float32Array(directions), 2),
  );
  geometry.setAttribute(
    'aShade',
    new THREE.InstancedBufferAttribute(new Float32Array(shades), 1),
  );
  if (options.surfaceWrap) {
    // Paired lanceolate leaves form a moss shoot rather than a lawn blade.
    const positions: number[] = [-0.025, 0, 0, 0.025, 0, 0, -0.012, 0.96, 0, 0.012, 0.96, 0];
    const indices: number[] = [0, 1, 2, 1, 3, 2];
    for (let level = 0; level < 4; level++) {
      const y = 0.16 + level * 0.2;
      const span = 0.53 - level * 0.065;
      for (const side of [-1, 1]) {
        const n = positions.length / 3;
        positions.push(
          0,
          y,
          0,
          side * span * 0.58,
          y + 0.055,
          0.04,
          side * span,
          y + 0.24,
          0.015,
          side * span * 0.24,
          y + 0.17,
          0.065,
        );
        indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
      }
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
  }
  geometry.instanceCount = seeds.length;
  return geometry;
}

export const grassVertexShader = /* glsl */ `
  ${growthMaskShader}
  attribute vec2 aRoot;
  attribute vec2 aSize;
  attribute vec2 aDirection;
  attribute float aSeed;
  attribute float aShade;
  uniform sampler2D uTrail;
  uniform vec2 uPlane;
  uniform vec2 uPointer;
  uniform float uTime;
  varying float vHeight;
  varying float vShade;
  varying float vGrowth;
  void main() {
    float trail = texture2D(uTrail, growthUv(aRoot)).a;
    vec4 wave = growthWave(aRoot);
    float growth = smoothstep(0.12 + aSeed * 0.10, 0.55 + aSeed * 0.10, trail) * wave.x;
    // Established blades stay standing. Repeated pointer pulses should only
    // lift the new leading edge, rather than shake the whole meadow.
    float rising = 1.0 - smoothstep(0.45, 0.95, growth);
    vec3 front = wave.yzw * rising;
    float blade = position.y;
    vec3 root = vec3((aRoot - 0.5) * uPlane, 0.025);
    root.x += uPointer.x * sin(aRoot.y * 3.14159) * 0.035;
    root.y += uPointer.y * (0.2 + abs(aRoot.x - 0.5)) * 0.025;
    float lean = (aSeed - 0.5) * 1.6 + (aRoot.x > 0.5 ? -0.20 : 0.15);
    float breeze = sin(uTime * 1.55 + aSeed * 31.0) * 0.065;
    vec3 point = root;
    float across = (position.x * aSize.x + (lean + breeze + front.y * 0.35) * blade * blade * aSize.y) * growth;
    float outward = blade * aSize.y * pow(growth, 0.9) * (1.0 + front.x * 0.38 + front.z * blade * 0.08);
    point.xy += vec2(aDirection.y * across + aDirection.x * outward,
      -aDirection.x * across + aDirection.y * outward);
    point.z += (position.z + front.x * blade * blade * 0.035) * growth;
    vHeight = blade;
    vShade = (0.72 + aSeed * 0.5) * aShade;
    vGrowth = growth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

export const grassFragmentShader = /* glsl */ `
  uniform vec3 uGrassRoot;
  uniform vec3 uGrassMid;
  uniform vec3 uGrassTip;
  varying float vHeight;
  varying float vShade;
  varying float vGrowth;
  void main() {
    if (vGrowth < 0.015) discard;
    vec3 color = mix(uGrassRoot, uGrassMid, smoothstep(0.0, 0.65, vHeight));
    color = mix(color, uGrassTip, smoothstep(0.55, 1.0, vHeight));
    gl_FragColor = vec4(color * vShade, smoothstep(0.015, 0.15, vGrowth));
    #include <colorspace_fragment>
  }
`;
