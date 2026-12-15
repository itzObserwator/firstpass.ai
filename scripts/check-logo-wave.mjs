import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } }),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const wave = page.locator('.logo-wave');
  await expect(page.locator('.branch-terrain, .dna-helix')).toHaveCount(0);
  const start = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y + 650), start);
  await expect(wave).toHaveClass(/is-ready/, { timeout: 60000 });
  await expect(page.locator('.journey-experience')).toHaveClass(/is-surface-settled/);
  await page.waitForTimeout(1000);
  const phase = Number(await wave.getAttribute('data-phase'));
  await expect
    .poll(async () => Number(await wave.getAttribute('data-phase')))
    .toBeGreaterThan(phase + 0.15);
  await page.mouse.move(1400, 120);
  const canvas = wave.locator('canvas');
  const initial = await canvas.evaluate((el) => el.toDataURL('image/png').split(',')[1]);
  await page.waitForTimeout(300);
  const moving = await canvas.evaluate((el) => el.toDataURL('image/png').split(',')[1]);
  assert.ok(initial !== moving, 'Visible filaments flow without pointer activity');
  await page.screenshot({ path: '/tmp/firstpass-wave-idle.png' });
  if (process.env.CAPTURE_WAVE === '1')
    await sharp(Buffer.from(initial, 'base64'))
      .resize(1800, 540, { fit: 'fill' })
      .webp({ quality: 94, alphaQuality: 100 })
      .toFile('public/images/logo-wave.webp');
  const box = await canvas.boundingBox();
  let hit = null;
  for (let x = box.x + box.width * 0.16; x < box.x + box.width * 0.39 && !hit; x += 24) {
    for (let y = box.y + box.height * 0.22; y < box.y + box.height * 0.8; y += 18) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(20);
      if ((await wave.getAttribute('data-hovered')) === 'true') {
        hit = { x, y };
        break;
      }
    }
  }
  assert.ok(hit, 'Pointer intersects actual wave geometry');
  await expect
    .poll(async () => Number(await wave.getAttribute('data-reveal')), { timeout: 5000 })
    .toBeGreaterThan(0.9);
  await page.screenshot({ path: '/tmp/firstpass-wave-hover.png' });
  const revealed = await canvas.evaluate((el) => el.toDataURL('image/png').split(',')[1]);
  assert.ok(initial !== revealed, 'The flow and reveal change the rendered wave');
  assert.deepEqual(await canvas.boundingBox(), box, 'Reveal does not shift the composition');
  await page.mouse.move(1400, 120);
  await expect(wave).toHaveAttribute('data-hovered', 'false');
  await expect
    .poll(async () => Number(await wave.getAttribute('data-reveal')), { timeout: 5000 })
    .toBeLessThan(0.01);
  await page.evaluate(() => scrollTo(0, 0));
  await expect
    .poll(() => wave.evaluate((el) => el.getBoundingClientRect().top > innerHeight))
    .toBe(true);
  // Let the visibility observer settle; offscreen animation must stop consuming frames.
  await page.waitForTimeout(150);
  const stoppedPhase = await wave.getAttribute('data-phase');
  await page.waitForTimeout(250);
  assert.equal(await wave.getAttribute('data-phase'), stoppedPhase, 'Offscreen wave pauses');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveCount(0);
  await expect(wave.locator('img')).toBeVisible();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const m = await mobile.newPage(),
    requests = [];
  m.on('request', (r) => {
    if (r.url().includes('/models/')) requests.push(r.url());
  });
  await m.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await expect(m.locator('.logo-wave canvas')).toHaveCount(0);
  await m.locator('.logo-wave').scrollIntoViewIfNeeded();
  const fallback = m.locator('.logo-wave img');
  await expect
    .poll(() => fallback.evaluate((img) => img.currentSrc))
    .toContain('/images/logo-wave-mobile.webp');
  await expect(fallback).toHaveCSS('object-fit', 'cover');
  assert.ok(
    requests.every((url) => /\/models\/(?:firstpass-hospital-v4\.glb|draco\/)/.test(url)),
    'Mobile loads only the requested hospital assets; the wave remains a static fallback',
  );
  await mobile.close();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: deferred logo wave renders on approach, pointer reveals material, exit restores it, and reduced motion/mobile use the static wave fallback.',
  );
} finally {
  await browser.close();
}
