import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { comparison, story } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const root = page.locator('#why');
  await root.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.48,
      behavior: 'instant',
    }),
  );
  await page.waitForTimeout(900);
  const partial = Number(await root.getAttribute('data-reveal-progress'));
  assert.ok(partial > 0.1 && partial < 0.8, 'Scroll arrival has a partial reveal state');
  const early = await root
    .locator('.comparison-legacy')
    .first()
    .evaluate((el) => Number(getComputedStyle(el).opacity));
  assert.ok(early < 0.4, 'Traditional column waits until after the brand reveal');
  await page.screenshot({ path: '/tmp/firstpass-comparison-reveal.png' });
  await root.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }),
  );
  await page.waitForTimeout(1200);
  await expect(root.locator('tbody tr')).toHaveCount(comparison.rows.length);
  for (let i = 0; i < comparison.rows.length; i++) {
    const [dimension, traditional, firstpass] = comparison.rows[i];
    await expect(root.locator('tbody tr').nth(i).locator('th')).toContainText(dimension);
    await expect(root.locator('tbody tr').nth(i).locator('th')).toContainText(firstpass);
    await expect(root.locator('tbody tr').nth(i).locator('.comparison-legacy')).toHaveText(
      'Absent',
    );
    await expect(
      root.locator('tbody tr').nth(i).locator('.comparison-legacy'),
    ).toHaveAttribute('title', traditional);
  }
  await expect(root.locator('.comparison-reference-description')).toHaveText(story.statement);
  assert.ok(
    (await root
      .locator('.comparison-legacy')
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity))) > 0.98,
  );
  const highlight = await root.locator('.comparison-highlight').boundingBox();
  const sheet = await root.locator('.comparison-sheet').boundingBox();
  assert.ok(
    highlight.y < sheet.y - 40,
    'Firstpass column stands above the glass comparison panel',
  );
  await page.screenshot({ path: '/tmp/firstpass-comparison-desktop.png' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(800);
  assert.ok(
    Number(await root.getAttribute('data-reveal-progress')) < 0.01,
    'Reverse scrolling resets the sequence',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await root.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
  );
  await page.waitForTimeout(500);
  assert.equal(
    await root.locator('.comparison-assembly').evaluate((el) => getComputedStyle(el).filter),
    'none',
  );
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await mobile
    .locator('#why')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await mobile.waitForTimeout(500);
  assert.ok(
    await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Mobile has no horizontal overflow',
  );
  const mobileHighlight = await mobile.locator('.comparison-highlight').boundingBox();
  const mobileCheck = await mobile.locator('.comparison-check').first().boundingBox();
  assert.ok(
    Math.abs(
      mobileHighlight.x + mobileHighlight.width / 2 - mobileCheck.x - mobileCheck.width / 2,
    ) < 1,
    'Mobile checkmarks align with the raised brand column',
  );
  const terrain = await mobile.locator('.comparison-waves').boundingBox();
  assert.ok(
    Math.abs(terrain.x) < 1 && terrain.width >= 389,
    'Abstract waves span the full mobile viewport',
  );
  await mobile.locator('#why').screenshot({ path: '/tmp/firstpass-comparison-mobile.png' });
  assert.deepEqual(errors, []);
  console.log(
    'Passed: staged comparison reveal, delayed traditional column, raised Firstpass column, six sourced comparisons, reverse scrolling, reduced motion, mobile layout, and clean rendering.',
  );
} finally {
  await browser.close();
}
