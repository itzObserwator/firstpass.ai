import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const data = JSON.parse(fs.readFileSync('content/platform-depth.json', 'utf8'));
const capture = JSON.parse(fs.readFileSync('content/live/platform-depth-source.json', 'utf8'));
const docs = Object.fromEntries(capture.documents.map((d) => [d.id, d]));
docs['beta-home'] = JSON.parse(
  fs.readFileSync('content/live/beta-current-source.json', 'utf8'),
);
const units = (value, result = []) => {
  if (!value || typeof value !== 'object') return result;
  if (typeof value.text === 'string' && value.source) result.push(value);
  else for (const child of Object.values(value)) units(child, result);
  return result;
};
const normalize = (s) => s.normalize('NFKC').replace(/\s+/g, '');
const all = units(data);
for (const unit of all) {
  const source = docs[unit.source];
  assert.ok(source, 'Captured source ' + unit.source);
  const original = source.blocks[unit.index].text;
  assert.equal(
    unit.text,
    original.slice(unit.start ?? 0, unit.end),
    'Exact source text ' + unit.text.slice(0, 70),
  );
}
assert.equal(data.architecture.modules.length, 6);
assert.equal(data.audiences.cards.length, 4);
assert.equal(data.agents.length, 8);
assert.equal(data.integrations.directory.flatMap((g) => g.items).length, 24);
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(origin + '/platform', { waitUntil: 'networkidle' });
    const rendered = normalize(await page.locator('main').textContent());
    for (const unit of all)
      assert.ok(
        rendered.includes(normalize(unit.text)),
        'Rendered source text: ' + unit.text.slice(0, 70),
      );
    await expect(page.locator('.depth-module')).toHaveCount(6);
    await expect(page.locator('.depth-audience-grid article')).toHaveCount(4);
    const topics = [
      'journey',
      'feedback',
      'engagement',
      'agents',
      'integrations',
      'analytics',
    ];
    for (const [index, detail] of (
      await page.locator('.depth-module > details').all()
    ).entries()) {
      await detail.locator('summary').click();
      await expect(detail.locator('.depth-demo-link')).toHaveAttribute(
        'href',
        '/demo?topic=' + topics[index],
      );
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'Expanded module fits ' + width,
      );
      await detail.locator('summary').click();
    }
    const workflow = page.locator('#module-engagement-workflows > details');
    await workflow.locator('summary').click();
    await expect(workflow.locator('tbody tr')).toHaveCount(5);
    if (width <= 800) {
      assert.ok(
        await workflow
          .locator('.depth-table-scroll')
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        'All four workflow fields fit without sideways scrolling',
      );
      for (const label of await workflow
        .locator('tbody tr')
        .first()
        .locator('.depth-cell-label')
        .all())
        await expect(label).toBeVisible();
    }
    await expect(workflow.locator('table')).toContainText(
      'AI risk assessment — escalate if no-show risk > 70%',
    );
    const directory = page.locator('#integration-directory');
    await directory.locator('summary').click();
    await expect(directory.locator('li')).toHaveCount(24);
    await expect(page.locator('#integration-flow .depth-demo-link')).toHaveAttribute(
      'href',
      '/demo?topic=integrations',
    );
    const library = page.getByRole('tablist', { name: 'AI agent library' });
    for (const [i, agent] of data.agents.entries()) {
      await library.getByRole('tab').nth(i).click();
      const detail = page.locator('#' + agent.id);
      if (!(await detail.evaluate((el) => el.open))) await detail.locator('summary').click();
      await expect(detail.locator('.depth-demo-link')).toHaveAttribute(
        'href',
        '/demo?topic=agents&agent=' + agent.id,
      );
      await expect(detail.locator('.depth-features > div')).toHaveCount(
        agent.capabilities.length,
      );
      await expect(detail.locator('.depth-agent-workflow > li')).toHaveCount(
        agent.workflow.length,
      );
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'Agent detail fits ' + width,
      );
    }
    await library.getByRole('tab').first().click();
    const first = page.locator('#agent-access');
    const related = data.agents[0].related[0];
    await first.getByRole('link', { name: related.title.text, exact: true }).click();
    const target = data.agents.findIndex((a) => '#' + a.id === related.href);
    await expect(library.getByRole('tab').nth(target)).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.locator(related.href)).toHaveAttribute('open', '');
    await expect(page.locator('#comparison .essential-topic')).toHaveAttribute('open', '');
    await expect(page.locator('#comparison')).toContainText('Manual processes');
    await page
      .locator('#platform-architecture')
      .screenshot({ path: `/tmp/firstpass-platform-depth-${width}.png` });
    await page.goto(origin + '/client-stories', { waitUntil: 'networkidle' });
    const fresh = docs['main-testimonials'];
    const renderedStories = normalize(await page.locator('main').textContent());
    for (const quote of fresh.variants)
      assert.ok(
        renderedStories.includes(normalize(quote.quote)),
        'Preserved current published quote',
      );
    await expect(page.locator('.story-frame-founder')).toHaveCount(1);
    await expect(page.locator('.story-frame-client')).toHaveCount(4);
    await expect(page.locator('.story-frame-founder .story-perspective-label')).toHaveText(
      'Founder perspective',
    );
    await expect(page.locator('.stories-evidence')).toContainText('each speaker by role');
    await expect(page.locator('.stories-evidence')).toContainText('KLAS Research');
    await expect(page.locator('.stories-evidence')).toContainText(
      'founder and CEO of Vectramind Groups',
    );
    await expect(page.locator('.story-platform-context')).toHaveCount(5);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Client Stories fits ' + width,
    );
  }
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await staticPage.goto(origin + '/platform');
  const detail = staticPage.locator('#module-journey-intelligence > details');
  await detail.locator('summary').click();
  await expect(detail.locator('.depth-features')).toBeVisible();
  await staticPage.close();
  await page.goto(origin, { waitUntil: 'networkidle' });
  await expect(page.locator('.platform-depth,.stories-evidence')).toHaveCount(0);
  assert.deepEqual(errors, []);
  console.log(
    `Passed: ${all.length} exact published source references; six modules, four audiences, eight agent details/related links, five workflow steps, 24 connectors, current quotes and founder/client distinction; responsive disclosures and no-JavaScript access; no homepage additions.`,
  );
} finally {
  await browser.close();
}
