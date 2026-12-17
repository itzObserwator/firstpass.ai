import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { trust } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const root = page.locator('#integrations');
  await root.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
  );
  await page.waitForTimeout(1200);
  await expect(root.locator('.ecosystem-title-line')).toHaveText([
    'Explore EHR and',
    'practice management connections.',
  ]);
  assert.deepEqual(
    await root
      .locator('.ecosystem-provider')
      .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))),
    trust.integrations,
  );
  await expect(root.locator('.ecosystem-caption')).toHaveText(trust.integrationsLabel);
  await expect(root.locator('.ecosystem-description')).toContainText(
    'Check your system and workflow',
  );
  await expect(root.locator('.integration-contact-link')).toHaveAttribute(
    'href',
    '/platform#integration-directory',
  );
  const provider = root.locator('.ecosystem-provider').nth(2);
  const outgoing = root.locator('.ecosystem-brand-item');
  const incoming = root.locator('.ecosystem-provider-4');
  const outgoingBefore = await outgoing.boundingBox();
  const incomingBefore = await incoming.boundingBox();
  await expect
    .poll(
      async () => {
        const step = Number(await root.getAttribute('data-carousel-step'));
        return step > 0.4 && step < 0.6;
      },
      { timeout: 4500, intervals: [15] },
    )
    .toBe(true);
  const outgoingDuring = await outgoing.boundingBox();
  const incomingDuring = await incoming.boundingBox();
  assert.ok(
    outgoingDuring.width < outgoingBefore.width - 40 && outgoingDuring.x < outgoingBefore.x,
    'Outgoing capsule moves left and contracts into its badge',
  );
  assert.ok(
    incomingDuring.width > incomingBefore.width + 40 && incomingDuring.x < incomingBefore.x,
    'Incoming right badge moves left and expands into the photographic capsule',
  );
  const expandedCount = await root
    .locator('.ecosystem-orbit-item')
    .evaluateAll((els) => els.filter((el) => Number(el.dataset.active) > 0.15).length);
  assert.equal(
    expandedCount,
    2,
    'Exactly two real carousel items crossfade during the handoff',
  );
  await page.screenshot({ path: '/tmp/firstpass-integrations-exchange.png' });
  await expect
    .poll(async () => Number(await root.getAttribute('data-carousel-step')), {
      timeout: 2000,
      intervals: [40],
    })
    .toBe(1);
  await page.waitForTimeout(180);
  const held = await provider.getAttribute('style');
  await page.waitForTimeout(250);
  assert.equal(await provider.getAttribute('style'), held, 'Badges rest between advances');
  const centered = await incoming.boundingBox();
  assert.ok(Math.abs(centered.width - 364) < 1, 'The incoming badge becomes the full capsule');
  await page.screenshot({ path: '/tmp/firstpass-integrations-desktop.png' });
  const toggle = root.getByRole('button', { name: 'Pause and show names' });
  await toggle.click();
  await expect(root).toHaveAttribute('data-view', 'names');
  await expect(root.locator('.ecosystem-provider-name:visible')).toHaveText(
    trust.integrations,
  );
  await root.getByRole('button', { name: 'Play animation' }).press('Enter');
  await expect(root).toHaveAttribute('data-view', 'orbit');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(600);
  assert.ok(
    Number(await root.getAttribute('data-entry-progress')) < 0.01,
    'Reverse scrolling resets the entrance',
  );
  await root.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.5,
      behavior: 'instant',
    }),
  );
  await page.waitForTimeout(600);
  const intermediate = Number(await root.getAttribute('data-entry-progress'));
  assert.ok(
    intermediate > 0.05 && intermediate < 0.95,
    'Arrival has an intermediate reveal state',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(500);
  const staticStyle = await provider.getAttribute('style');
  await page.waitForTimeout(500);
  assert.equal(
    await provider.getAttribute('style'),
    staticStyle,
    'Reduced motion stops the carousel',
  );
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  mobile.on('pageerror', (e) => errors.push(e.message));
  await mobile.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await expect(mobile.locator('.ecosystem-title-line').first()).toBeVisible();
  await expect(mobile.locator('.ecosystem-provider-name:visible')).toHaveText(
    trust.integrations,
  );
  await mobile
    .locator('#integrations')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await mobile.waitForTimeout(500);
  await mobile.screenshot({ path: '/tmp/firstpass-integrations-mobile.png' });
  assert.ok(
    await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'No mobile horizontal overflow',
  );
  assert.deepEqual(errors, []);
  console.log(
    'Passed: replacement composition, eight sourced integrations, measured center handoff, moving capsule, entrance and reversal, reduced motion, mobile layout, and clean rendering.',
  );
} finally {
  await browser.close();
}
