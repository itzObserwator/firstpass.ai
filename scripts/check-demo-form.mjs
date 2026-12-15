import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { demoForm } from '../content/demo-form.ts';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  const invalid = await page.request.post(base + '/api/request-demo', {
    data: { firstName: '', email: 'invalid' },
  });
  assert.equal(
    invalid.status(),
    400,
    'Production API rejects invalid input without forwarding a lead',
  );
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of ['/', '/platform', '/client-stories', '/security']) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      'light',
    );
    const links = await page
      .locator('a')
      .evaluateAll((els) =>
        els
          .filter((el) => /request.*demo/i.test(el.textContent))
          .map((el) => el.getAttribute('href')),
      );
    assert.ok(
      links.length && links.every((href) => href === '/demo'),
      path + ': all demo CTAs link directly to the local form',
    );
  }
  await page.locator('.nav-actions a').click();
  await expect(page).toHaveURL(base + '/demo');
  await expect(page.getByRole('form')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(demoForm.title);
  await expect(page.getByLabel('Full Name')).toBeInViewport();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByLabel('Organization Size').locator('option')).toHaveText([
    'Select size',
    ...demoForm.sizes,
  ]);
  await expect(page.getByLabel('Primary Interest').locator('option')).toHaveText([
    'Select area',
    ...demoForm.interests,
  ]);
  let requests = 0;
  let mode = 'pending';
  let pending;
  await page.route('**/api/request-demo', async (route) => {
    requests++;
    assert.equal(route.request().method(), 'POST');
    assert.equal(route.request().postDataJSON().firstName, 'Test User');
    if (mode === 'pending')
      await new Promise((resolve) => {
        pending = resolve;
      });
    await route.fulfill({
      status: mode === 'success' ? 200 : 502,
      contentType: 'application/json',
      body: JSON.stringify({ success: mode === 'success' }),
    });
  });
  await page.getByRole('button', { name: 'Request Demo', exact: true }).click();
  assert.equal(requests, 0, 'Native validation prevents empty submissions');
  await page.getByLabel('Full Name').fill('Test User');
  await page.getByLabel('Work Email').fill('test@example.com');
  await page.getByLabel('Company Name').fill('Test Organization');
  await page.getByLabel('Additional Context').fill('Keep details on failure');
  await page.getByRole('button', { name: 'Request Demo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled();
  assert.equal(requests, 1);
  mode = 'failure';
  pending();
  await expect(page.getByRole('form').getByRole('alert')).toContainText('could not be sent');
  await expect(page.getByLabel('Full Name')).toHaveValue('Test User');
  await expect(page.getByLabel('Additional Context')).toHaveValue('Keep details on failure');
  mode = 'success';
  await page.getByRole('button', { name: 'Request Demo', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Request received.');
  await expect(page.getByRole('status')).toBeFocused();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '/demo', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `${width}px fits`,
    );
    for (const control of await page
      .locator('input,select,textarea,button[type=submit]')
      .all()) {
      assert.ok((await control.boundingBox()).height >= 44);
      assert.ok(
        await control.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16),
      );
    }
    await page.screenshot({ path: `/tmp/firstpass-demo-light-${width}.png`, fullPage: true });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: light pages under dark OS preference, direct CTA-to-form navigation, sourced options, accessible validation, pending/error/retry/success states, preserved input, and 320/390/768/1440px layouts. Browser submissions mocked; no external lead sent.',
  );
} finally {
  await browser.close();
}
