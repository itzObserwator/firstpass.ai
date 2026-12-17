import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const widths = [320, 345, 360, 375, 390, 430, 768, 801, 900, 981, 1024, 1280, 1440];
const routes = ['/', '/platform', '/client-stories', '/security', '/demo'];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const face = await page.evaluate(() => ({
      family: getComputedStyle(document.querySelector('h1')).fontFamily,
      loaded: [...document.fonts].some(
        (f) => /Inter/i.test(f.family) && !/Fallback/.test(f.family) && f.status === 'loaded',
      ),
      preloads: document.querySelectorAll('link[rel=preload][as=font]').length,
    }));
    assert.match(face.family, /Inter/i);
    assert.ok(face.loaded && face.preloads === 1, route + JSON.stringify(face));
    await expect(page.locator('main#main')).toHaveAttribute('tabindex', '-1');
    if (route === '/platform')
      await expect(page.locator('.platform-sections a')).toHaveCount(6);
    if (route === '/')
      await expect(page.locator('[data-view="names"] .ecosystem-provider')).toHaveCount(8);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 375 ? 640 : 844 });
      const issues = await page.evaluate(async () => {
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth + 1)
          issues.push('Horizontal overflow');
        for (const a of document.querySelectorAll('a[href^="#"]')) {
          if (a.hash && !document.getElementById(a.hash.slice(1)))
            issues.push('Missing ' + a.hash);
        }
        for (const selector of [
          '.nav-shell a, .nav-shell button',
          '.platform-sections a',
          '.story-cover-sign, .story-cover-role',
          '.ecosystem-provider-name',
          '#footer-navigation a',
        ]) {
          const boxes = [];
          for (const el of document.querySelectorAll(selector)) {
            const box = el.getBoundingClientRect();
            if (!box.width || !box.height) continue;
            const label = el.innerText || el.getAttribute('aria-label');
            if (box.left < -1 || box.right > innerWidth + 1) issues.push(label + ' clipped');
            if (
              el.matches('.site-logo, .mobile-menu, .nav-actions a, .platform-sections a') &&
              Math.min(box.width, box.height) < 43.9
            )
              issues.push(label + ' small tap area ' + box.height);
            if (el.matches('.ecosystem-provider-name')) {
              const tile = el.parentElement.getBoundingClientRect();
              if (box.left < tile.left || box.right > tile.right)
                issues.push(label + ' outside its tile');
            }
            for (const [other, name] of boxes) {
              if (
                box.left < other.right - 1 &&
                box.right > other.left + 1 &&
                box.top < other.bottom - 1 &&
                box.bottom > other.top + 1
              )
                issues.push(label + ' overlaps ' + name);
            }
            boxes.push([box, label]);
          }
        }
        return issues;
      });
      if (issues.length) errors.push({ route, width, issues });
    }
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Explore workflows' }).click();
    await expect(page.locator('#journey')).toBeFocused();
    const gap = await page.evaluate(
      () =>
        document.querySelector('#journey').getBoundingClientRect().top -
        document.querySelector('header').getBoundingClientRect().bottom,
    );
    if (gap < -1 || gap > 1) errors.push({ width, gap });
    const disclosure = page.locator('.readiness-details summary').first();
    await disclosure.press('Enter');
    await expect(disclosure.locator('.when-open')).toBeVisible();
    await disclosure.press('Space');
    await expect(disclosure.locator('.when-closed')).toBeVisible();
  }
  // Check the animated desktop jump as well. Lenis already reads the
  // document's scroll padding, so a second header offset leaves a gap.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Explore workflows' }).press('Enter');
  await expect(page.locator('#journey')).toBeFocused();
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs(
          document.getElementById('journey').getBoundingClientRect().top -
            document.querySelector('header').getBoundingClientRect().bottom,
        ),
      ),
    )
    .toBeLessThanOrEqual(1);
  const fallback = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 568 },
  });
  await fallback.goto(base);
  await expect(fallback.locator('.ecosystem-provider-name').first()).toBeVisible();
  await fallback.getByRole('link', { name: 'Jump to navigation' }).click();
  await expect(fallback.locator('#footer-navigation a[href="/security"]')).toBeInViewport();
  assert.deepEqual(errors, []);
  console.log(
    'Passed 65 layouts across five pages, Inter preloading, navigation, cover labels, integration names, keyboard workflow links, disclosures and no-JS navigation.',
  );
} finally {
  await browser.close();
}
