import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const origin = process.env.PREVIEW_URL || 'http://localhost:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto(origin, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: '/tmp/firstpass-redesign-hero.png' });
  assert.equal(
    await page.locator('.pin-spacer').count(),
    1,
    'Only the reference branch scene pins',
  );

  // The remaining sequence matches the uploaded video. Removed sections must
  // not mount hidden animation triggers or leave navigation pointing nowhere.
  await expect(
    page.locator('.fragment-section, .patient-story, #agents, #solutions, .impact-section'),
  ).toHaveCount(0);
  const sequence = await page
    .locator('main section')
    .evaluateAll((nodes) =>
      nodes.map(
        (el) =>
          el.id || (el.classList.contains('hero-section') ? 'hero-section' : el.className),
      ),
    );
  assert.deepEqual(sequence, [
    'hero-section',
    'journey',
    'capabilities',
    'trust',
    'integrations',
    'why',
    'demo',
    'contact',
  ]);
  const brokenLinks = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute('href'))
        .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
    );
  assert.deepEqual(brokenLinks, [], 'Every remaining local navigation link has a destination');

  // Verify the branch reel follows scroll, then capture a mid-transition view.
  const reelStart = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + window.scrollY);
  await page.evaluate((top) => window.scrollTo(0, top + 1800), reelStart);
  await page.waitForTimeout(1400);
  await expect(page.locator('.pillar-index, .reel-heading')).toHaveCount(0);
  await expect
    .poll(async () =>
      page
        .locator('.pillar-slide')
        .evaluateAll(
          (panels) =>
            panels.filter((panel) => Number(getComputedStyle(panel).opacity) > 0.9).length,
        ),
    )
    .toBe(1);
  await page.screenshot({ path: '/tmp/firstpass-redesign-branch.png' });

  await page.locator('#trust').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/firstpass-redesign-network.png' });

  await page.locator('#why').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  assert.equal(await page.locator('.comparison-table tbody tr').count(), 6);
  await page.screenshot({ path: '/tmp/firstpass-redesign-comparison.png' });
  assert.equal(
    await page
      .locator('.closing-reference-actions')
      .getByRole('link', { name: 'Request a demo', exact: true })
      .getAttribute('href'),
    '/demo',
  );
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    // ScrollTrigger refreshes pinned widths after a debounced resize. Wait for
    // that layout pass rather than sampling the previous viewport's pin spacer.
    await expect
      .poll(
        async () =>
          page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        { message: `No horizontal overflow at ${width}px` },
      )
      .toBe(true);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Platform', exact: true })
    .click();
  await expect(page).toHaveURL(origin + '/platform');
  await expect(page.getByRole('tablist', { name: 'AI agent library' })).toBeVisible();
  assert.equal(
    await page.getByRole('button', { name: 'Open navigation' }).getAttribute('aria-expanded'),
    'false',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + '/#why', { waitUntil: 'networkidle' });
  await expect(page.locator('#comparison-title')).toBeInViewport({ ratio: 1 });
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1300);
  await page.screenshot({ path: '/tmp/firstpass-redesign-mobile.png' });

  const fallback = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 1000 },
  });
  fallback.on('pageerror', (error) => errors.push(error.message));
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' || kind === 'webgl' ? null : original.call(this, kind, ...args);
    };
  });
  await fallback.goto(origin, { waitUntil: 'networkidle' });
  assert.equal(
    await fallback.locator('.pin-spacer').count(),
    0,
    'Reduced motion disables pinning',
  );
  await fallback.locator('#trust').scrollIntoViewIfNeeded();
  await expect(fallback.locator('.intelligence-connections')).toBeVisible();
  assert.equal(await fallback.locator('.intelligence-network canvas').count(), 0);
  assert.deepEqual(errors, [], 'No browser runtime errors');
  console.log(
    'Passed: reference section order, no extra sections or broken anchor links, branch pinning, comparison, source CTA links, 5 responsive widths, mobile navigation, reduced motion, and WebGL fallback.',
  );
} finally {
  await browser.close();
}
