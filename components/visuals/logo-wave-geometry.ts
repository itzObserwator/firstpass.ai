import * as THREE from 'three';

export const WAVE_STRANDS = 24;
export const WAVE_BUNDLES = 3;
/** Shared analytic curves drive both the GPU strands and pointer proximity. */
export function wavePoint(t: number, strand: number, bundle: number, time: number) {
  const phase = t * Math.PI * 3.6 - time * 0.27 + bundle * 1.9;
  const carrier = 0.68 * Math.sin(phase) + 0.22 * Math.sin(t * Math.PI * 1.4 + time * 0.16);
  const fan = Math.sin(t * Math.PI * 2.55 - time * 0.21 + bundle * 0.95);
  const spread = (bundle === 1 ? 1.08 : bundle === 2 ? 0.62 : 0.92) * fan;
  return new THREE.Vector3(
    (t - 0.5) * 27,
    carrier + strand * spread + (bundle - 1) * 0.17 + (t - 0.5) * 27 * 0.18,
    0.3 * Math.cos(phase * 0.65) + strand * 0.18 - bundle * 0.1,
  );
}
/** One instanced draw builds three interwoven sheets of fine light filaments. */
export function createLogoWave() {
  const geometry = new THREE.InstancedBufferGeometry();
  const segments = 280;
  const points: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    points.push(i / segments, -1, 0, i / segments, 1, 0);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  const strands: number[] = [],
    bundles: number[] = [];
  for (let bundle = 0; bundle < WAVE_BUNDLES; bundle++)
    for (let line = 0; line < WAVE_STRANDS; line++) {
      strands.push((line / (WAVE_STRANDS - 1)) * 2 - 1);
      bundles.push(bundle);
    }
  geometry.setAttribute(
    'aStrand',
    new THREE.InstancedBufferAttribute(new Float32Array(strands), 1),
  );
  geometry.setAttribute(
    'aBundle',
    new THREE.InstancedBufferAttribute(new Float32Array(bundles), 1),
  );
  geometry.instanceCount = WAVE_BUNDLES * WAVE_STRANDS;
  geometry.boundingBox = new THREE.Box3(
    new THREE.Vector3(-14, -5, -1),
    new THREE.Vector3(14, 5, 1),
  );
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 15);
  return geometry;
}

export const waveVertex = /* glsl */ `
attribute float aStrand;
attribute float aBundle;
uniform float uTime;
uniform float uWidth;
varying float vEdge;
varying vec3 vWorld;
varying float vDepth;
vec3 curve(float t) {
  float phase = t * 3.14159265 * 3.6 - uTime * .27 + aBundle * 1.9;
  float carrier = .68 * sin(phase) + .22 * sin(t * 3.14159265 * 1.4 + uTime * .16);
  float fan = sin(t * 3.14159265 * 2.55 - uTime * .21 + aBundle * .95);
  float amplitude = aBundle < .5 ? .92 : (aBundle < 1.5 ? 1.08 : .62);
  return vec3((t-.5)*27.,carrier+aStrand*amplitude*fan+(aBundle-1.)*.17+(t-.5)*27.*.18,
    .3*cos(phase*.65)+aStrand*.18-aBundle*.1);
}
void main(){
  vec3 p=curve(position.x);
  vec2 tangent=normalize((curve(position.x+.0004)-curve(position.x-.0004)).xy);
  vec2 normal=vec2(-tangent.y,tangent.x);
  vWorld=p;vEdge=position.y;vDepth=aBundle;
  p.xy+=normal*position.y*uWidth;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export const waveFragment = /* glsl */ `
uniform vec3 uRest;
uniform vec3 uBlue;
uniform vec3 uRevealPoint;
uniform float uReveal;
varying float vEdge;
varying vec3 vWorld;
varying float vDepth;
void main(){
  float core=exp(-pow(vEdge*5.2,2.));
  float glow=exp(-pow(vEdge*1.7,2.))*.17;
  float local=(1.-smoothstep(.2,3.8,length((vWorld-uRevealPoint).xy)))*uReveal;
  vec3 colour=mix(uRest,uBlue,local);
  float opacity=(core*.7+glow)*(vDepth>1.5?.38:.67);
  opacity*=mix(1.,1.35,local);
  if(opacity<.004)discard;
  gl_FragColor=vec4(colour,opacity);
  #include <colorspace_fragment>
}`;
