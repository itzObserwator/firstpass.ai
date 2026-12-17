import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { dashboard, agents } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const cards = page.locator('.journey-metric-card');
  await expect(cards).toHaveCount(3);
  const first = cards.nth(0),
    during = cards.nth(1),
    after = cards.nth(2);
  await expect(first.locator('.journey-small-metric').first()).toContainText(
    dashboard.metrics[0][1],
  );
  await page.evaluate(() => document.fonts.ready);
  const heights = await first
    .locator('.journey-small-metric > strong')
    .evaluateAll((values) => values.map((value) => value.getBoundingClientRect().top));
  assert.equal(heights.length, 3);
  assert.ok(
    Math.max(...heights) - Math.min(...heights) < 1,
    'Before care values share a baseline at 1440px',
  );
  for (const [index, [label, value]] of dashboard.journey.slice(0, 3).entries()) {
    await expect(first.locator('.journey-preparation-step').nth(index)).toContainText(
      `${value}%`,
    );
    await expect(first.locator('.journey-preparation-step').nth(index)).toContainText(label);
    assert.equal(
      await first
        .locator('.journey-preparation-track > div')
        .nth(index)
        .evaluate((el) => el.style.height),
      `${value}%`,
    );
  }
  await expect(during.locator('.journey-completion-value')).toHaveText('88%');
  await expect(during.locator('.journey-completion-rail')).toHaveAttribute(
    'aria-label',
    'Checked in: 88%',
  );
  const experience = agents.find((a) => a.name === 'Experience Agent');
  await expect(after.locator('.journey-feedback-value')).toHaveText('71Patient NPS');
  for (const [label, value] of experience.metrics.slice(1)) {
    await expect(after.locator('.journey-metric-strip')).toContainText(label);
    await expect(after.locator('.journey-metric-strip')).toContainText(value);
  }
  await expect(page.locator('#journey .journey-tasks')).toHaveCount(0);
  for (let index = 0; index < 3; index++) {
    await expect(cards.nth(index)).toHaveAttribute('aria-label', /metrics preview$/);
    const words = (await cards.nth(index).innerText()).trim().split(/\s+/).length;
    assert.ok(words <= 35, `Card ${index + 1} has a concise text hierarchy (${words} words)`);
  }
  await expect(during.locator('.journey-small-metric')).toHaveCount(2);
  for (const width of [1440, 1024, 801, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (let index = 0; index < (await cards.count()); index++) {
      if (width <= 800)
        await page
          .getByRole('tablist', { name: 'Patient journey stages' })
          .getByRole('tab')
          .nth(index)
          .click();
      const card = cards.nth(index);
      await expect
        .poll(() => card.evaluate((el) => el.scrollHeight - el.clientHeight), {
          message: `Card ${index + 1} content overflow at ${width}px`,
        })
        .toBeLessThanOrEqual(1);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page
      .locator('#journey')
      .evaluate((el) =>
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
      );
    if (width === 1440 || width === 390)
      await page.screenshot({ path: `/tmp/firstpass-journey-metrics-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page
    .locator('.journey-grid')
    .screenshot({ path: '/tmp/firstpass-journey-cards-simplified.png' });
  assert.deepEqual(errors, []);
  console.log(
    'Passed: three source-backed metric layouts, truthful funnel geometry, concise text budgets, no task lists, preview descriptions, six viewport widths, no clipping or runtime errors.',
  );
} finally {
  await browser.close();
}
