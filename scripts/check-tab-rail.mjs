import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of ['/', '/platform']) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tablist', { name: 'Platform capabilities', exact: true });
    const rail = page.locator('.capability-tab-rail');
    const left = rail.getByRole('button', { name: 'Scroll capabilities left' });
    const right = rail.getByRole('button', { name: 'Scroll capabilities right' });
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      await tabs.evaluate((el) => {
        el.scrollLeft = 0;
      });
      const overflow = await tabs.evaluate((el) => el.scrollWidth - el.clientWidth > 2);
      if (!overflow) {
        await expect(rail.locator('.tab-rail-controls')).toBeHidden();
        continue;
      }
      await expect(left).toBeDisabled();
      await expect(right).toBeEnabled();
      await expect(rail.getByText('Swipe to explore')).toBeVisible();
      await right.tap();
      await expect.poll(() => tabs.evaluate((el) => el.scrollLeft)).toBeGreaterThan(20);
      await expect(left).toBeEnabled();
      await tabs.getByRole('tab').first().focus();
      await page.keyboard.press('End');
      const last = tabs.getByRole('tab').last();
      await expect(last).toBeFocused();
      await expect
        .poll(() =>
          last.evaluate((el) => {
            const item = el.getBoundingClientRect(),
              list = el.parentElement.getBoundingClientRect();
            return item.left >= list.left - 1 && item.right <= list.right + 1;
          }),
        )
        .toBe(true);
      await expect(right).toBeDisabled();
      await page.keyboard.press('Home');
      await expect(tabs.getByRole('tab').first()).toBeFocused();
      await expect(left).toBeDisabled();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const control of [left, right])
        assert.ok((await control.boundingBox()).height >= 44);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await tabs.evaluate((el) => {
      el.scrollLeft = 0;
    });
    await tabs.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `/tmp/firstpass-tab-rail-${route === '/' ? 'home' : 'platform'}.png`,
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(rail.locator('.tab-rail-controls')).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: visible overflow cues, touch arrow scrolling, directional disabled states, keyboard End/Home keeping tabs visible, resize, 44px controls, no horizontal page overflow, reduced motion and no desktop control row on Home and Platform at 320/390/768px.',
  );
} finally {
  await browser.close();
}
