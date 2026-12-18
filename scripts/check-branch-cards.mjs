import { phoneWorkflows } from '../content/buyer-journey.ts';
import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { dashboard, pillars, site } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const start = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY - 80);
  await page.evaluate((y) => scrollTo({ top: y + 2390, behavior: 'instant' }), start);
  const panel = page.locator('#pillar-4');
  const reel = page.locator('#capabilities');
  const current = reel.locator('.pillar-current-metric');
  const demo = reel.getByRole('link', { name: site.cta });
  const controls = reel.getByRole('tablist', { name: 'Platform capabilities' });
  await expect
    .poll(() => panel.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.99);
  await expect(current).toBeVisible();
  await expect(panel.locator('.branch-note')).toHaveCount(1);
  await expect(page.locator('.branch-note-top')).toHaveCount(0);
  await expect(current.locator('strong')).toHaveText(pillars[4].metric);
  await expect(current.locator('.pillar-metric-label')).toHaveText(pillars[4].metricLabel);
  await expect(panel.locator('.branch-note p')).toHaveText(pillars[4].detail);
  await expect(panel.locator('.branch-notification-heading')).toHaveText(pillars[4].title);
  await expect(demo).toHaveCount(1);
  await expect(demo).toHaveAttribute('href', '/demo?topic=recall');
  await expect(current).toHaveAttribute('aria-label', `${pillars[4].title} metrics preview`);
  await expect(panel.locator('.pillar-copy')).toHaveCSS('clip-path', 'inset(50%)');
  const anchor = await page.locator('.pillar-surface-anchor').boundingBox();
  assert.ok(
    Math.abs(anchor.width - 330) < 1 && Math.abs(anchor.height - 440) < 1,
    'Middle geometry stays 330 × 440',
  );
  await expect(
    page.locator('.pillar-surface-destination .journey-surface-metric'),
  ).toHaveAttribute('data-metric-value', '100%');
  const signal = page.locator('.pillar-surface-destination .journey-surface-metric');
  let previousMarkerX = 0;
  for (const [index, [label, value]] of dashboard.journey.entries()) {
    const ribbon = await signal.locator('svg').boundingBox();
    const fraction = [17, 67, 121, 175, 231, 290][index] / 300;
    await page.mouse.move(ribbon.x + ribbon.width * fraction, ribbon.y + ribbon.height * 0.5);
    await expect(signal.locator('.surface-metric-heading > span').nth(1)).toHaveText(label);
    await expect(signal).toHaveAttribute('data-metric-value', `${value}%`);
    await expect
      .poll(() =>
        signal
          .locator('.surface-metric-badge')
          .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41),
      )
      .toBeCloseTo([17, 67, 121, 175, 231, 290][index], 0);
    const markerX = await signal
      .locator('.surface-metric-badge')
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
    assert.ok(markerX > previousMarkerX, `${label} advances left to right`);
    previousMarkerX = markerX;
  }
  await page.mouse.move(60, 100);
  await expect(signal).toHaveAttribute('data-metric-value', '100%');
  await expect
    .poll(() =>
      signal
        .locator('.surface-metric-badge')
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41),
    )
    .toBeCloseTo(17, 0);
  const metric = await current.boundingBox();
  const note = await panel.locator('.branch-note').boundingBox();
  assert.ok(metric.x < anchor.x && metric.x + metric.width > anchor.x, 'Upper-left overlap');
  assert.ok(
    note.x < anchor.x + anchor.width && note.x + note.width > anchor.x + anchor.width,
    'Lower-right overlap',
  );
  await page.mouse.move(60, 100);
  await page.screenshot({ path: '/tmp/firstpass-branch-cards-desktop.png' });
  await page.setViewportSize({ width: 1280, height: 720 });
  const tabs = controls.getByRole('tab');
  await expect(tabs).toHaveCount(pillars.length);
  await tabs.first().click();
  const stages = ['Booked', 'Checked in', 'Paid', 'Feedback given', 'Booked'];
  for (const [index, pillar] of pillars.entries()) {
    if (index) await page.keyboard.press('ArrowRight');
    const tab = controls.getByRole('tab', { name: pillar.title, exact: true });
    await expect(tab).toBeFocused();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    const selected = reel.locator(`#pillar-${index}`);
    await expect(selected).toHaveAttribute('data-reel-active', 'true');
    await expect(reel.locator('.pillar-slide[inert]')).toHaveCount(4);
    await expect(selected).toHaveCSS('opacity', '1');
    await expect(current.locator('.pillar-metric-label')).toHaveText(pillar.metricLabel);
    await expect(signal.locator('.surface-metric-heading')).toHaveText(stages[index]);
    const [, percent] = dashboard.journey.find(([label]) => label === stages[index]);
    await expect(signal).toHaveAttribute('data-metric-value', `${percent}%`);
    await expect(demo).toHaveCount(1);
    for (const element of [controls, current, selected.locator('.branch-note-bottom')]) {
      await expect
        .poll(
          async () => {
            const box = await element.boundingBox();
            return Math.max(80 - box.y, box.y + box.height - 704);
          },
          { message: `${pillar.title}: ${element} must fit below the header at 1280 × 720` },
        )
        .toBeLessThanOrEqual(0);
    }
  }
  await controls.getByRole('tab', { name: 'Engagement' }).click();
  await page.keyboard.press('Tab');
  await expect(demo).toBeFocused();
  const shortStart = await reel.evaluate(
    (el) => el.parentElement.getBoundingClientRect().top + scrollY - 80,
  );
  // Pause partway through Engagement's entrance with the demo link focused.
  await page.evaluate(
    (top) => scrollTo({ top, behavior: 'instant' }),
    shortStart + (2400 * 1.075) / 4.25,
  );
  await expect
    .poll(() => page.locator('#pillar-1').evaluate((el) => Number(el.style.opacity)))
    .toBeLessThan(0.9);
  await expect(page.locator('#pillar-1')).toHaveCSS('opacity', '1');
  await expect(demo).toBeFocused();
  assert.ok(
    await demo.evaluate((link) => {
      for (let el = link; el; el = el.parentElement) {
        if (Number(getComputedStyle(el).opacity) < 1) return false;
      }
      return true;
    }),
    'The focused demo action and every ancestor are opaque',
  );
  await page.keyboard.press('Shift+Tab');
  await expect(controls.getByRole('tab', { name: 'Engagement' })).toBeFocused();
  await page.setViewportSize({ width: 915, height: 412 });
  await expect(reel).not.toHaveClass(/is-desktop-reel/);
  await tabs.last().click();
  await expect(reel.locator('.pillar-slide:visible h3')).toHaveText('Growth', {
    useInnerText: true,
  });
  await expect(demo).toHaveCount(1);
  for (const width of [390, 320, 768]) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    const tabs = page.getByRole('tablist', { name: 'Platform capabilities' });
    for (let index = 0; index < pillars.length; index++) {
      await tabs.getByRole('tab').nth(index).click();
      const active = page.locator('.pillar-slide:visible');
      await expect(active.locator('.pillar-copy h3')).toHaveText(phoneWorkflows[index].title, {
        useInnerText: true,
      });
      await expect(active.locator('.branch-note p')).toHaveText(pillars[index].detail);
      await expect(active.locator('.pillar-metric-action')).toBeVisible();
      await expect(active.locator('.pillar-float-card')).toHaveCSS('transform', 'none');
      await expect(active.locator('.pillar-float-card')).toHaveCSS('rotate', 'none');
      assert.ok((await active.locator('.pillar-metric-action').boundingBox()).height >= 44);
      const copy = await active.locator('.pillar-copy').boundingBox();
      const mobileMetric = await active.locator('.pillar-float-card').boundingBox();
      await expect(active.locator('.branch-note')).toBeHidden();
      assert.ok(
        copy.y + copy.height <= mobileMetric.y && mobileMetric.width > 0,
        'Workflow description is separate from its metric',
      );
      await expect(active.locator('.pillar-copy p')).toHaveText(
        phoneWorkflows[index].example,
        {
          useInnerText: true,
        },
      );
      const bounds = await active.boundingBox();
      assert.ok(
        mobileMetric.x >= bounds.x - 1 &&
          mobileMetric.x + mobileMetric.width <= bounds.x + bounds.width + 1,
        'Mobile example fits the active panel',
      );
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await tabs.getByRole('tab').first().click();
    const rail = await tabs.boundingBox();
    assert.ok(rail.height < 75, 'Capability navigation stays in one compact row');
    await expect(page.locator('.branch-image')).toBeHidden();
    await expect(page.locator('.pillar-slide:visible .pillar-card-composition')).toBeVisible();
    await page
      .locator('#capabilities')
      .screenshot({ path: `/tmp/firstpass-branch-cards-${width}.png` });
  }
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
  for (const width of [1280, 390]) {
    await staticPage.setViewportSize({ width, height: 720 });
    await expect(staticPage.locator('.pillar-slide:visible h3')).toHaveText(
      (width < 801 ? phoneWorkflows : pillars).map((pillar) => pillar.title),
      { useInnerText: true },
    );
  }
  await staticPage.close();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: desktop and mobile selection, synchronized ribbon, opaque keyboard action, short viewport fit, readable static panels, and no runtime errors.',
  );
} finally {
  await browser.close();
}
