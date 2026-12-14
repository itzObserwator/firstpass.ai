import { chromium, expect } from '@playwright/test';
import sharp from 'sharp';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(origin, { waitUntil: 'networkidle' });
  const model = page.locator('.hospital-model');
  await expect(model).toHaveAttribute('data-asset-source', 'blender-glb', { timeout: 60000 });
  await expect(model).toHaveAttribute('data-model-mode', 'model', { timeout: 60000 });
  // The live canvas fades above the previous still; capture only its settled view.
  await expect
    .poll(() => model.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBe(1);
  const travel = await page
    .locator('.hospital-hero')
    .evaluate((el) => el.offsetHeight - innerHeight);
  for (const [stop, p] of [
    ['reception', 0],
    ['opd', 0.51],
    ['diagnostics', 0.94],
  ]) {
    await page.evaluate((top) => scrollTo(0, top), travel * p);
    await expect
      .poll(async () => Math.abs(Number(await model.getAttribute('data-progress')) - p), {
        timeout: 20000,
      })
      .toBeLessThan(0.001);
    await page.screenshot({ path: `/tmp/blender-hospital-${stop}-final.png` });
    const data = await model
      .locator('canvas')
      .evaluate((el) => el.toDataURL('image/png').split(',')[1]);
    await sharp(Buffer.from(data, 'base64'))
      .resize(1440, 960)
      .webp({ quality: 91 })
      .toFile(`public/images/patient-${stop}.webp`);
    console.log('Captured', stop);
  }
} finally {
  await browser.close();
}
