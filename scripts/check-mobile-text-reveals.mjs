import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

// Inspect actual painted text, including its ancestors. A child can report
// opacity:1 even when its parent is in a paused, invisible animation.
const copy = [
  '#hero-title',
  '.hospital-intro',
  '#journey h2',
  '.journey-mobile-tabs [role="tab"]',
  '.journey-column[data-state="active"] .journey-column-heading h3',
  '.journey-column[data-state="active"] .journey-column-heading p',
  '#capabilities h2',
  '.pillar-slide[data-state="active"] .pillar-copy h3',
  '.pillar-slide[data-state="active"] .pillar-copy p',
  '#trust h2',
  '#trust .intelligence-label',
  '#trust .readiness-card-heading h3',
  '#integrations h2 .phone-connection-copy',
  '#integrations .ecosystem-description .phone-connection-copy',
  '#why h2 .comparison-mobile-title',
  '#contact h2.contact-mobile-copy',
  '#contact p.contact-mobile-copy',
  '#contact .contact-reference-column a[href="/demo"]',
];
async function checkCopy(page, selectors, context) {
  const issues = await page.evaluate((selectors) => {
    const failures = [];
    for (const selector of selectors) {
      const targets = document.querySelectorAll(selector);
      if (!targets.length) failures.push(selector + ' missing');
      for (const target of targets) {
        const rect = target.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2 || !target.innerText.trim()) {
          failures.push(selector + ' empty or collapsed');
        }
        for (let el = target; el; el = el.parentElement) {
          const s = getComputedStyle(el);
          if (
            s.visibility !== 'visible' ||
            Number(s.opacity) < 0.99 ||
            s.clipPath === 'inset(50%)' ||
            /blur\((?!0px\))/.test(s.filter)
          ) {
            failures.push(
              selector +
                ' obscured by ' +
                el.className +
                ': ' +
                [s.visibility, s.opacity, s.filter, s.clipPath],
            );
            break;
          }
        }
      }
    }
    if (document.documentElement.scrollWidth > innerWidth + 1)
      failures.push('horizontal overflow');
    return failures;
  }, selectors);
  assert.deepEqual(issues, [], context);
}
try {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [412, 915],
    [440, 956],
    [768, 1000],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'no-preference',
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin, { waitUntil: 'networkidle' });
    await expect(page.locator('.closing-showcase')).toBeHidden();
    await expect(page.locator('#contact h2:visible')).toHaveCount(1);
    await expect(page.locator('#trust .intelligence-label:visible')).toHaveCount(4);
    await expect(page.locator('#trust summary')).toHaveCount(3);
    await checkCopy(page, copy, width + 'px before scroll');
    // Stop at the former reveal thresholds in both directions. Check on the
    // first frames of entry instead of polling until a delayed fade finishes.
    const stops = ['#journey', '#capabilities', '#trust', '#integrations', '#why', '#contact'];
    for (const selector of [...stops, ...stops.slice(0, -1).reverse()]) {
      await page.locator(selector).evaluate(async (el) => {
        scrollTo({
          top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.55,
          behavior: 'instant',
        });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      });
      await checkCopy(page, copy, width + 'px entering ' + selector);
    }
    const tabs = page
      .getByRole('tablist', { name: 'Patient journey stages' })
      .getByRole('tab');
    await expect(tabs).toHaveCount(3);
    for (const tab of await tabs.all()) {
      await tab.tap();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await checkCopy(page, copy, width + 'px on stage selection');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    await checkCopy(page, copy, width + 'px after reduced motion enabled');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await checkCopy(page, copy, width + 'px after reduced motion disabled');
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    await expect(page.locator('.architecture-heading h2')).toHaveCSS('opacity', '1');
    await page.setViewportSize({ width, height });
    await expect(page.locator('.hospital-hero')).toHaveAttribute('data-scroll-mode', 'manual');
    await expect(page.locator('#trust .intelligence-label:visible')).toHaveCount(4);
    await checkCopy(page, copy, width + 'px after returning from desktop');
    await page.close();
  }
  for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, ...options });
    await page.goto(origin, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    // Without JavaScript all panels are shown and the inert tab buttons are omitted.
    await checkCopy(
      page,
      copy.filter((s) => !s.includes('journey-mobile-tabs')),
      JSON.stringify(options),
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed immediate homepage text visibility through forward and reverse scroll, touch, motion changes and resize at 320/390/412/440/768px, plus 390px static fallbacks.',
  );
} finally {
  await browser.close();
}
