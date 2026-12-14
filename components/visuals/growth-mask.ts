/** Coherent edge distortion keeps the growing tuft attached to irregular rock. */
export const growthMaskShader = /* glsl */ `
  uniform sampler2D uWave;
  float growthRandom(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float growthNoise(vec2 p) {
    vec2 c = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(growthRandom(c), growthRandom(c + vec2(1.0,0.0)), f.x),
      mix(growthRandom(c + vec2(0.0,1.0)), growthRandom(c + vec2(1.0)), f.x), f.y);
  }
  vec2 growthUv(vec2 uv) {
    vec2 edge = vec2(growthNoise(uv * vec2(67.0,23.0)), growthNoise(uv * vec2(53.0,19.0) + 4.7)) - 0.5;
    return clamp(uv + edge * vec2(0.022,0.055), 0.0, 1.0);
  }
  vec4 growthWave(vec2 uv) {
    vec4 wave = texture2D(uWave, growthUv(uv));
    return vec4(wave.r, wave.g, wave.ba * 2.0 - 1.0);
  }
`;
