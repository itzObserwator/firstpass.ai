import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const pages = JSON.parse(fs.readFileSync('content/essential-pages.json', 'utf8'));
const original = JSON.parse(fs.readFileSync('content/live/routes.json', 'utf8'));
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [],
  models = [];
const known = new Set(['/', ...pages.map((p) => p.path)]);
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (/\.(glb|gltf)(\?|$)|\/models\//.test(r.url())) models.push(r.url());
  });
  assert.deepEqual(pages.map((p) => p.path).sort(), [
    '/client-stories',
    '/demo',
    '/platform',
    '/security',
  ]);
  for (const definition of pages) {
    const response = await page.goto(origin + definition.path, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, definition.path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveAccessibleName(
      definition.kind === 'demo' ? 'Request a personalized demo' : definition.title,
    );
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    assert.equal(await page.locator('canvas').count(), 0, definition.path + ': no 3D canvas');
    const mainNav = page.getByRole('navigation', { name: 'Main navigation' });
    assert.deepEqual(await mainNav.locator('a').allTextContents(), [
      'Platform',
      'Client Stories',
    ]);
    assert.equal(
      await page.locator('.nav-secondary').count(),
      0,
      'No duplicated platform link',
    );
    const footer = page.getByRole('navigation', { name: 'Footer' });
    await expect(footer.getByRole('link', { name: 'Resources', exact: true })).toHaveAttribute(
      'href',
      'https://firstpass.ai/#/resources',
    );
    await expect(footer.getByRole('link', { name: 'Security', exact: true })).toHaveAttribute(
      'href',
      '/security',
    );

    for (const href of await page
      .locator('a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
      if (href.startsWith('/'))
        assert.ok(known.has(href.split(/[?#]/)[0]), definition.path + ': ' + href);
      if (href.startsWith('#'))
        assert.equal(await page.locator(`[id="${href.slice(1)}"]`).count(), 1, href);
    }
    const images = await page
      .locator('img')
      .evaluateAll((els) => els.map((el) => el.getAttribute('src')));
    assert.ok(
      images.every((src) => /logo|mark|abstract-waves/.test(src)),
      definition.path + ': abstract framing only',
    );
  }
  const retired = new Set(
    [
      '/ai-agents',
      '/integrations',
      '/resources',
      '/testimonials',
      '/privacy-policy',
      '/terms-of-service',
      '/hipaa-compliance',
      '/solutions',
      '/about',
      '/pricing',
      '/contact',
      '/security',
      '/why-firstpass',
      ...[
        'patient-access',
        'engagement',
        'financial-experience',
        'experience-management',
        'growth',
      ].map((s) => '/platform/' + s),
      ...[
        'patient-access',
        'insurance-eligibility',
        'digital-intake',
        'patient-communication',
        'revenue',
        'experience',
        'reputation',
        'growth',
      ].map((s) => '/ai-agents/' + s),
      ...[
        'hospitals-health-systems',
        'multi-specialty-groups',
        'urgent-care',
        'primary-care',
        'specialty-practices',
        'dental-networks',
      ].map((s) => '/solutions/' + s),
      ...original.map((p) => p.path),
    ].filter((path) => !known.has(path)),
  );
  for (const path of retired)
    assert.equal((await page.request.get(origin + path)).status(), 404, path + ' retired');
  await page.goto(origin + '/platform');
  const detail = page.locator('.essential-details').first();
  await detail.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(detail).toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  await expect(detail).not.toHaveAttribute('open', '');
  await expect(page.locator('#agents .essential-card')).toHaveCount(8);
  await expect(page.locator('#integrations .essential-card')).toHaveCount(3);
  await page.locator('#comparison summary').click();
  await expect(page.locator('#comparison table tbody tr')).toHaveCount(6);
  await page.goto(origin + '/demo');
  await expect(page.getByRole('form', { name: 'Request a personalized demo' })).toBeVisible();
  await expect(page.getByLabel('Full Name')).toBeVisible();
  await expect(page.locator('.nav-actions a')).toHaveAttribute('href', '/demo');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Client Stories', exact: true }),
  ).toHaveAttribute('href', '/client-stories');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(models, []);
  console.log(
    `Passed: ${pages.length} retained pages, ${retired.size} retired routes, valid navigation, native keyboard disclosures, direct local demo form, no 3D canvas/model requests or runtime errors.`,
  );
} finally {
  await browser.close();
}
