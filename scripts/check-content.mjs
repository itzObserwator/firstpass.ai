import * as content from '../content/firstpass.ts';

import fs from 'node:fs';
import assert from 'node:assert/strict';

// This checks transcription provenance, NOT factual validation or compliance.
// Security, integrations and real outcomes need independent owner evidence.
// Verify every marketing string against the captured source, including hidden
// tab panels. URLs and fragment IDs are routing rather than marketing copy.
const source = JSON.parse(
  fs.readFileSync(new URL('../content/source-text.json', import.meta.url), 'utf8'),
);
const normalize = (value) =>
  value.normalize('NFKC').replace(/\s+/g, '').replace(/\s*TM/g, 'TM').trim();
const live = JSON.parse(
  fs.readFileSync(new URL('../content/live/source.json', import.meta.url), 'utf8'),
);
const current = JSON.parse(
  fs.readFileSync(new URL('../content/live/current-source.json', import.meta.url), 'utf8'),
);
const beta = JSON.parse(
  fs.readFileSync(
    new URL('../content/live/beta-current-source.json', import.meta.url),
    'utf8',
  ),
);
const testimonials = JSON.parse(
  fs.readFileSync(
    new URL('../content/live/testimonials-current-source.json', import.meta.url),
    'utf8',
  ),
);
const text = normalize(
  testimonials.blocks.map((b) => b.text).join(' ') +
    testimonials.variants.map((v) => v.quote + ' ' + v.after.join(' ')).join(' ') +
    ' ' +
    beta.blocks.map((b) => b.text).join(' ') +
    ' ' +
    current.pages
      .flatMap((p) => p.blocks)
      .map((b) => b.text)
      .join(' ') +
    ' ' +
    source.text.join(' ') +
    ' ' +
    live
      .flatMap((p) => [...p.blocks, ...p.variants.flatMap((v) => v.blocks)])
      .map((b) => b.text)
      .join(' '),
);
let checked = 0;
function verify(value, path = '') {
  if (typeof value === 'string') {
    if (value.startsWith('http') || value.startsWith('#') || value.endsWith('.html')) return;
    assert.ok(text.includes(normalize(value)), `Unsourced content at ${path}: ${value}`);
    checked++;
  } else if (Array.isArray(value))
    value.forEach((entry, index) => verify(entry, `${path}.${index}`));
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([key, entry]) => verify(entry, `${path}.${key}`));
}
verify(content);
for (const page of JSON.parse(
  fs.readFileSync(new URL('../content/essential-pages.json', import.meta.url), 'utf8'),
)) {
  verify(page.title, `${page.path}.title`);
  verify(page.description, `${page.path}.description`);
}
console.log(
  `Passed: ${checked} content strings match the original transcript and ${live.length} captured live pages. This verifies provenance, not factual claims.`,
);
