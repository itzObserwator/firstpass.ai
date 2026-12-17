import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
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
  const toggle = mobile.locator('.mobile-menu');
  const panel = mobile.getByRole('navigation', { name: 'Main navigation' });
  const links = panel.getByRole('link');
  const name = mobile.getByLabel('Full name');
  const bounds = await toggle.boundingBox();
  assert.ok(bounds.width >= 44 && bounds.height >= 44, 'Menu is a 44px touch target');
  await mobile.getByRole('button', { name: 'Open navigation' }).tap();
  await expect(panel).toBeVisible();
  await mobile.getByRole('button', { name: 'Close navigation' }).tap();
  await expect(panel).toBeHidden();
  await mobile.evaluate(() => window.scrollTo({ top: 311, behavior: 'instant' }));
  await toggle.press('Enter');
  await expect(links.first()).toBeFocused();
  await mobile.keyboard.press('Tab');
  await expect(links.nth(1)).toBeFocused();
  await expect(panel).toHaveCSS('opacity', '1');
  await mobile.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await expect(links.first()).toBeFocused();
  await mobile.keyboard.press('Shift+Tab');
  await expect(toggle).toBeFocused();
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    await mobile.keyboard.press('Tab');
    await expect(links.nth(i)).toBeFocused();
  }
  await mobile.keyboard.press('Tab');
  await expect(panel).toBeHidden();
  await expect(name).toBeFocused();
  await expect(name).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => (await name.boundingBox()).y)
    .toBeGreaterThanOrEqual((await mobile.locator('.site-header').boundingBox()).height);
  await toggle.tap();
  await expect(panel).toBeVisible();
  await mobile.touchscreen.tap(12, 560);
  await expect(panel).toBeHidden();
  await name.tap();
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
  await mobile.getByRole('button', { name: 'Request a demo', exact: true }).tap();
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
