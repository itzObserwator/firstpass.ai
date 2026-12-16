import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { dashboard, pillars, site } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const start = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY - 80);
  await page.evaluate((y) => scrollTo({ top: y + 2390, behavior: 'instant' }), start);
  const panel = page.locator('#pillar-4');
  await expect
    .poll(() => panel.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.99);
  await expect(panel.locator('.pillar-float-card')).toHaveCount(1);
  await expect(panel.locator('.branch-note')).toHaveCount(1);
  await expect(page.locator('.branch-note-top')).toHaveCount(0);
  await expect(panel.locator('.pillar-float-card strong')).toHaveText(pillars[4].metric);
  await expect(panel.locator('.pillar-metric-label')).toHaveText(pillars[4].metricLabel);
  await expect(panel.locator('.branch-note p')).toHaveText(pillars[4].detail);
  await expect(panel.locator('.branch-notification-heading')).toHaveText(pillars[4].title);
  await expect(panel.getByRole('link', { name: site.cta })).toHaveAttribute('href', '/demo');
  await expect(panel.locator('.pillar-float-card')).toHaveAttribute(
    'aria-label',
    `${pillars[4].title} metrics preview`,
  );
  await expect(panel.locator('.pillar-copy')).toHaveCSS('clip-path', 'inset(50%)');
  const anchor = await page.locator('.pillar-surface-anchor').boundingBox();
  assert.ok(
    Math.abs(anchor.width - 330) < 1 && Math.abs(anchor.height - 440) < 1,
    'Middle geometry stays 330 × 440',
  );
  await expect(
    page.locator('.pillar-surface-destination .journey-surface-metric'),
  ).toHaveAttribute('data-metric-value', '92%');
  const signal = page.locator('.pillar-surface-destination .journey-surface-metric');
  let previousMarkerX = 0;
  for (const [index, [label, value]] of dashboard.journey.entries()) {
    const ribbon = await signal.locator('svg').boundingBox();
    const fraction = [17, 67, 121, 175, 231, 290][index] / 300;
    await page.mouse.move(ribbon.x + ribbon.width * fraction, ribbon.y + ribbon.height * 0.5);
    await expect(signal.locator('.surface-metric-heading > span').nth(1)).toHaveText(label);
    await expect(signal).toHaveAttribute('data-metric-value', `${value}%`);
    await expect
      .poll(() =>
        signal
          .locator('.surface-metric-badge')
          .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41),
      )
      .toBeCloseTo([17, 67, 121, 175, 231, 290][index], 0);
    const markerX = await signal
      .locator('.surface-metric-badge')
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
    assert.ok(markerX > previousMarkerX, `${label} advances left to right`);
    previousMarkerX = markerX;
  }
  await page.mouse.move(60, 100);
  await expect(signal).toHaveAttribute('data-metric-value', '92%');
  await expect
    .poll(() =>
      signal
        .locator('.surface-metric-badge')
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41),
    )
    .toBeCloseTo(121, 0);
  const metric = await panel.locator('.pillar-float-card').boundingBox();
  const note = await panel.locator('.branch-note').boundingBox();
  assert.ok(metric.x < anchor.x && metric.x + metric.width > anchor.x, 'Upper-left overlap');
  assert.ok(
    note.x < anchor.x + anchor.width && note.x + note.width > anchor.x + anchor.width,
    'Lower-right overlap',
  );
  await page.mouse.move(60, 100);
  await page.screenshot({ path: '/tmp/firstpass-branch-cards-desktop.png' });
  for (const width of [390, 320, 768]) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    const tabs = page.getByRole('tablist', { name: 'Platform capabilities' });
    for (let index = 0; index < pillars.length; index++) {
      await tabs.getByRole('tab').nth(index).click();
      const active = page.locator('.pillar-slide:visible');
      await expect(active.locator('.pillar-copy h3')).toHaveText(pillars[index].title);
      await expect(active.locator('.branch-note p')).toHaveText(pillars[index].detail);
      await expect(active.locator('.pillar-metric-action')).toBeVisible();
      await expect(active.locator('.pillar-float-card')).toHaveCSS('transform', 'none');
      await expect(active.locator('.pillar-float-card')).toHaveCSS('rotate', 'none');
      assert.ok((await active.locator('.pillar-metric-action').boundingBox()).height >= 44);
      const copy = await active.locator('.pillar-copy').boundingBox();
      const mobileMetric = await active.locator('.pillar-float-card').boundingBox();
      const mobileNote = await active.locator('.branch-note').boundingBox();
      assert.ok(
        copy.y + copy.height <= mobileMetric.y || copy.x + copy.width <= mobileMetric.x,
        'Mobile copy stays clear of the floating metric',
      );
      assert.ok(
        mobileMetric.y + mobileMetric.height < mobileNote.y,
        'Mobile widgets have a clear gap',
      );
      assert.ok(
        mobileNote.x > mobileMetric.x,
        'Mobile keeps the desktop staggered composition',
      );
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await tabs.getByRole('tab').first().click();
    const rail = await tabs.boundingBox();
    assert.ok(rail.height < 75, 'Capability navigation stays in one compact row');
    await expect(page.locator('.branch-image')).toBeVisible();
    await page
      .locator('#capabilities')
      .screenshot({ path: `/tmp/firstpass-branch-cards-${width}.png` });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: two-widget composition, source values/action/preview descriptions, unchanged middle geometry, left-to-right journey labels/values/marker and hover reset, five mobile panels, touch targets, no overflow or runtime errors.',
  );
} finally {
  await browser.close();
}
