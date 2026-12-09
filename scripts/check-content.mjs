import * as content from '../content/firstpass.ts';
import fs from 'node:fs';
import assert from 'node:assert/strict';

// Verify every marketing string against the captured source, including hidden
// tab panels. URLs and fragment IDs are routing rather than marketing copy.
const source = JSON.parse(
  fs.readFileSync(new URL('../content/source-text.json', import.meta.url), 'utf8'),
);
const normalize = (value) =>
  value.normalize('NFKC').replace(/\s+/g, ' ').replace(/\s*TM/g, 'TM').trim();
const text = normalize(source.text.join(' '));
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
console.log(`Passed: ${checked} content strings match ${source.url}.`);
