import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(process.env.PREVIEW_URL || 'http://localhost:3000', { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  await page.getByRole('heading', { name: 'Care connected. People first.' }).waitFor();
  await page.getByRole('tab', { name: 'During the visit' }).click();
  await page.getByRole('heading', { name: 'Less friction. More care.' }).waitFor();
  await page.getByRole('button', { name: 'View visit details' }).click();
  assert.match(await page.getByRole('status').textContent(), /Reception check-in complete/);
  await page.getByRole('tab', { name: 'During the visit' }).press('ArrowRight');
  assert.equal(await page.getByRole('tab', { name: 'After the visit' }).getAttribute('aria-selected'), 'true');
  await page.getByText('Can it connect to our existing systems?', { exact: true }).click();
  assert.equal(await page.locator('details[open]').count(), 1);
  assert.match(await page.getByRole('link', { name: 'Request a demo' }).getAttribute('href'), /^mailto:sales@vectramind.com/);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Horizontal overflow at ${width}px`);
  }
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Patient journey' }).click();
  assert.equal(await page.getByRole('button', { name: 'Open navigation' }).getAttribute('aria-expanded'), 'false');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(process.env.PREVIEW_URL || 'http://localhost:3000', { waitUntil: 'networkidle' });
  await page.screenshot({ path: '/tmp/firstpass-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/tmp/firstpass-mobile.png', fullPage: true });
  const fallback = await browser.newPage({ reducedMotion: 'reduce' });
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' || kind === 'webgl' ? null : original.call(this, kind, ...args);
    };
  });
  await fallback.goto(process.env.PREVIEW_URL || 'http://localhost:3000', { waitUntil: 'networkidle' });
  assert.equal(await fallback.locator('.network-fallback').isVisible(), true);
  assert.equal(await fallback.locator('.network canvas').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Passed: rendering, journey tabs and keyboard navigation, preview interaction, FAQ, demo link, mobile navigation, responsive overflow, and reduced-motion/WebGL fallback.');
} finally {
  await browser.close();
}
