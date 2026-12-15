import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base + '/security', { waitUntil: 'networkidle' });
  const cta = page.locator('.nav-actions .button');
  await cta.hover();
  await expect
    .poll(() => cta.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBe(-2);
  await cta.focus();
  assert.notEqual(await cta.evaluate((el) => getComputedStyle(el).outlineStyle), 'none');
  await page.goto(base, { waitUntil: 'networkidle' });
  const disclosure = page.locator('.readiness-details').first();
  const summary = disclosure.locator(':scope > summary');
  await summary.focus();
  await summary.press('Enter');
  await expect(disclosure).toHaveAttribute('open', '');
  await expect(disclosure.locator('ul')).toBeVisible();
  // Keyboard focus must cancel an entrance rather than leave focused content transparent.
  const reveal = summary.locator('xpath=ancestor::*[@data-reveal][1]');
  await expect(reveal).toHaveCSS('opacity', '1');
  await expect.poll(() => reveal.evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await cta.hover();
  await expect(cta).toHaveCSS('transform', 'none');
  await expect
    .poll(() =>
      page
        .locator('[data-reveal]')
        .evaluateAll((els) => els.every((el) => el.getAnimations().length === 0)),
    )
    .toBe(true);

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(base + '/demo', { waitUntil: 'networkidle' });
  await mobile.getByRole('button', { name: 'Open navigation' }).tap();
  await expect(mobile.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await mobile.getByRole('button', { name: 'Close navigation' }).tap();
  await mobile.getByLabel('Full Name').tap();
  await expect(mobile.locator('.demo-field').first().locator('label')).toHaveCSS(
    'color',
    'rgb(81, 69, 237)',
  );
  await mobile.getByLabel('Full Name').fill('Animation Test');
  await mobile.getByLabel('Work Email').fill('test@example.com');
  let finish;
  await mobile.route('**/api/request-demo', async (route) => {
    await new Promise((resolve) => {
      finish = resolve;
    });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '{"success":true}',
    });
  });
  await mobile.getByRole('button', { name: 'Request Demo', exact: true }).tap();
  await expect(mobile.getByRole('button', { name: 'Sending' })).toBeDisabled();
  await expect(mobile.locator('.demo-submit-spinner')).toHaveCSS(
    'animation-name',
    'submit-turn',
  );
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  await expect(mobile.locator('.demo-submit-spinner')).toHaveCSS('animation-name', 'none');
  await expect.poll(() => typeof finish).toBe('function');
  finish();
  await expect(mobile.getByRole('status')).toBeFocused();
  await expect(mobile.getByRole('status')).toContainText('Request received.');
  await mobile.screenshot({ path: '/tmp/firstpass-interactions-mobile.png' });
  const nojs = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await nojs.goto(base + '/security');
  await expect(nojs.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(nojs.locator('[data-reveal]').first()).toHaveCSS('opacity', '1');
  assert.deepEqual(errors, []);
  console.log(
    'Passed: hover/focus feedback, keyboard disclosures, focused reveal visibility, live reduced-motion cancellation, touch menu, field focus, mocked pending/success, static reduced-motion spinner and no-JavaScript content. No lead sent.',
  );
} finally {
  await browser.close();
}
