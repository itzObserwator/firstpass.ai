import * as THREE from 'three';
import { growthMaskShader } from './growth-mask';

/** Sparse violet meadow flowers visible in the close-up reference frames. */
export function createWildflowers(grass: THREE.InstancedBufferGeometry) {
  const positions: number[] = [];
  const parts: number[] = [];
  const indices: number[] = [];
  const vertex = (x: number, y: number, z: number, part: number) => {
    const index = parts.length;
    positions.push(x, y, z);
    parts.push(part);
    return index;
  };
  const stem = [
    vertex(-0.055, 0, 0, 0),
    vertex(0.055, 0, 0, 0),
    vertex(-0.03, 1, 0, 0),
    vertex(0.03, 1, 0, 0),
  ];
  indices.push(stem[0], stem[1], stem[2], stem[1], stem[3], stem[2]);
  for (let petal = 0; petal < 5; petal++) {
    const angle = (petal * Math.PI * 2) / 5;
    const point = (radius: number, tangent: number, z: number) =>
      vertex(
        Math.cos(angle) * radius - Math.sin(angle) * tangent,
        Math.sin(angle) * radius + Math.cos(angle) * tangent,
        z,
        1,
      );
    const a = point(0.12, -0.08, 0);
    const b = point(0.54, -0.29, 0.06);
    const c = point(0.95, 0, 0.13);
    const d = point(0.54, 0.29, 0.06);
    const e = point(0.12, 0.08, 0);
    indices.push(a, b, c, a, c, d, a, d, e);
  }
  const center = vertex(0, 0, 0.14, 2);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const b = ((i + 1) * Math.PI * 2) / 5;
    indices.push(
      center,
      vertex(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.14, 2),
      vertex(Math.cos(b) * 0.19, Math.sin(b) * 0.19, 0.14, 2),
    );
  }
  const sourceRoots = grass.getAttribute('aRoot');
  const sourceSeeds = grass.getAttribute('aSeed');
  const roots: number[] = [];
  const sizes: number[] = [];
  const seeds: number[] = [];
  const count = Math.min(520, sourceRoots.count);
  for (let i = 0; i < count; i++) {
    const source = Math.floor((i * sourceRoots.count) / count);
    const seed = sourceSeeds.getX(source);
    roots.push(sourceRoots.getX(source), sourceRoots.getY(source));
    sizes.push(0.031 + seed * 0.018, 0.17 + seed * 0.13);
    seeds.push(seed);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aPart', new THREE.Float32BufferAttribute(parts, 1));
  geometry.setIndex(indices);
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
  geometry.instanceCount = count;
  return geometry;
}

export const flowerVertexShader = /* glsl */ `
  ${growthMaskShader}
  attribute vec2 aRoot;
  attribute vec2 aSize;
  attribute float aSeed;
  attribute float aPart;
  uniform sampler2D uTrail;
  uniform vec2 uPlane;
  uniform vec2 uPointer;
  uniform float uTime;
  varying float vPart;
  varying float vRadius;
  varying float vShade;
  varying float vGrowth;
  void main() {
    vec4 wave = growthWave(aRoot);
    float growth = smoothstep(0.20 + aSeed * 0.07, 0.66, texture2D(uTrail, growthUv(aRoot)).a) * wave.x;
    vec3 front = wave.yzw * (1.0 - smoothstep(0.45, 0.95, growth));
    float stem = 1.0 - step(0.5, aPart);
    float height = mix(1.0, position.y, stem);
    float lean = (aSeed - 0.5) * 0.7 - 0.12 + sin(uTime * 1.4 + aSeed * 21.0) * 0.045;
    vec3 point = vec3((aRoot - 0.5) * uPlane, 0.13);
    point.x += uPointer.x * sin(aRoot.y * 3.14159) * 0.035;
    point.y += uPointer.y * (0.2 + abs(aRoot.x - 0.5)) * 0.025;
    point.x += (position.x * aSize.x + height * height * (lean + front.y * 0.25) * aSize.y) * growth;
    point.y += (height * aSize.y * (1.0 + front.x * 0.22) + (1.0 - stem) * position.y * aSize.x) * pow(growth, 0.9);
    point.z += (position.z + front.x * height * 0.025) * growth;
    vPart = aPart;
    vRadius = length(position.xy);
    vShade = 0.85 + aSeed * 0.3;
    vGrowth = growth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

export const flowerFragmentShader = /* glsl */ `
  uniform vec3 uGrassMid;
  uniform vec3 uPetalRoot;
  uniform vec3 uPetalTip;
  varying float vPart;
  varying float vRadius;
  varying float vShade;
  varying float vGrowth;
  void main() {
    if (vGrowth < 0.02) discard;
    vec3 color = uGrassMid * 0.7;
    if (vPart > 0.5) color = mix(uPetalRoot, uPetalTip, smoothstep(0.05, 0.9, vRadius));
    if (vPart > 1.5) color = vec3(0.63, 0.53, 0.30);
    gl_FragColor = vec4(color * vShade, smoothstep(0.02, 0.18, vGrowth));
    #include <colorspace_fragment>
  }
`;
