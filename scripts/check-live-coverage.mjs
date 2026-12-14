import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const capture = JSON.parse(fs.readFileSync('content/live/beta-current-source.json', 'utf8'));
const testimonials = JSON.parse(
  fs.readFileSync('content/live/testimonials-current-source.json', 'utf8'),
);
const sources = { 'beta-home': capture, testimonials };
const definitions = JSON.parse(fs.readFileSync('content/essential-pages.json', 'utf8'));
const normalize = (s) => s.normalize('NFKC').replace(/\s+/g, '');
function units(value, result = []) {
  if (!value || typeof value !== 'object') return result;
  if (typeof value.text === 'string' && value.source) result.push(value);
  else for (const entry of Object.values(value)) units(entry, result);
  return result;
}
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let checked = 0;
try {
  const page = await browser.newPage();
  for (const definition of definitions) {
    const sourcePage = sources[definition.source];
    assert.equal(definition.sourceUrl, sourcePage.url);
    assert.equal(
      normalize(definition.title),
      normalize(sourcePage.blocks[definition.titleIndex].text),
    );
    assert.equal(definition.description, sourcePage.blocks[definition.descriptionIndex].text);
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + definition.path, {
      waitUntil: 'networkidle',
    });
    const rendered = normalize(await page.locator('main').textContent());
    for (const unit of units(definition)) {
      const sourcePage = sources[unit.source];
      const source =
        unit.variant === undefined
          ? sourcePage.blocks[unit.index].text.slice(unit.start || 0)
          : unit.after === undefined
            ? sourcePage.variants[unit.variant].quote
            : sourcePage.variants[unit.variant].after[unit.after];
      assert.equal(unit.text, source, definition.path + ': exact beta reference');
      assert.ok(
        rendered.includes(normalize(unit.text)),
        definition.path + ': missing ' + unit.text.slice(0, 90),
      );
      checked++;
    }
    await expect(page.locator('h1')).toHaveAccessibleName(definition.title);
  }
  const platform = definitions.find((p) => p.path === '/platform');
  const selected = new Set([
    ...units(platform).map((u) => u.index),
    platform.titleIndex,
    platform.descriptionIndex,
  ]);
  // Preserve the beta homepage's marketing explanations while excluding sample
  // patient dashboards, invented vendor UIs, decorative numbering and counters.
  const required = [
    1,
    137,
    138,
    118,
    76,
    83,
    84,
    89,
    90,
    98,
    99,
    106,
    107,
    112,
    113,
    135,
    140,
    169,
    170,
    190,
    234,
    248,
    271,
    272,
    273,
    ...Array.from({ length: 18 }, (_, i) => 171 + i),
    ...[191, 198, 205, 212, 219, 226].flatMap((i) => [i, i + 1]),
    ...Array.from({ length: 12 }, (_, i) => 235 + i),
    ...Array.from({ length: 21 }, (_, i) => 249 + i),
    ...capture.journey.flatMap((stage) => [
      stage.titleIndex,
      ...stage.features.flatMap((f) => [f.titleIndex, f.descriptionIndex]),
    ]),
    ...capture.agents.flatMap((a) => [a.titleIndex, a.descriptionIndex]),
  ];
  for (const index of required)
    assert.ok(selected.has(index), 'Preserved beta marketing block ' + index);
  const footer = await page
    .getByRole('navigation', { name: 'Footer' })
    .locator('a')
    .evaluateAll((els) => els.map((e) => e.href));
  for (const target of ['resources', 'privacy-policy', 'terms-of-service', 'hipaa-compliance'])
    assert.ok(footer.includes('https://firstpass.ai/#/' + target));
  console.log(
    `Passed: ${checked} exact source references (beta product copy and live testimonials) across four supporting pages; five capabilities, eight agents, integration/security copy, six care models, six benefits and the complete comparison retained; five exact attributed testimonials; external published resources/policies.`,
  );
} finally {
  await browser.close();
}
