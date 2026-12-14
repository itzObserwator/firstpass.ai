import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(origin, { waitUntil: 'networkidle' });
  const chapter = page.locator('.journey-experience');
  await expect(chapter).toHaveClass(/is-connected/);
  const journeyTop = await page
    .locator('#journey')
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y - 180), journeyTop);
  await expect
    .poll(async () =>
      Number(
        await page
          .locator('.journey-glass')
          .last()
          .evaluate((el) => getComputedStyle(el).opacity),
      ),
    )
    .toBeGreaterThan(0.99);
  await page.screenshot({ path: '/tmp/firstpass-journey-reveal.png' });
  const [start, end] = await page.evaluate(() => [
    document.querySelector('.journey-grid').getBoundingClientRect().bottom +
      scrollY -
      innerHeight +
      55,
    document.querySelector('#capabilities').parentElement.getBoundingClientRect().top +
      scrollY -
      80,
  ]);
  let previous;
  for (const progress of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
    await page.evaluate((y) => scrollTo(0, y), start + (end - start) * progress);
    await expect
      .poll(async () =>
        Math.abs(Number(await chapter.getAttribute('data-handoff')) - progress),
      )
      .toBeLessThan(0.025);
    const surface = page.locator('.journey-shared-surface');
    await expect(surface).toHaveCSS('visibility', 'visible');
    await expect(surface.locator('.journey-surface-metric')).toBeHidden();
    await expect(
      page.locator('.pillar-surface-destination .journey-surface-metric'),
    ).toHaveCSS('opacity', '0');
    const box = await surface.boundingBox();
    assert.ok(
      box.y > 70 && box.y + box.height < 1100,
      'The middle background remains in view while the cards scroll away',
    );
    if (previous)
      assert.ok(
        Math.abs(box.y - previous.y) < 100,
        'No abrupt jump during the shared-surface handoff',
      );
    previous = box;
    if (progress === 0.6)
      await page.screenshot({ path: '/tmp/firstpass-journey-transfer.png' });
  }
  await page.evaluate((y) => scrollTo(0, y + 4), end);
  await expect(chapter).toHaveAttribute('data-handoff', '1.000');
  await expect(page.locator('.journey-shared-surface')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.pillar-surface-destination')).toHaveCSS('visibility', 'visible');
  await expect(chapter).toHaveClass(/is-surface-settled/);
  await expect(page.locator('.pillar-surface-destination .journey-surface-metric')).toHaveCSS(
    'opacity',
    '1',
  );
  await page.screenshot({ path: '/tmp/firstpass-journey-arrived.png' });
  await page.evaluate((y) => scrollTo(0, y), start + (end - start) * 0.5);
  await expect
    .poll(async () => Number(await chapter.getAttribute('data-handoff')))
    .toBeLessThan(0.55);
  await expect(page.locator('.journey-shared-surface')).toHaveCSS('visibility', 'visible');
  await expect(chapter).not.toHaveClass(/is-surface-settled/);
  await expect(page.locator('.journey-shared-surface .journey-surface-metric')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(chapter).not.toHaveClass(/is-connected/);
  await expect(page.locator('.journey-shared-surface')).toBeHidden();
  for (const card of await page.locator('.journey-glass').all())
    await expect(card).toHaveCSS('opacity', '1');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(
        async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        { message: `No overflow at ${width}px after responsive layout settles` },
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#journey').screenshot({ path: '/tmp/firstpass-journey-mobile.png' });
  assert.deepEqual(errors, [], 'No runtime or hydration errors');
  console.log(
    'Passed: staged reveal, continuous background handoff, resting surface, reverse scrolling, live reduced motion, responsive layouts, and clean hydration.',
  );
} finally {
  await browser.close();
}
