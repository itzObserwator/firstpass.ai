import fs from 'node:fs/promises';
import sharp from 'sharp';
// Supply the unoptimized Blender export, not the already optimized runtime asset.
if (!process.argv[2])
  throw new Error('Usage: node scripts/optimize-hospital-textures.mjs <original.glb>');
const file = 'public/models/firstpass-hospital-v4.glb';
const b = await fs.readFile(process.argv[2]);
const jsonLength = b.readUInt32LE(12),
  j = JSON.parse(b.toString('utf8', 20, 20 + jsonLength));
if (j.extensionsUsed?.includes('EXT_texture_webp'))
  throw new Error('Input is already optimized; use the original Blender export.');
const bin = b.subarray(20 + jsonLength + 8);
const replacements = new Map();
for (const image of j.images) {
  const view = j.bufferViews[image.bufferView],
    original = bin.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength);
  const color = /albedo|diff/i.test(image.name);
  const encoded = await sharp(original)
    .webp(color ? { quality: 88, effort: 6 } : { lossless: true, effort: 6 })
    .toBuffer();
  if (encoded.length < original.length) {
    replacements.set(image.bufferView, encoded);
    image.mimeType = 'image/webp';
  }
  console.log(image.name, original.length, encoded.length);
}
let offset = 0;
const chunks = [];
j.bufferViews.forEach((view, index) => {
  const data =
    replacements.get(index) ||
    bin.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength);
  view.byteOffset = offset;
  view.byteLength = data.length;
  chunks.push(data);
  offset += data.length;
  const padding = (4 - (offset % 4)) % 4;
  if (padding) {
    chunks.push(Buffer.alloc(padding));
    offset += padding;
  }
});
j.extensionsUsed.push('EXT_texture_webp');
j.extensionsRequired.push('EXT_texture_webp');
for (const texture of j.textures) {
  const source = texture.source;
  if (j.images[source]?.mimeType === 'image/webp') {
    texture.extensions = { ...texture.extensions, EXT_texture_webp: { source } };
    delete texture.source;
  }
}
j.buffers[0].byteLength = offset;
let json = Buffer.from(JSON.stringify(j));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
const binary = Buffer.concat(chunks);
const header = Buffer.alloc(20);
header.write('glTF');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + binary.length, 8);
header.writeUInt32LE(json.length, 12);
header.write('JSON', 16);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(binary.length);
bh.write('BIN\0', 4);
const result = Buffer.concat([header, json, bh, binary]);
await fs.writeFile(file, result);
const mp = 'assets/blender/hospital-reference-manifest.json';
const manifest = JSON.parse(await fs.readFile(mp));
manifest.bytes = result.length;
manifest.texture_optimization = {
  format: 'EXT_texture_webp',
  albedo_quality: 88,
  data_maps: 'lossless',
  original_bytes: b.length,
  geometry_unchanged: true,
};
await fs.writeFile(mp, JSON.stringify(manifest, null, 2) + '\n');
console.log('Total', b.length, result.length);
