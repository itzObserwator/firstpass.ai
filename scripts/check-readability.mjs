import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const checks = {
  '/': [
    ['.connected-section .readiness-lead', 16],
    ['.connected-section .trust-groups li', 16],
    ['.journey-column-heading p', 15],
    ['.pillar-copy p', 16],
    ['.ecosystem-description', 16],
    ['.ecosystem-caption', 16],
    ['.comparison-reference-description', 16],
    ['.pillar-metric-action', 14],
    ['.contact-reference-grid p', 16],
    ['.hospital-stop-name', 14],
  ],
  '/platform': [
    ['.essential-hero-description', 16],
    ['.capability-step p', 16],
    ['.connected-groups li', 16],
    ['.agent-panel p', 16],
    ['.journey-visual-card dd', 14],
  ],
  '/client-stories': [
    ['.essential-hero-description', 16],
    ['.story-frame blockquote', 18],
    ['.story-frame figcaption > div:last-child > div', 14],
  ],
  '/demo': [
    ['.essential-hero-description', 16],
    ['.essential-copy li', 16],
  ],
  '/security': [
    ['.essential-hero-description', 16],
    ['.essential-copy li', 16],
  ],
};
const luminance = (rgb) =>
  rgb
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) =>
  (Math.max(luminance(a), luminance(b)) + 0.05) /
  (Math.min(luminance(a), luminance(b)) + 0.05);
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [path, selectors] of Object.entries(checks)) {
      await page.goto(origin + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      if (path === '/' && width <= 800) {
        const sizes = [];
        for (const selector of [
          '#journey h2',
          '#capabilities h2',
          '#trust h2',
          '#ecosystem-title',
          '#why h2 .comparison-mobile-title',
          '#contact h2.contact-mobile-copy',
        ]) {
          const heading = page.locator(selector);
          await expect(heading).toBeVisible();
          sizes.push(
            await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
          );
        }
        assert.ok(
          Math.min(...sizes) >= 30 && Math.max(...sizes) - Math.min(...sizes) < 0.1,
          `Mobile section heading scale at ${width}px: ${sizes.join(', ')}`,
        );
        const stageTabs = page.getByRole('tablist', { name: 'Patient journey stages' });
        for (const tab of await stageTabs.getByRole('tab').all()) {
          await tab.click();
          assert.ok(
            await page
              .locator('.journey-column:visible .journey-metric-card')
              .evaluate(
                (el) =>
                  el.scrollHeight <= el.clientHeight + 1 &&
                  el.scrollWidth <= el.clientWidth + 1,
              ),
            'Mobile dashboard content fits its compact card',
          );
        }
        await stageTabs.getByRole('tab').first().click();
        await expect(page.locator('#trust .intelligence-label:visible')).toHaveCount(4);
        const diagramGap = await page.evaluate(
          () =>
            document.querySelector('#trust .trust-groups').getBoundingClientRect().top -
            Math.max(
              ...[...document.querySelectorAll('#trust .intelligence-label')].map(
                (el) => el.getBoundingClientRect().bottom,
              ),
            ),
        );
        assert.ok(diagramGap >= 12, 'Diagram labels retain space above the disclosures');
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${path} ${width}px document fits`,
      );
      for (const [selector, minimum] of [
        ...selectors,
        ['.site-footer nav a', 14],
        ['.site-header .nav-actions .button', 14],
      ]) {
        const items = await page.locator(selector).evaluateAll((els) =>
          els.map((e) => {
            const s = getComputedStyle(e);
            return {
              text: e.textContent.slice(0, 65),
              size: parseFloat(s.fontSize),
              line: parseFloat(s.lineHeight),
              weight: parseFloat(s.fontWeight),
              color: s.color,
            };
          }),
        );
        assert.ok(items.length, path + ': expected ' + selector);
        for (const item of items) {
          assert.ok(
            item.size >= minimum,
            `${path} ${width}px ${item.text}: ${item.size}px < ${minimum}px`,
          );
          assert.ok(
            item.line + 0.1 >= item.size * 1.35,
            `${path}: comfortable line height for ${item.text}`,
          );
          assert.ok(item.weight >= 400, `${path}: no thin body text`);
        }
      }
      const primary = page
        .locator(
          path === '/' ? '.connected-section .readiness-lead' : '.essential-hero-description',
        )
        .first();
      const color = await primary.evaluate((e) => getComputedStyle(e).color);
      const rgb = color
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number);
      assert.ok(
        contrast(rgb, [231, 233, 239]) >= 4.5,
        `${path}: primary text contrast on the light-grey palette`,
      );
      if (path === '/') {
        const [ink, backdrop] = await page
          .locator('.comparison-reference-description')
          .evaluate((el) =>
            [
              getComputedStyle(el).color,
              getComputedStyle(el.closest('#why')).backgroundColor,
            ].map((value) =>
              value
                .match(/[\d.]+/g)
                .slice(0, 3)
                .map(Number),
            ),
          );
        assert.ok(contrast(ink, backdrop) >= 4.5, 'Comparison introduction contrast');
        await expect(page.locator('.ecosystem-description')).toBeVisible();
      }
      if (path === '/' && width === 390) {
        // Reduced motion uses a plain visible container instead of waiting for a fade.
        await expect(page.locator('.architecture-heading')).toHaveCSS('opacity', '1');
        await page.locator('.architecture-capabilities').scrollIntoViewIfNeeded();
        await page
          .locator('.architecture-capabilities')
          .screenshot({ path: '/tmp/firstpass-readable-features-mobile.png' });
      }
    }
  }
  console.log(
    'Passed: meaningful copy at 16px+, secondary labels/controls at 14px+, generous line heights, visible reduced-motion copy, readable primary ink on grey, and no overflow on all five pages at five viewport widths.',
  );
} finally {
  await browser.close();
}
