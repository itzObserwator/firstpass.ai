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
  const tabs = mobile.getByRole('tablist', { name: 'Explore the patient journey' });
  const tour = mobileHero.locator('.hospital-tour');
  const still = mobileHero.locator('.hospital-fallback');
  await expect(mobileHero).toHaveAttribute('data-scroll-mode', 'manual');
  await expect(mobileHero.locator('canvas')).toHaveCount(0);
  await expect(tour).toHaveAccessibleName('View in 3D');
  await expect(still).toHaveAttribute('src', '/images/patient-reception.webp');
  await expect(mobileHero.locator('.hospital-stage')).toHaveCSS('position', 'relative');

  const checkLayout = async (width, height) => {
    await mobile.setViewportSize({ width, height });
    await mobile.waitForFunction(
      ([w, h]) => innerWidth === w && innerHeight === h,
      [width, height],
    );
    await mobile.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect
      .poll(
        () =>
          mobileHero.evaluate((el) => {
            const stage = el.querySelector('.hospital-stage');
            return (
              Math.abs(stage.offsetHeight - innerHeight) <= 1 &&
              stage.offsetHeight === el.offsetHeight
            );
          }),
        { message: `One screen at ${width} × ${height}` },
      )
      .toBe(true);
    const issues = await mobileHero.evaluate((el) => {
      const rect = (selector) => el.querySelector(selector).getBoundingClientRect();
      const issues = [];
      if (document.documentElement.scrollWidth > innerWidth + 1)
        issues.push('horizontal scroll');
      if (
        rect('h1').top <
        document.querySelector('.site-header').getBoundingClientRect().bottom - 1
      )
        issues.push('title covered by header');
      const lineHeight = parseFloat(getComputedStyle(el.querySelector('h1')).lineHeight);
      if (rect('h1').height > 2 * lineHeight + 1) issues.push('title exceeds two lines');
      if (rect('.hospital-caption').bottom >= rect('.hospital-stops').top)
        issues.push('caption overlaps room controls');
      const art = rect('.hospital-visual');
      const button = rect('.hospital-tour');
      if (
        button.bottom > art.bottom ||
        button.top < art.top ||
        button.left < art.left ||
        button.right > art.right
      )
        issues.push('3D button outside art');
      for (const control of el.querySelectorAll('button, a')) {
        const box = control.getBoundingClientRect();
        if (
          box.height < 44 ||
          box.width < 44 ||
          box.bottom > innerHeight + 1 ||
          box.left < 0 ||
          box.right > innerWidth + 1
        )
          issues.push(control.textContent.trim());
      }
      return issues;
    });
    assert.deepEqual(issues, [], `Hero at ${width} × ${height}: ${issues.join(', ')}`);
    await expect(mobileHero.locator('.hospital-opening')).toHaveCSS('opacity', '1');
    await expect(mobileHero.locator('.hospital-caption')).toHaveCSS('visibility', 'visible');
  };

  await checkLayout(390, 844);
  await mobile.screenshot({ path: '/tmp/firstpass-patient-mobile.png' });
  await tabs.getByRole('tab', { name: /Consultation/ }).tap();
  await expect(still).toHaveAttribute('src', '/images/patient-opd.webp');
  await tabs.getByRole('tab', { name: /Consultation/ }).press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: /Diagnostics/ })).toBeFocused();
  await expect(still).toHaveAttribute('src', '/images/patient-diagnostics.webp');
  assert.equal(
    await mobile.evaluate(() => scrollY),
    0,
    'Changing rooms does not scroll the page',
  );

  const client = await touch.newCDPSession(mobile);
  const swipe = (distance) =>
    client.send('Input.synthesizeScrollGesture', {
      x: 195,
      y: 420,
      yDistance: distance,
      speed: 650,
      gestureSourceType: 'touch',
    });
  await swipe(-600);
  await expect(mobile.locator('#journey')).toBeInViewport();
  await expect(mobileHero).toHaveAttribute('data-stop', 'diagnostics');
  await swipe(600);
  await expect.poll(() => mobile.evaluate(() => scrollY)).toBeLessThan(5);
  await expect(mobileHero).toHaveAttribute('data-stop', 'diagnostics');

  for (const [width, height] of [
    [320, 568],
    [320, 740],
    [360, 640],
    [360, 800],
    [375, 667],
    [375, 812],
    [390, 844],
    [393, 852],
    [412, 915],
    [414, 896],
    [430, 932],
    [438, 950],
    [440, 956],
    [390, 800],
    [390, 801],
  ]) {
    await checkLayout(width, height);
    await tabs.getByRole('tab', { name: /Consultation/ }).tap();
    await expect(mobileHero).toHaveAttribute('data-stop', 'opd');
    await checkLayout(height, width);
    await expect(tabs.getByRole('tab', { name: /Consultation/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await tabs.getByRole('tab', { name: /Reception/ }).tap();
  }
  await checkLayout(768, 1024);
  await checkLayout(390, 844);
  assert.deepEqual(
    mobileModels,
    [],
    'Touch browsing, scrolling and rotating need no model downloads',
  );

  // Keep the network request pending to exercise a slow connection deterministically.
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await mobile.route('**/models/firstpass-hospital-v4.glb', async (route) => {
    await gate;
    await route.continue();
  });
  const baseline = await mobileHero.locator('.hospital-stops').boundingBox();
  await tour.tap();
  await expect(tour).toHaveAccessibleName('Loading 3D…');
  await tabs.getByRole('tab', { name: /Consultation/ }).tap();
  await expect(still).toHaveAttribute('src', '/images/patient-opd.webp');
  assert.deepEqual(await mobileHero.locator('.hospital-stops').boundingBox(), baseline);
  release();
  await expect(mobileModel).toHaveAttribute('data-model-mode', 'model', { timeout: 60000 });
  await expect(mobileModel).toHaveAttribute('data-asset-source', 'blender-glb');
  assert.ok(
    mobileModels.some((url) => url.endsWith('firstpass-hospital-v4.glb')),
    'Explicit 3D loads the real model',
  );
  await expect(mobileHero.locator('canvas')).toHaveCount(1);
  await expect(tour).toHaveAccessibleName('Exit 3D');
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeLessThan(-7.5);
  await tabs.getByRole('tab', { name: /Consultation/ }).press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: /Diagnostics/ })).toBeFocused();
  await expect(mobileHero).toHaveAttribute('data-stop', 'diagnostics');
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeLessThan(-18);
  assert.deepEqual(await mobileHero.locator('.hospital-stops').boundingBox(), baseline);
  for (const [width, height] of [
    [320, 740],
    [768, 1024],
    [844, 390],
  ]) {
    await checkLayout(width, height);
    await expect(mobileModel).toHaveAttribute('data-model-mode', 'model');
    await expect
      .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
        timeout: 15000,
      })
      .toBeLessThan(-18);
  }
  await tabs.getByRole('tab', { name: /Reception/ }).tap();
  await expect
    .poll(async () => Number(await mobileModel.getAttribute('data-camera-z')), {
      timeout: 15000,
    })
    .toBeGreaterThan(2);
  await tour.tap();
  await expect(mobileHero.locator('canvas')).toHaveCount(0);
  await expect(still).toHaveAttribute('src', '/images/patient-reception.webp');
  await touch.close();

  const failedModel = await browser.newPage({
    viewport: { width: 440, height: 956 },
    hasTouch: true,
    isMobile: true,
  });
  // Fiber's createRoot uses window.reportError even for errors handled by
  // the scene boundary. Only the deliberately broken request may report one.
  const failureReports = [];
  let aborted = 0;
  failedModel.on('pageerror', (e) => failureReports.push(e.message));
  await failedModel.route('**/models/firstpass-hospital-v4.glb', (route) => {
    aborted++;
    return route.abort();
  });
  await failedModel.goto(origin, { waitUntil: 'networkidle' });
  await failedModel.locator('.hospital-tour').tap();
  await expect(failedModel.locator('.hospital-tour')).toHaveAccessibleName('3D unavailable', {
    timeout: 15000,
  });
  await expect(failedModel.locator('.hospital-hero canvas')).toHaveCount(0);
  await failedModel.getByRole('tab', { name: /Diagnostics/ }).tap();
  await expect(failedModel.locator('.hospital-fallback')).toHaveAttribute(
    'src',
    '/images/patient-diagnostics.webp',
  );
  await expect(failedModel.locator('.hospital-scroll')).toBeInViewport({ ratio: 1 });
  await failedModel.close();
  assert.equal(aborted, 1, 'The simulated model failure actually ran');
  assert.deepEqual(failureReports, [
    'Could not load /models/firstpass-hospital-v4.glb: Failed to fetch',
  ]);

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
  await expect(reducedMobile.locator('.hospital-tour')).toHaveCount(0);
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
  await expect(saver.locator('.hospital-tour')).toHaveCount(0);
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
  await fallback.locator('.hospital-tour').tap();
  await expect(fallback.locator('.hospital-tour')).toHaveAccessibleName('3D unavailable');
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
    'Passed: detailed hospital model, reception → consultation → diagnostics camera travel, direct journey-card handoff, no extra hero stages, reverse scrolling, five widths, actual forward/reverse touch gestures, single-screen touch layouts in both orientations, opt-in 3D and room/keyboard controls, reduced-motion/data-saver/no-WebGL/model-failure/no-JavaScript fallbacks.',
  );
} finally {
  await browser.close();
}
