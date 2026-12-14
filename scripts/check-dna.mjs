import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } }),
    errors = [];
  const loadedAssets = [];
  page.on('response', (response) => {
    if (response.url().includes('firstpass-dna-v1.glb')) loadedAssets.push(response.status());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const dna = page.locator('.dna-helix');
  await expect(page.locator('.branch-terrain')).toHaveCount(0);
  await expect(dna).toHaveClass(/is-ready/, { timeout: 60000 });
  assert.ok(loadedAssets.includes(200), 'The original smooth helix is rendered');
  const start = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y + 650), start);
  await expect(page.locator('.journey-experience')).toHaveClass(/is-surface-settled/);
  await page.waitForTimeout(1000);
  await page.mouse.move(1400, 120);
  const canvas = dna.locator('canvas');
  const initial = await canvas.evaluate((el) => el.toDataURL('image/png').split(',')[1]);
  await page.screenshot({ path: '/tmp/firstpass-dna-idle.png' });
  if (process.env.CAPTURE_DNA === '1')
    await sharp(Buffer.from(initial, 'base64'))
      .resize(1800, 540, { fit: 'fill' })
      .webp({ quality: 94, alphaQuality: 100 })
      .toFile('public/images/dna-helix.webp');
  const box = await canvas.boundingBox();
  let hit = null;
  for (let x = box.x + box.width * 0.16; x < box.x + box.width * 0.39 && !hit; x += 24) {
    for (let y = box.y + box.height * 0.22; y < box.y + box.height * 0.8; y += 18) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(20);
      if ((await dna.getAttribute('data-hovered')) === 'true') {
        hit = { x, y };
        break;
      }
    }
  }
  assert.ok(hit, 'Pointer intersects actual DNA geometry');
  await expect
    .poll(async () => Number(await dna.getAttribute('data-reveal')), { timeout: 5000 })
    .toBeGreaterThan(0.9);
  await page.screenshot({ path: '/tmp/firstpass-dna-hover.png' });
  const revealed = await canvas.evaluate((el) => el.toDataURL('image/png').split(',')[1]);
  assert.notEqual(initial, revealed, 'Hover changes rendered DNA material');
  assert.deepEqual(await canvas.boundingBox(), box, 'Reveal does not shift the composition');
  await page.mouse.move(1400, 120);
  await expect(dna).toHaveAttribute('data-hovered', 'false');
  await expect
    .poll(async () => Number(await dna.getAttribute('data-reveal')), { timeout: 5000 })
    .toBeLessThan(0.01);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveCount(0);
  await expect(dna.locator('img')).toBeVisible();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const m = await mobile.newPage(),
    requests = [];
  m.on('request', (r) => {
    if (r.url().includes('firstpass-dna-v1.glb')) requests.push(r.url());
  });
  await m.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await expect(m.locator('.dna-helix canvas')).toHaveCount(0);
  assert.deepEqual(requests, [], 'Mobile does not download the DNA model');
  await mobile.close();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: Blender DNA renders, pointer reveals material, exit restores it, reduced motion and mobile use static fallback without model download.',
  );
} finally {
  await browser.close();
}
