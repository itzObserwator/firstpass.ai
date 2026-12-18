import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const portrait = [
  [320, 568],
  [360, 640],
  [360, 800],
  [375, 667],
  [375, 812],
  [390, 844],
  [393, 852],
  [412, 915],
  [414, 896],
  [430, 932],
  [440, 956],
];
const screens = [...portrait, ...portrait.map(([w, h]) => [h, w]), [800, 390], [801, 390]];
const routes = [
  '/',
  '/platform',
  '/client-stories',
  '/security',
  '/demo',
  '/demo?topic=payments',
  '/demo?topic=integrations',
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of routes) {
    await page.goto(origin + route, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (route.includes('payments'))
      await expect(page.getByLabel('Demo focus')).toHaveValue('Copay collection by text link');
    if (route.includes('integrations'))
      await expect(page.getByLabel('Demo topic')).toHaveValue('Integration Assessment');
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      // Chromium updates the visual viewport and small viewport units on a
      // later frame when rotating a touch context. Measure the new layout.
      await page.waitForFunction(
        ([w, h]) => innerWidth === w && innerHeight === h,
        [width, height],
        { timeout: 3000 },
      );
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const failures = await page.evaluate(() => {
        const failures = [];
        const doc = document.documentElement;
        if (doc.scrollWidth > innerWidth + 1) failures.push('page width');
        for (const control of document.querySelectorAll(
          'h1, .site-header a, .site-header button, form input, form textarea, form select, form button',
        )) {
          const r = control.getBoundingClientRect();
          if (r.width && (r.left < -1 || r.right > innerWidth + 1))
            failures.push([control.id || control.className, r.left, r.right].join(' '));
        }
        const demo = document
          .querySelector('.site-header .nav-actions a')
          ?.getBoundingClientRect();
        if (!demo || demo.height < 44 || demo.top < 0 || demo.bottom > innerHeight)
          failures.push('header demo button ' + JSON.stringify(demo));
        const intro = document.querySelector('.hospital-intro');
        if (intro) {
          const title = document.querySelector('#hero-title');
          const top = title.getBoundingClientRect();
          // Measure the painted text. In a small landscape viewport Chrome can
          // round a 25px line box to 26px, even for a single line of text.
          const lines = [...title.querySelectorAll(':scope > span')];
          if (lines.length !== 2) failures.push('missing hero title line');
          for (const line of lines) {
            const range = document.createRange();
            range.selectNodeContents(line);
            const rects = [...range.getClientRects()].filter((r) => r.width && r.height);
            const box = line.getBoundingClientRect();
            if (
              !rects.length ||
              rects.some(
                (r) =>
                  r.top >= box.top + box.height / 2 || r.left < -1 || r.right > innerWidth + 1,
              )
            )
              failures.push('clipped or wrapped hero title: ' + line.textContent);
          }
          const copy = intro.getBoundingClientRect();
          const caption = document.querySelector('.hospital-caption').getBoundingClientRect();
          if (innerHeight > 370 && !copy.height) failures.push('missing hospital summary');
          if (Math.max(top.bottom, copy.bottom) > caption.top)
            failures.push('overlapping hero text');
          for (const tab of document.querySelectorAll('.hospital-stops button')) {
            const r = tab.getBoundingClientRect();
            const label = tab.querySelector('.hospital-stop-name').getBoundingClientRect();
            if (label.left < r.left || label.right > r.right)
              failures.push(tab.textContent.trim() + ' outside room control');
            if (r.bottom > innerHeight + 1 || r.height < 44)
              failures.push([tab.textContent.trim(), r.top, r.bottom, r.height].join(' '));
          }
        }
        return failures;
      });
      assert.deepEqual(
        failures,
        [],
        `${route} at ${width} × ${height} — ${failures.join(', ')}`,
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    `Passed ${routes.length * screens.length} reduced-motion mobile layouts including the payment and integration demo forms.`,
  );
} finally {
  await browser.close();
}
