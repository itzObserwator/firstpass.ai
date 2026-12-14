import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GrowthWave } from '../lib/growth-wave.ts';

const wave = new GrowthWave();
wave.resize(1000, 400);
wave.emit(new THREE.Vector2(0.5, 0.5), true);
function sample(u, v) {
  const { data, width, height } = wave.texture.image;
  const offset = (Math.floor(v * height) * width + Math.floor(u * width)) * 4;
  return { arrival: data[offset] / 255, crest: data[offset + 1] / 255 };
}
wave.update(0.05);
assert.ok(
  sample(0.52, 0.5).crest > sample(0.6, 0.5).crest + 0.3,
  'The crest starts close to the cursor',
);
for (let i = 0; i < 4; i++) wave.update(0.05);
assert.ok(
  sample(0.6, 0.5).crest > sample(0.52, 0.5).crest + 0.3,
  'The crest travels outwards rather than pulsing in place',
);
assert.ok(sample(0.52, 0.5).arrival > 0.95, 'Grass stays raised behind the travelling front');
for (let i = 0; i < 30; i++) wave.update(0.05);
assert.equal(wave.peak, 0, 'A stationary hover settles after the crest passes');
const count = wave.emissionCount;
wave.emit(new THREE.Vector2(0.7, 0.5), true);
wave.update(0.05);
assert.equal(wave.emissionCount, count + 1);
assert.ok(sample(0.72, 0.5).crest > 0.5, 'A new hover launches a new travelling crest');

// Reproduce the recording: sweep continuously while replacing old fronts,
// occasionally losing the alpha hit at the rock's edge for one pointer event.
wave.reset();
wave.emit(new THREE.Vector2(0.5, 0.5), true);
for (let i = 0; i < 12; i++) wave.update(1 / 60);
let previousArrival = sample(0.52, 0.5).arrival;
assert.ok(previousArrival > 0.95);
for (let frame = 0; frame < 180; frame++) {
  if (frame % 6 === 0) {
    wave.emit(new THREE.Vector2(0.5 + Math.sin(frame * 0.13) * 0.09, 0.5), frame % 18 === 0);
  }
  wave.update(1 / 60);
  const arrival = sample(0.52, 0.5).arrival;
  assert.ok(
    arrival >= previousArrival,
    'Existing grass must not collapse on movement or edge re-entry',
  );
  previousArrival = arrival;
}
wave.reset();
assert.equal(
  sample(0.52, 0.5).arrival,
  0,
  'A completely faded interaction starts a fresh reveal',
);
wave.emit(new THREE.Vector2(0.2, 0.5), true);
for (let i = 0; i < 90; i++) wave.update(1 / 60);
assert.equal(sample(0.98, 0.5).arrival, 0, 'Settling must not reveal untouched distant rock');
wave.dispose();
console.log(
  'Passed: outward propagation, settling, continuous growth during moving waves and edge re-entry, fresh reset, and untouched rock.',
);
