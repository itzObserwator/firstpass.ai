import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { agents } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 1100 },
      reducedMotion: width === 390 ? 'reduce' : 'no-preference',
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
      waitUntil: 'networkidle',
    });
    await page
      .locator('#agents')
      .evaluate((el) =>
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
      );
    for (const agent of agents) {
      const tab = page.getByRole('tab', {
        name: new RegExp(agent.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      });
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      const panel = page.getByRole('tabpanel');
      await expect(
        panel.getByRole('heading', { name: agent.name, exact: true }),
      ).toBeVisible();
      await expect(panel.locator('.workforce-row')).toHaveCount(agent.rows.length);
      assert.deepEqual(
        await panel.locator('.workforce-metric strong').allTextContents(),
        agent.metrics.map((metric) => metric[1]),
      );
      await expect(panel.getByRole('link', { name: 'View agent' })).toHaveAttribute(
        'href',
        `https://firstpass.ai/beta/${agent.path}`,
      );
      assert.ok(
        await panel
          .locator('.workforce-metric strong')
          .evaluateAll((els) => els.every((el) => el.scrollWidth <= el.clientWidth + 1)),
        `${agent.name} metrics fit at ${width}px`,
      );
    }
    await page.getByRole('tab', { name: /Growth Agent/ }).press('ArrowUp');
    await expect(page.getByRole('tab', { name: /Reputation Agent/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(
      page.getByRole('tabpanel').getByRole('heading', { name: 'Reputation Agent' }),
    ).toBeVisible();
    await page.getByRole('tab', { name: /Patient Access Agent/ }).click();
    await expect(
      page.getByRole('tabpanel').getByRole('heading', { name: 'Patient Access Agent' }),
    ).toBeVisible();
    await page.waitForTimeout(450);
    if (width === 390)
      assert.equal(
        await page
          .locator('.workforce-orbit-point')
          .evaluate((el) => getComputedStyle(el).animationName),
        'none',
      );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'No horizontal overflow',
    );
    await page
      .locator('#agents')
      .screenshot({ path: `/tmp/firstpass-workforce-${width}.png` });
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: all eight agents, original metrics and rows, view links, keyboard selection, mobile metric fitting, reduced motion, and clean rendering.',
  );
} finally {
  await browser.close();
}
