import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
const manifest = JSON.parse(
  await readFile('assets/blender/hospital-reference-manifest.json', 'utf8'),
);
const file = await readFile(manifest.glb);
assert.equal(file.toString('ascii', 0, 4), 'glTF');
assert.equal(file.readUInt32LE(4), 2);
assert.equal(file.readUInt32LE(8), file.length);
const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
assert.match(gltf.asset.generator, /Blender I\/O/);
assert.equal(gltf.scenes.length, 1, 'Export only the hospital, without Blender defaults');
assert.equal(gltf.scenes[0].name, 'Firstpass_Hospital');
assert.equal(gltf.meshes.length, manifest.web_meshes);
assert.ok(gltf.meshes.length <= 33, 'Material batching limits architecture draw calls');
assert.ok(gltf.extensionsRequired.includes('KHR_draco_mesh_compression'));
assert.ok(
  gltf.meshes.every((m) => m.primitives.every((p) => p.extensions.KHR_draco_mesh_compression)),
);
assert.equal(
  gltf.images.length,
  12,
  'Embedded albedo/normal/roughness maps for four surfaces',
);
assert.ok(gltf.images.every((image) => Number.isInteger(image.bufferView) && !image.uri));
assert.ok(
  gltf.buffers.every((buffer) => !buffer.uri),
  'No remote texture or geometry dependencies',
);
assert.ok(!gltf.cameras && !gltf.animations, 'Web camera remains controlled by scroll');
assert.ok(!gltf.nodes.some((node) => node.name === 'Cube'));
assert.ok(gltf.nodes.some((node) => node.name === 'WEB_Floor_Stone'));
const triangles = gltf.meshes.reduce(
  (total, m) =>
    total + m.primitives.reduce((n, p) => n + gltf.accessors[p.indices].count / 3, 0),
  0,
);
assert.equal(triangles, manifest.triangles);
assert.equal(file.length, manifest.bytes);
assert.ok(file.length < 5_000_000, 'Full-detail hospital texture budget stays under 5 MB');
assert.ok(gltf.extensionsRequired.includes('EXT_texture_webp'));
assert.ok(gltf.images.filter((image) => image.mimeType === 'image/webp').length >= 11);
assert.equal(manifest.texture_optimization?.data_maps, 'lossless');
const blend = await readFile(manifest.blend);
assert.equal(blend.toString('ascii', 0, 7), 'BLENDER', 'Editable Blender source exists');
assert.equal(manifest.version, 4, 'Load the reference-led equipment and refined architecture');
assert.equal(manifest.equipment.bore_diameter_m, 0.86);
assert.equal(manifest.equipment.table_occupied, false, 'Scanner couch remains empty');
assert.deepEqual(manifest.equipment.people_meshes, [], 'No named human/character meshes');
assert.ok(manifest.components > 2300, 'Individual authoring components retained in source');
for (const name of ['draco_decoder.wasm', 'draco_wasm_wrapper.js', 'draco_decoder.js'])
  assert.ok((await stat(`public/models/draco/${name}`)).size > 1000);
console.log(
  `Passed: editable Blender source; ${manifest.components} components, ${gltf.meshes.length} material batches, ${triangles.toLocaleString()} triangles, ${(file.length / 1e6).toFixed(2)} MB; embedded PBR maps and local Draco decoding.`,
);
