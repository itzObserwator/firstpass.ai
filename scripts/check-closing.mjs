import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { buyerJourney } from '../content/buyer-journey.ts';
import { closing, dashboard } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const root = page.locator('.closing-showcase');
  await expect(root).toHaveAttribute('data-reveal-state', 'waiting');
  await page
    .locator('#demo')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await expect(root).toHaveAttribute('data-reveal-state', 'revealing');
  await page.waitForTimeout(250);
  assert.ok(
    (await root.locator('.closing-nature-first').boundingBox()).width < 1,
    'Heading starts revealing before the first capsule expands',
  );
  await expect
    .poll(async () => (await root.locator('.closing-nature-first').boundingBox()).width, {
      timeout: 1400,
      intervals: [40],
    })
    .toBeGreaterThan(20);
  const firstWidth = (await root.locator('.closing-nature-first').boundingBox()).width;
  const secondWidth = (await root.locator('.closing-nature-second').boundingBox()).width;
  assert.ok(firstWidth > secondWidth + 5, 'Nature capsules expand in sequence');
  await page.screenshot({ path: '/tmp/firstpass-closing-reveal.png' });
  await expect(root).toHaveAttribute('data-reveal-state', 'ready');
  await expect(root.getByRole('heading', { name: closing.title, exact: true })).toBeVisible();
  await expect(root.locator('.closing-reference-description')).toHaveText(buyerJourney.demo);
  await expect(root.locator('.closing-reference-ending')).toHaveText(buyerJourney.review);
  await expect(page.locator('.future-section')).toHaveCount(0);
  await expect(root.getByRole('link', { name: 'Request a demo' })).toHaveAttribute(
    'href',
    '/demo',
  );
  await expect(root.getByRole('link', { name: 'Explore the platform' })).toHaveAttribute(
    'href',
    '/platform',
  );
  assert.deepEqual(
    await root.locator('.closing-reference-feed article h3').allTextContents(),
    dashboard.feed.slice(0, 4).map((row) => row[0]),
  );
  assert.deepEqual(
    await root.locator('.closing-reference-feed article p').allTextContents(),
    dashboard.feed.slice(0, 4).map((row) => row[1]),
  );
  await page.screenshot({ path: '/tmp/firstpass-closing-desktop.png' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(root).toHaveAttribute('data-reveal-state', 'waiting');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page
    .locator('#demo')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await page.waitForTimeout(400);
  assert.ok(
    (await root.locator('.closing-nature-first').boundingBox()).width > 140,
    'Reduced motion shows full capsules immediately',
  );
  assert.equal(
    await root
      .locator('.closing-word')
      .first()
      .evaluate((el) => getComputedStyle(el).filter),
    'none',
  );
  for (const width of [390, 320]) {
    const mobile = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: 'reduce',
    });
    mobile.on('pageerror', (e) => errors.push(e.message));
    await mobile.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
      waitUntil: 'networkidle',
    });
    await mobile
      .locator('#demo')
      .evaluate((el) =>
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
      );
    await mobile.waitForTimeout(400);
    assert.ok(
      await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `No overflow at ${width}px`,
    );
    await expect(
      mobile
        .locator('#contact .contact-reference-column')
        .getByRole('link', { name: 'Request a demo' }),
    ).toBeVisible();
    if (width === 390)
      await mobile.locator('#demo').screenshot({ path: '/tmp/firstpass-closing-mobile.png' });
    await mobile.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: timed word reveal, sequential image expansion, full source message and activity, source CTA links, replay, reduced motion, mobile wrapping, and clean rendering.',
  );
} finally {
  await browser.close();
}
