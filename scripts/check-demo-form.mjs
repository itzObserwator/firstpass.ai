import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { demoForm } from '../content/demo-form.ts';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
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
  const optional = page.locator('.demo-optional-fields summary');
  const submit = page.getByRole('button', { name: 'Request a demo', exact: true });
  const size = page.getByLabel('Organization size');
  const topic = page.getByLabel('Demo topic');
  const name = page.getByLabel('Full name');
  const email = page.getByLabel('Work email');
  await expect(page.getByRole('form').getByRole('textbox')).toHaveCount(2);
  await expect(page.getByLabel('Company name')).toBeHidden();
  await optional.press('Enter');
  await expect(page.getByLabel('Company name')).toBeVisible();
  await expect(page.getByLabel('Additional context')).toHaveAccessibleDescription(
    'Please leave out patient information.',
  );
  await expect(size.locator('option')).toHaveText([
    'Select size',
    'Under 500',
    '500–1,999',
    '2,000–9,999',
    '10,000–49,999',
    '50,000+',
  ]);
  await expect(topic.locator('option')).toHaveText([
    'Select a topic',
    ...demoForm.interests.map((interest) =>
      interest === 'Analytics & Dashboards' ? 'Analytics & Visibility' : interest,
    ),
  ]);
  assert.deepEqual(
    await size.evaluate((el) => Array.from(el.options, (option) => option.value)),
    ['', ...demoForm.sizes],
  );
  assert.deepEqual(
    await topic.evaluate((el) => Array.from(el.options, (option) => option.value)),
    ['', ...demoForm.interests],
  );
  let requests = 0;
  let mode = 'pending';
  let pending;
  await page.route('**/api/request-demo', async (route) => {
    requests++;
    assert.equal(route.request().method(), 'POST');
    assert.deepEqual(route.request().postDataJSON(), {
      firstName: 'Test User',
      email: 'test@example.com',
      organization: 'Test Organization',
      role: '',
      orgSize: '2,000 – 10,000',
      interest: 'Analytics & Dashboards',
      message: 'Keep details on failure',
    });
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
  await page.setViewportSize({ width: 1280, height: 720 });
  const checkInvalid = async (input, message) => {
    await submit.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await submit.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(message);
    const label = page.locator('label[for="' + (await input.getAttribute('id')) + '"]');
    const header = await page.locator('.site-header').boundingBox();
    await expect
      .poll(async () => (await label.boundingBox()).y)
      .toBeGreaterThanOrEqual(header.y + header.height);
    await expect(input).toBeInViewport({ ratio: 1 });
  };
  await checkInvalid(name, 'Enter your full name.');
  assert.equal(requests, 0, 'Native validation prevents empty submissions');
  await name.fill('   ');
  await checkInvalid(name, 'Enter your full name.');
  await name.fill('Test User');
  await email.fill('test@example');
  await checkInvalid(email, 'Enter a work email like name@example.com.');
  assert.equal(requests, 0, 'Invalid details never reach the API');
  await email.fill('test@example.com');
  await expect(page.getByRole('form').getByRole('alert')).toHaveCount(0);
  await page.getByLabel('Company Name').fill('Test Organization');
  await size.selectOption({ label: '2,000–9,999' });
  await topic.selectOption({ label: 'Analytics & Visibility' });
  await page.getByLabel('Additional Context').fill('Keep details on failure');
  await optional.click();
  await expect(page.getByLabel('Additional context')).toBeHidden();
  await submit.click();
  await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled();
  await expect.poll(() => typeof pending).toBe('function');
  assert.equal(requests, 1);
  mode = 'failure';
  pending();
  await expect(page.getByRole('form').getByRole('alert')).toContainText('could not be sent');
  await expect(page.getByRole('form').getByRole('alert')).toBeFocused();
  await expect(page.getByLabel('Full Name')).toHaveValue('Test User');
  await optional.click();
  await expect(size).toHaveValue('2,000 – 10,000');
  await expect(topic).toHaveValue('Analytics & Dashboards');
  await expect(page.getByLabel('Additional Context')).toHaveValue('Keep details on failure');
  mode = 'success';
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Request received.');
  await expect(page.getByRole('status')).toBeFocused();
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + '/demo', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (width === 390) await expect(submit).toBeInViewport({ ratio: 1 });
    if (width <= 800) {
      const menu = await page.locator('.mobile-menu').boundingBox();
      assert.ok(menu.height >= 44 && menu.width >= 44 && menu.x + menu.width <= width);
    }
    assert.ok((await optional.boundingBox()).height >= 44);
    await optional.click();
    await expect(page.getByLabel('Company name')).toBeVisible();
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
    'Passed: light pages under dark OS preference, direct CTA-to-form navigation, exact option mappings, visible validation, pending/error/retry/success states, optional details retention, and eight layouts. Browser submissions mocked; no external lead sent.',
  );
} finally {
  await browser.close();
}
