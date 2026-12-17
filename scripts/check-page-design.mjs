import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const definitions = JSON.parse(fs.readFileSync('content/essential-pages.json', 'utf8'));
const { security } = JSON.parse(fs.readFileSync('content/platform-depth.json', 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const definition of definitions) {
      await page.goto(origin + definition.path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${definition.path} overflow at ${width}`,
      );
      if (definition.path === '/platform') {
        await expect(page.locator('#platform-security')).toHaveCount(1);
      }
      if (definition.path === '/security') {
        await expect(page).toHaveTitle('Enterprise security — firstpass ai');
        await expect(page.locator('h1')).toHaveAccessibleName('Enterprise security');
        const resources = page.getByRole('navigation', { name: 'Security resources' });
        for (const [name, href] of [
          ['HIPAA policy', security.sourceUrl],
          ['Privacy policy', 'https://firstpass.ai/#/privacy-policy'],
          ['Request a demo', '/demo'],
        ]) {
          const link = resources.getByRole('link', { name, exact: true });
          await expect(link).toHaveAttribute('href', href);
          await expect(link).toBeVisible();
          assert.ok((await link.boundingBox()).height >= 44, `${name} tap target at ${width}`);
        }
        const safeguards = page.locator('#safeguards');
        for (const { title, description } of security.features) {
          await expect(safeguards.getByRole('heading', { name: title.text })).toBeVisible();
          await expect(safeguards).toContainText(description.text);
        }
        await expect(
          safeguards.getByRole('link', { name: /safeguards and BAA/ }),
        ).toHaveAttribute('href', '/platform#platform-security');
      }
      for (const detail of await page.locator('.essential-topic').all()) {
        await detail.locator('summary').click();
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          `${definition.path}: expanded detail overflow at ${width}`,
        );
        await detail.locator('summary').click();
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      const title = page.locator('h1');
      const box = await title.boundingBox();
      const header = await page.locator('.nav-shell').boundingBox();
      assert.ok(
        box.y >= header.y + header.height,
        `${definition.path}: heading clears navigation`,
      );
      assert.ok(
        Math.abs(box.x + box.width / 2 - width / 2) < 3,
        `${definition.path}: centered heading`,
      );
      assert.equal(await title.evaluate((el) => getComputedStyle(el).fontWeight), '400');
      assert.match(await title.evaluate((el) => getComputedStyle(el).fontFamily), /Inter/);
      assert.equal(await page.locator('canvas,.pin-spacer').count(), 0);
      await expect(
        page.locator('.essential-footer-waves, .contact-reference-waves, .demo-request-waves'),
      ).toHaveCount(1);
      if (
        width === 390 &&
        ['/platform', '/client-stories', '/demo', '/security'].includes(definition.path)
      )
        await page.screenshot({
          path: `/tmp/firstpass-${definition.path.slice(1)}-mobile.png`,
          fullPage: true,
        });
    }
  }
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await staticPage.goto(origin + '/platform');
  const detail = staticPage.locator('.essential-details').first();
  await detail.locator('summary').click();
  await expect(detail.locator('.essential-details-body')).toBeVisible();
  console.log(
    'Passed: all four supporting pages at 320/390/768/1024/1440px; no overflow, readable centered Inter headings, static wave footer, no 3D or pinning; details work without JavaScript.',
  );
} finally {
  await browser.close();
}
