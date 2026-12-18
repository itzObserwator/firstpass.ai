import { phoneWorkflows, phoneStages } from '../content/buyer-journey.ts';
import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { journey, pillars } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const stageTabs = page.getByRole('tablist', { name: 'Patient journey stages' });
  const capabilityTabs = page.getByRole('tablist', { name: 'Platform capabilities' });
  await expect(stageTabs).toBeVisible();
  await expect(capabilityTabs).toBeVisible();
  for (const [index, stage] of journey.stages.entries()) {
    await stageTabs.getByRole('tab', { name: stage.title, exact: true }).click();
    await expect(page.locator('.journey-column:visible')).toHaveCount(1);
    await expect(page.locator('.journey-column:visible h3')).toHaveText(
      phoneStages[index].title,
      {
        useInnerText: true,
      },
    );
    await expect(page.locator('.journey-column:visible .journey-metric-card')).toHaveAttribute(
      'aria-label',
      `${stage.title} metrics preview`,
    );
  }
  const suggestedTopics = ['access', 'communication', 'payments', 'feedback', 'recall'];
  for (const [index, pillar] of pillars.entries()) {
    await capabilityTabs
      .getByRole('tab', { name: phoneWorkflows[index].label, exact: true })
      .click();
    await expect(page.locator('.pillar-slide:visible')).toHaveCount(1);
    await expect(page.locator('.pillar-slide:visible h3')).toHaveText(
      phoneWorkflows[index].title,
      { useInnerText: true },
    );
    const trigger = capabilityTabs.getByRole('tab', {
      name: phoneWorkflows[index].label,
      exact: true,
    });
    const panelId = await trigger.getAttribute('aria-controls');
    const panel = page.locator(`[id="${panelId}"]`);
    await expect(panel).toHaveCount(1);
    await expect(panel.locator('.pillar-metric-action')).toHaveAttribute(
      'href',
      '/demo?topic=' + suggestedTopics[index],
    );
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute('aria-labelledby', await trigger.getAttribute('id'));
    await expect(page.locator('.pillar-slide:visible .pillar-float-card')).toHaveAttribute(
      'aria-label',
      `${pillar.title} metrics preview`,
    );
  }
  await capabilityTabs.getByRole('tab').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(capabilityTabs.getByRole('tab').nth(1)).toHaveAttribute('data-state', 'active');
  await page.keyboard.press('Home');
  await expect(capabilityTabs.getByRole('tab').first()).toHaveAttribute(
    'data-state',
    'active',
  );
  await stageTabs.getByRole('tab').first().click();
  for (const tab of await page.getByRole('tab').all()) {
    const box = await tab.boundingBox();
    assert.ok(box.height >= 44, 'Mobile section controls have 44px touch targets');
  }
  const measurement = await page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
    documentHeight: document.documentElement.scrollHeight,
    journey: document.querySelector('#journey').getBoundingClientRect().height,
    capabilities: document.querySelector('#capabilities').getBoundingClientRect().height,
    webglCanvases: document.querySelectorAll('canvas').length,
  }));
  fs.writeFileSync(
    '/tmp/firstpass-audit-mobile-after.json',
    JSON.stringify(measurement, null, 2),
  );
  console.log('Mobile measurement:', JSON.stringify(measurement));
  assert.ok(measurement.journey < 1000, 'Mobile journey is compact');
  assert.ok(measurement.capabilities < 1000, 'Capabilities do not stack five panels');
  assert.ok(measurement.documentHeight < 7500, 'Do not return to the 10,617px mobile stack');
  assert.equal(measurement.webglCanvases, 0, 'Reduced-motion mobile uses still artwork');
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((el) => el.getAttribute('href'))
        .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
    );
  assert.deepEqual(broken, []);
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('#integrations .integration-contact-link')).toHaveAttribute(
    'href',
    '/platform#integration-directory',
  );
  await expect(page.locator('#trust .integration-contact-link')).toHaveAttribute(
    'href',
    '/security',
  );
  await expect(page.locator('.client-story-link p')).toContainText(
    'improved no-show rate without EHR integration',
  );
  await expect(page.locator('.client-story-link a')).toHaveAttribute(
    'href',
    '/client-stories#story-03',
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Client Stories', exact: true }),
  ).toHaveAttribute('href', '/client-stories');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await stageTabs.scrollIntoViewIfNeeded();
  await page.screenshot({ path: '/tmp/firstpass-audit-journey-mobile.png' });
  await capabilityTabs.scrollIntoViewIfNeeded();
  await page.screenshot({ path: '/tmp/firstpass-audit-capabilities-mobile.png' });
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  desktop.on('pageerror', (e) => errors.push(e.message));
  await desktop.goto(origin, { waitUntil: 'networkidle' });
  await expect(desktop.locator('.journey-column:visible')).toHaveCount(3);
  await expect(desktop.locator('.compact-section-tabs').first()).toBeHidden();
  await expect(desktop.locator('.pin-spacer')).toHaveCount(1);
  const noScript = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await noScript.goto(origin, { waitUntil: 'load' });
  await expect(noScript.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(noScript.locator('.journey-column:visible')).toHaveCount(3);
  await expect(noScript.locator('.pillar-slide:visible')).toHaveCount(5);
  await expect(noScript.locator('.compact-section-tabs').first()).toBeHidden();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: mobile panel selection, keyboard navigation, touch targets, compact page budgets, fragment links, contextual CTA, landmarks, reduced motion, desktop cards/pinning, no runtime errors.',
  );
} finally {
  await browser.close();
}
