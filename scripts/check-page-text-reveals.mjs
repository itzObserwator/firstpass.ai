import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
async function reveal(page, node) {
  await node.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.65,
      behavior: 'instant',
    }),
  );
  await expect(node).toHaveAttribute('data-page-text', 'ready');
  await expect(node).toHaveCSS('opacity', '1');
  assert.equal(
    await node.evaluate((el) => el.getAnimations().length),
    0,
    'Settled copy releases animation layers',
  );
}
try {
  for (const width of [320, 390, 768, 1440]) {
    for (const route of ['/platform', '/client-stories']) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(origin + route, { waitUntil: 'networkidle' });
      await expect(page.locator('h1')).toHaveCSS('opacity', '1');
      const heading = page.locator(
        route === '/platform' ? '.exp-journey h2' : '.story-spine h2',
      );
      await expect(heading).toHaveAttribute('data-page-text', 'waiting');
      await expect(heading).toHaveCSS('opacity', '0');
      await reveal(page, heading);
      if (route === '/platform') {
        const detail = page.locator('.depth-module > details').first();
        await detail.locator('summary').click();
        const feature = detail.locator('[data-page-text]').first();
        await reveal(page, feature);
        await detail.locator('summary').click();
        await detail.locator('summary').click();
        await expect(feature).toHaveAttribute('data-page-text', 'revealing');
        await reveal(page, feature);
        const tabs = page.getByRole('tablist', { name: 'AI agent library' });
        await tabs.getByRole('tab').last().click();
        await reveal(page, page.locator('.agent-panel[data-active="true"] h3'));
        await tabs.getByRole('tab').last().press('Home');
        await reveal(page, page.locator('.agent-panel[data-active="true"] h3'));
      } else {
        const quotes = await page.locator('blockquote').allTextContents();
        if (width <= 800) {
          const tabs = page.getByRole('tablist', { name: 'Client stories' });
          await tabs.getByRole('tab').last().click();
          await reveal(page, page.locator('.story-frame[data-active="true"] blockquote'));
          await tabs.getByRole('tab').last().press('Home');
          await reveal(page, page.locator('.story-frame[data-active="true"] blockquote'));
        } else {
          await reveal(page, page.locator('blockquote').nth(2));
          await reveal(page, page.locator('blockquote').nth(4));
        }
        assert.deepEqual(
          await page.locator('blockquote').allTextContents(),
          quotes,
          'Published quotes remain unchanged',
        );
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'Reveals do not cause page overflow',
      );
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(page.locator('[data-page-text]')).toHaveCount(0);
      await expect(heading).toHaveCSS('opacity', '1');
      await page.close();
    }
  }
  for (const route of ['/platform', '/client-stories']) {
    for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        ...options,
      });
      await page.goto(origin + route, { waitUntil: 'networkidle' });
      await expect(page.locator('[data-page-text]')).toHaveCount(0);
      await expect(page.locator('h1')).toHaveCSS('opacity', '1');
      await expect(page.locator('main h2').first()).toHaveCSS('opacity', '1');
      if (route === '/client-stories')
        await expect(page.locator('blockquote').first()).toHaveCSS('opacity', '1');
      await page.close();
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: Platform and Client Stories text reveals at 320/390/768/1440px, agent/story tab replays, opened feature details, unchanged quote text, no overflow and reduced-motion/no-JavaScript readability.',
  );
} finally {
  await browser.close();
}
