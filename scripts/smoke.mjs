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
    2,
    'Desktop scroll scenes initialized',
  );

  // Verify the branch reel follows scroll, then capture a mid-transition view.
  const reelStart = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.offsetTop);
  await page.evaluate((top) => window.scrollTo(0, top + 1800), reelStart);
  await page.waitForTimeout(1400);
  assert.ok(await page.locator('.pillar-index button[aria-current=step]').count());
  await page.screenshot({ path: '/tmp/firstpass-redesign-branch.png' });

  const agentTabs = page.getByRole('tablist', { name: 'AI agents' });
  await agentTabs.scrollIntoViewIfNeeded();
  for (const name of [
    'Patient Access Agent',
    'Insurance & Eligibility Agent',
    'Digital Intake Agent',
    'Patient Communication Agent',
    'Revenue Agent',
    'Experience Agent',
    'Reputation Agent',
    'Growth Agent',
  ]) {
    const tab = page.getByRole('tab', { name: new RegExp(name.replace('&', '\\&')) });
    await tab.click();
    await page.getByRole('tabpanel').getByRole('heading', { name, exact: true }).waitFor();
  }
  await page.getByRole('tab', { name: /Growth Agent/ }).press('ArrowUp');
  await expect(page.getByRole('tab', { name: /Reputation Agent/ })).toHaveAttribute(
    'data-state',
    'active',
  );
  await page
    .getByRole('tabpanel')
    .getByRole('heading', { name: 'Reputation Agent', exact: true })
    .waitFor();
  await page.waitForTimeout(500);
  await page.locator('#agents').screenshot({ path: '/tmp/firstpass-redesign-agents.png' });
  await page.locator('#trust').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/firstpass-redesign-network.png' });

  const solution = page.getByRole('button', { name: /Dental & oral health networks/ });
  await solution.click();
  assert.equal(await solution.getAttribute('aria-expanded'), 'true');
  await page
    .getByText(
      'Manage scheduling, communication, payments, and reputation from a single platform.',
      { exact: true },
    )
    .waitFor();

  await page.locator('#why').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  assert.equal(await page.locator('.comparison-table tbody tr').count(), 6);
  await page.screenshot({ path: '/tmp/firstpass-redesign-comparison.png' });
  assert.equal(
    await page
      .getByRole('link', { name: /Schedule a personalized demo/ })
      .getAttribute('href'),
    'https://firstpass.ai/beta/#demo',
  );
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(250);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      true,
      `No horizontal overflow at ${width}px`,
    );
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Solutions', exact: true })
    .click();
  assert.equal(
    await page.getByRole('button', { name: 'Open navigation' }).getAttribute('aria-expanded'),
    'false',
  );
  await page.setViewportSize({ width: 390, height: 844 });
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
  assert.equal(await fallback.locator('.network-fallback').isVisible(), true);
  assert.equal(await fallback.locator('.intelligence-network canvas').count(), 0);
  assert.deepEqual(errors, [], 'No browser runtime errors');
  console.log(
    'Passed: production rendering, scroll pinning, all 8 agent panels, keyboard navigation, care-model accordion, comparison, source CTA links, 5 responsive widths, mobile navigation, reduced motion, and WebGL fallback.',
  );
} finally {
  await browser.close();
}
