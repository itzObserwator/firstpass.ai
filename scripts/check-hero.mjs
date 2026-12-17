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
  await expect(page.locator('.hospital-activity')).toHaveCount(0);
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
  const mobileHero = mobile.locator('.hospital-hero');
  const mobileModel = mobile.locator('.hospital-model');
  await expect(mobileModel).toHaveAttribute('data-model-mode', 'model', { timeout: 60000 });
  await expect(mobileModel).toHaveAttribute('data-asset-source', 'blender-glb');
  assert.ok(
    mobileModels.some((url) => url.endsWith('firstpass-hospital-v4.glb')),
    'Phones load the real model',
  );
  await expect(mobileHero.locator('canvas')).toHaveCount(1);
  const mobileTravel = await mobileHero.evaluate(
    (el) => el.offsetHeight - el.querySelector('.hospital-stage').offsetHeight,
  );
  assert.ok(mobileTravel >= 1200, 'Touch hero has a continuous scroll runway');
  assert.equal(
    await mobile.locator('.hospital-stage').evaluate((el) => getComputedStyle(el).position),
    'sticky',
  );
  const mobileSeek = async (progress) => {
    await mobile.evaluate(
      (y) => scrollTo({ top: y, behavior: 'instant' }),
      mobileTravel * progress,
    );
    await expect
      .poll(
        async () =>
          Math.abs(Number(await mobileModel.getAttribute('data-progress')) - progress),
        { timeout: 15000 },
      )
      .toBeLessThan(0.006);
  };
  const tabs = mobile.getByRole('tablist', { name: 'Explore the patient journey' });
  await tabs.getByRole('tab', { name: /Consultation/ }).click();
  await expect(mobileHero).toHaveAttribute('data-stop', 'opd');
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeLessThan(-7.5);
  await mobile.getByRole('tab', { name: /Consultation/ }).press('ArrowRight');
  await expect(mobile.getByRole('tab', { name: /Diagnostics/ })).toBeFocused();
  await expect(mobileHero).toHaveAttribute('data-stop', 'diagnostics');
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeLessThan(-18);
  await expect(mobile.locator('.hospital-opening')).toHaveCSS('opacity', '0');
  await expect(mobile.locator('.hospital-caption')).toHaveCSS('visibility', 'visible');
  const clearance = await mobile.evaluate(
    () =>
      document.querySelector('.hospital-caption').getBoundingClientRect().bottom <
      document.querySelector('.hospital-stops').getBoundingClientRect().top,
  );
  assert.ok(clearance, 'Mobile caption stays clear of touch controls');
  await mobile.screenshot({ path: '/tmp/firstpass-patient-mobile.png' });
  await mobileSeek(0);
  const client = await touch.newCDPSession(mobile);
  await client.send('Input.synthesizeScrollGesture', {
    x: 195,
    y: 420,
    yDistance: -600,
    speed: 650,
    gestureSourceType: 'touch',
  });
  await expect
    .poll(async () => Number(await mobileHero.getAttribute('data-walk-progress')), {
      timeout: 15000,
    })
    .toBeGreaterThan(0.25);
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeLessThan(0);
  await client.send('Input.synthesizeScrollGesture', {
    x: 195,
    y: 420,
    yDistance: 600,
    speed: 650,
    gestureSourceType: 'touch',
  });
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeGreaterThan(5.8);
  for (const viewport of [
    { width: 320, height: 740 },
    { width: 768, height: 1024 },
    { width: 844, height: 390 },
  ]) {
    await mobile.setViewportSize(viewport);
    await mobile.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(mobileModel).toHaveAttribute('data-model-mode', 'model');
    assert.ok(
      await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Phone/tablet/orientation fits',
    );
    const distance = await mobileHero.evaluate(
      (el) => el.offsetHeight - el.querySelector('.hospital-stage').offsetHeight,
    );
    await mobile.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), distance * 0.94);
    await expect
      .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
        timeout: 15000,
      })
      .toBeLessThan(-18);
  }
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [360, 800],
    [375, 667],
    [375, 812],
    [390, 844],
    [393, 852],
    [412, 915],
    [414, 896],
    [430, 932],
    [390, 800],
    [390, 801],
  ]) {
    await mobile.setViewportSize({ width, height });
    await mobile.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(mobileHero).toHaveAttribute('data-stop', 'reception');
    for (const tab of await tabs.getByRole('tab').all())
      await expect(tab).toBeInViewport({ ratio: 1 });
    await tabs.getByRole('tab', { name: /Consultation/ }).click();
    await expect
      .poll(async () =>
        Math.abs(Number(await mobileHero.getAttribute('data-walk-progress')) - 0.51),
      )
      .toBeLessThan(0.01);
    await mobile.setViewportSize({ width: height, height: width });
    await expect
      .poll(() =>
        mobileHero.evaluate((el) => el.querySelector('.hospital-stage').offsetHeight),
      )
      .toBe(width);
    for (const tab of await tabs.getByRole('tab').all())
      await expect(tab).toBeInViewport({ ratio: 1 });
    await expect(tabs.getByRole('tab', { name: /Consultation/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  }
  await touch.close();
  const reducedTouch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const reducedMobile = await reducedTouch.newPage();
  const reducedRequests = [];
  reducedMobile.on('request', (request) => {
    if (request.url().includes('/models/')) reducedRequests.push(request.url());
  });
  await reducedMobile.goto(origin, { waitUntil: 'networkidle' });
  await expect(reducedMobile.locator('.hospital-hero canvas')).toHaveCount(0);
  await expect(reducedMobile.locator('.hospital-hero')).toHaveAttribute(
    'data-hero-state',
    'static',
  );
  assert.deepEqual(reducedRequests, [], 'Reduced-motion touch does not download models');
  await reducedMobile.getByRole('tab', { name: /Consultation/ }).click();
  await expect(reducedMobile.locator('.hospital-fallback')).toHaveAttribute(
    'src',
    '/images/patient-opd.webp',
  );
  await reducedTouch.close();
  const saver = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const downloads = [];
  saver.on('request', (request) => {
    if (request.url().includes('/models/')) downloads.push(request.url());
  });
  await saver.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } }),
  );
  await saver.goto(origin, { waitUntil: 'networkidle' });
  await saver.getByRole('tab', { name: 'Diagnostics' }).click();
  await expect(saver.locator('.hospital-fallback')).toHaveAttribute(
    'src',
    '/images/patient-diagnostics.webp',
  );
  await expect(saver.locator('.hospital-hero canvas')).toHaveCount(0);
  assert.deepEqual(
    downloads,
    [],
    'An explicit data-saver preference skips hospital model downloads',
  );
  await saver.close();
  const noWebgl = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await noWebgl.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' || type === 'webgl' ? null : original.call(this, type, ...args);
    };
  });
  const fallback = await noWebgl.newPage();
  await fallback.goto(origin, { waitUntil: 'networkidle' });
  await expect(fallback.locator('.hospital-hero canvas')).toHaveCount(0);
  await fallback.getByRole('tab', { name: /Diagnostics/ }).click();
  await expect(fallback.locator('.hospital-fallback')).toHaveAttribute(
    'src',
    '/images/patient-diagnostics.webp',
  );
  await noWebgl.close();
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
    'Passed: detailed hospital model, reception → consultation → diagnostics camera travel, direct journey-card handoff, no extra hero stages, reverse scrolling, five widths, actual forward/reverse touch gestures, responsive mobile 3D and orientation changes, room/keyboard controls, reduced-motion/no-WebGL/no-JavaScript fallbacks.',
  );
} finally {
  await browser.close();
}
