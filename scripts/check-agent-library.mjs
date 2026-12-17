import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const { agents } = JSON.parse(
  readFileSync(new URL('../content/platform-depth.json', import.meta.url), 'utf8'),
);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  for (const mobile of [true, false]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'no-preference',
    });
    page.setDefaultTimeout(5000);
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base + '/platform#agents', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const list = page.getByRole('tablist', { name: 'AI agent library' });
    const tabs = list.getByRole('tab');
    const panel = page.locator('.agent-panel:visible');
    const demo = panel.locator('.agent-demo');
    await expect(tabs).toHaveCount(8);
    await expect(panel).toHaveCount(1);
    // Measure before clicking anything. Browser auto-scrolling would mask a bad fragment.
    for (const reload of [false, true]) {
      if (reload) await page.reload({ waitUntil: 'networkidle' });
      await expect(page.locator('#agents h2')).toBeInViewport({ ratio: 1 });
      await expect(panel.locator('h3')).toBeInViewport({ ratio: 1 });
      assert.ok(
        (await page.locator('#agents h2').boundingBox()).y >=
          (await page.locator('.site-header').boundingBox()).height,
      );
    }
    if (mobile) {
      await tabs.nth(3).tap();
      await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
      await page.goBack();
      await expect(page).toHaveURL(base + '/platform#agents');
      await expect(tabs.first()).toBeFocused();
      await expect(list).toBeInViewport({ ratio: 1 });
      await expect(panel.locator('details')).not.toHaveAttribute('open', '');
      await page.goForward();
      await expect(panel.locator('h3')).toBeFocused();
      await expect(panel.locator('h3')).toHaveText(agents[3].title);
      await expect(panel.locator('details')).toHaveAttribute('open', '');
      await expect
        .poll(
          async () =>
            (await panel.boundingBox()).y -
            (await page.locator('.site-header').boundingBox()).height,
        )
        .toBeGreaterThan(8);
      await panel.locator('summary').first().tap();
      await page.goBack();
      await expect(tabs.first()).toBeFocused();
    } else {
      await panel.locator('summary').first().click();
      await panel
        .locator('.depth-agent-workflow')
        .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(panel.locator('h3')).not.toBeInViewport();
      await expect(tabs.nth(1)).toBeInViewport();
      await tabs.nth(1).click();
      await expect(panel.locator('h3')).toBeInViewport({ ratio: 1 });
      await tabs.first().click();
      await panel.locator('summary').first().click();
    }
    for (const width of mobile
      ? [390, 320, 360, 375, 414, 430, 768, 800]
      : [1440, 1280, 1024, 801]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : mobile ? 844 : 900 });
      await page.waitForFunction((w) => innerWidth === w, width);
      await expect(list).toHaveAttribute(
        'aria-orientation',
        mobile ? 'horizontal' : 'vertical',
      );
      await list.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const clipped = await tabs.evaluateAll((buttons) => {
        const failures = [];
        for (const button of buttons) {
          const box = button.getBoundingClientRect();
          const label = [...button.querySelectorAll('span')].find(
            (el) => el.getClientRects().length,
          );
          const text = label?.getBoundingClientRect();
          if (
            !text ||
            box.width < 44 ||
            box.height < 44 ||
            box.left < 0 ||
            box.right > innerWidth ||
            text.left < box.left - 1 ||
            text.right > box.right + 1 ||
            text.top < box.top - 1 ||
            text.bottom > box.bottom + 1 ||
            label.scrollWidth > label.clientWidth + 1 ||
            label.scrollHeight > label.clientHeight + 1
          )
            failures.push(button.getAttribute('aria-label'));
        }
        return failures;
      });
      assert.deepEqual(clipped, [], 'Agent labels and tap areas at ' + width);
      for (const [i, agent] of agents.entries()) {
        const tab = tabs.nth(i);
        await expect(tab).toHaveAccessibleName(agent.title);
        if (mobile) await tab.tap();
        else await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(panel.locator('h3')).toHaveText(agent.title);
        const preview = panel.locator('.agent-workflow-preview');
        await expect(preview.locator('li')).toHaveCount(3);
        assert.ok(
          await preview.evaluate(
            (el) =>
              [...el.querySelectorAll('h3,p,h4,li')].every(
                (node) => getComputedStyle(node).opacity === '1',
              ) && document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          agent.title + ' immediately readable at ' + width,
        );
        await expect(panel.locator('details')).not.toHaveAttribute('open', '');
        await expect(demo).toBeVisible();
        await expect(demo).toHaveAttribute('href', '/demo?topic=agents&agent=' + agent.id);
      }
      await tabs.last().press('Home');
      await tabs.first().press('ArrowDown');
      const next = tabs.nth(mobile ? 2 : 1);
      await expect(next).toBeFocused();
      await expect(next).toHaveAttribute('aria-selected', 'true');
      await next.press('ArrowUp');
      await expect(tabs.first()).toBeFocused();
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    }
    if (mobile) {
      await page.setViewportSize({ width: 320, height: 568 });
      await tabs.nth(1).tap();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
      await list.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.reload({ waitUntil: 'networkidle' });
      await expect(panel.locator('h3')).toHaveText(agents[1].title);
      await expect(panel.locator('h3')).toBeInViewport({ ratio: 1 });
      await expect(panel.locator('details')).toHaveAttribute('open', '');
      const inset =
        (await panel.boundingBox()).y -
        (await page.locator('.site-header').boundingBox()).height;
      assert.ok(
        inset >= 8 && inset <= 32,
        'Short-screen reload leaves the whole agent header visible',
      );
      await tabs.first().tap();
      await demo.tap();
      await expect(page).toHaveURL(base + '/demo?topic=agents&agent=agent-access');
      await expect(page.getByLabel('Demo topic')).toHaveValue('AI Agents');
      const focus = page.getByLabel('Demo focus');
      await expect(focus).toBeEditable();
      await expect(focus).toHaveValue(/^Patient Access Agent for /);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed all eight agents at twelve widths, direct entry and reloads, workflow previews, touch and keyboard navigation, and the demo handoff without submitting.',
  );
} finally {
  await browser.close();
}
