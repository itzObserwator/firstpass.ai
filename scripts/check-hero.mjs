import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const errors = [];
  const modelRequests = [];
  const decoderRequests = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (response) => {
    if (response.url().includes('/models/firstpass-hospital-v4.glb'))
      modelRequests.push(response.status());
    if (response.url().includes('/models/draco/'))
      decoderRequests.push({ url: response.url(), status: response.status() });
  });
  await page.goto(origin, { waitUntil: 'networkidle' });
  const hero = page.locator('.hospital-hero'),
    model = page.locator('.hospital-model');
  await expect(model).toHaveAttribute('data-model-mode', 'model', { timeout: 60000 });
  await expect(model).toHaveAttribute('data-asset-source', 'blender-glb');
  assert.ok(
    modelRequests.some((status) => status === 200),
    'Actual Blender GLB loads',
  );
  assert.ok(
    decoderRequests.some(({ url, status }) => url.endsWith('.wasm') && status === 200),
    'Compressed geometry decodes using the self-hosted WASM decoder',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
    'The Patient Experience Operating System™',
  );
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-z')))
    .toBeGreaterThan(5.9);
  const travel = await hero.evaluate((el) => el.offsetHeight - innerHeight);
  assert.ok(travel > 1400, 'Desktop has a scrollable continuous journey');
  const seek = async (p) => {
    await page.evaluate((top) => scrollTo(0, top), travel * p);
    await expect
      .poll(async () => Math.abs(Number(await model.getAttribute('data-progress')) - p), {
        timeout: 15000,
      })
      .toBeLessThan(0.004);
  };
  await seek(0.51);
  await expect(hero).toHaveAttribute('data-stop', 'opd');
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-x')))
    .toBeGreaterThan(1.8);
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-z')))
    .toBeLessThan(-7.5);
  await expect(page.locator('.hospital-activity')).toContainText('Patient journey connected');
  await seek(0.94);
  await expect(hero).toHaveAttribute('data-stop', 'diagnostics');
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-x')))
    .toBeLessThan(-3);
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-z')))
    .toBeLessThan(-18);
  await page.screenshot({ path: '/tmp/firstpass-patient-diagnostics.png' });
  await expect(hero.locator('.hospital-product-reveal')).toHaveCount(0);
  assert.equal(await hero.getByRole('tab').count(), 3, 'No extra overview or product stop');
  await page.evaluate((top) => scrollTo(0, top), travel + 650);
  await expect(page.locator('#journey')).toBeInViewport();
  await expect(
    page.getByRole('heading', {
      name: 'Before, during and after care. Every step connected.',
    }),
  ).toBeVisible();
  const following = await hero.evaluate(
    (el) => el.nextElementSibling?.querySelector('section')?.id,
  );
  assert.equal(
    following,
    'journey',
    'Diagnostics leads directly to complete journey orchestration',
  );
  await page.screenshot({ path: '/tmp/firstpass-hospital-journey-handoff.png' });

  await seek(0);
  await expect(hero).toHaveAttribute('data-stop', 'reception');
  await expect
    .poll(async () => Number(await model.getAttribute('data-camera-z')))
    .toBeGreaterThan(5.9);
  await page.screenshot({ path: '/tmp/firstpass-patient-reception.png' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero.locator('canvas')).toHaveCount(0);
  await expect(hero).toHaveAttribute('data-hero-state', 'static');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      .toBe(true);
  }
  await page.close();
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mobile = await touch.newPage();
  const mobileModels = [];
  mobile.on('request', (request) => {
    if (request.url().includes('/models/')) mobileModels.push(request.url());
  });
  mobile.on('pageerror', (e) => errors.push(e.message));
  await mobile.goto(origin, { waitUntil: 'networkidle' });
  await expect(mobile.locator('.hospital-hero canvas')).toHaveCount(0);
  const tabs = mobile.getByRole('tablist', { name: 'Explore the patient journey' });
  await tabs.getByRole('tab', { name: /OPD/ }).click();
  await expect(mobile.locator('.hospital-hero')).toHaveAttribute('data-stop', 'opd');
  await expect(mobile.locator('.hospital-fallback')).toHaveAttribute(
    'src',
    '/images/patient-opd.webp',
  );
  await mobile.getByRole('tab', { name: /OPD/ }).press('ArrowRight');
  await expect(mobile.getByRole('tab', { name: /Diagnostics/ })).toBeFocused();
  await expect(mobile.locator('.hospital-hero')).toHaveAttribute('data-stop', 'diagnostics');
  await expect
    .poll(() =>
      mobile
        .locator('.hospital-fallback')
        .evaluate((img) => img.complete && img.naturalWidth === 1440),
    )
    .toBe(true);
  const mobileText = await mobile.evaluate(() => {
    const opening = document.querySelector('.hospital-opening').getBoundingClientRect();
    const chapter = document.querySelector('.hospital-caption').getBoundingClientRect();
    const controls = document.querySelector('.hospital-stops').getBoundingClientRect();
    return {
      openingBottom: opening.bottom,
      chapterTop: chapter.top,
      chapterBottom: chapter.bottom,
      controlsTop: controls.top,
    };
  });
  assert.ok(
    mobileText.openingBottom < mobileText.chapterTop,
    'Mobile introduction and chapter never overlap',
  );
  assert.ok(
    mobileText.chapterBottom < mobileText.controlsTop,
    'Chapter remains clear of journey controls',
  );
  await mobile.screenshot({ path: '/tmp/firstpass-patient-mobile.png' });
  assert.deepEqual(mobileModels, [], 'Compact mobile views do not download the 3D asset');
  await touch.close();
  const nojs = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const staticPage = await nojs.newPage();
  await staticPage.goto(origin, { waitUntil: 'load' });
  await expect(staticPage.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(staticPage.locator('.hospital-fallback')).toBeVisible();
  await expect(staticPage.locator('.hospital-stops')).toBeHidden();
  assert.ok(
    await staticPage.locator('.hospital-hero').evaluate((el) => el.offsetHeight < 1000),
  );
  await nojs.close();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: detailed hospital model, reception → OPD → diagnostics camera travel, direct journey-card handoff, no extra hero stages, reverse scrolling, five widths, touch/keyboard controls, reduced motion and no-JavaScript fallback.',
  );
} finally {
  await browser.close();
}
