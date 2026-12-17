import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
async function seek(page, locator, fraction = 0.65) {
  await locator.evaluate(
    (el, at) =>
      scrollTo({
        top: el.getBoundingClientRect().top + scrollY - innerHeight * at,
        behavior: 'instant',
      }),
    fraction,
  );
}
try {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1000],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin, { waitUntil: 'networkidle' });
    await expect(page.locator('.hospital-opening [data-reveal]')).toHaveAttribute(
      'data-text-reveal',
      'ready',
    );
    await expect(page.locator('.intelligence-architecture')).toBeAttached();
    const heading = page.locator('.architecture-heading');
    await expect(heading).toHaveAttribute('data-text-reveal', 'waiting');
    await expect(heading.locator('h2')).toHaveCSS('opacity', '0');
    const journeyHeading = page.locator('#journey .section-heading');
    const journeyTabs = page.getByRole('tablist', { name: 'Patient journey stages' });
    await expect(journeyHeading).toHaveAttribute('data-text-reveal', 'waiting');
    await expect(journeyTabs).toHaveAttribute('data-reveal-state', 'waiting');
    await seek(page, journeyTabs, 0.6);
    await expect(journeyHeading).toHaveAttribute('data-text-reveal', 'revealing');
    await expect(journeyHeading).toHaveAttribute('data-text-reveal', 'ready');
    await expect(journeyTabs).toHaveAttribute('data-reveal-state', 'ready');
    for (const tab of await journeyTabs.getByRole('tab').all()) {
      await expect(tab).toHaveCSS('opacity', '1');
      await tab.click();
      await expect(
        page.locator('.journey-column[data-state="active"] .journey-column-heading'),
      ).toHaveAttribute('data-text-reveal', 'ready');
    }
    const anchor = page.locator('.intelligence-reveal-anchor');
    await seek(page, anchor, 0.75);
    await expect(heading).toHaveAttribute('data-text-reveal', 'waiting');
    await seek(page, anchor, 0.6);
    await expect(heading).toHaveAttribute('data-text-reveal', 'revealing');
    assert.ok(
      await heading
        .locator('h2')
        .evaluate((el) => el.getAnimations().some((a) => a.playState === 'running')),
      'The title is animating while the diagram begins its reveal',
    );
    await expect
      .poll(async () =>
        Number(
          await page.locator('.intelligence-architecture').getAttribute('data-entry-progress'),
        ),
      )
      .toBeGreaterThan(0);
    await expect(heading).toHaveAttribute('data-text-reveal', 'ready');
    await expect(heading.locator('h2')).toHaveCSS('opacity', '1');
    assert.equal(
      await heading.locator('h2').evaluate((el) => el.getAnimations().length),
      0,
      'Completed text animations release their rendering layers',
    );
    for (const selector of [
      '.intelligence-mobile-description',
      '.readiness-heading',
      '.readiness-card:nth-child(1)',
      '.readiness-card:nth-child(2)',
      '.readiness-card:nth-child(3)',
    ]) {
      const target = page.locator(selector);
      await seek(page, target);
      await expect(target).toHaveAttribute('data-text-reveal', 'ready');
      for (const text of await target.locator('h3,p').all())
        await expect(text).toHaveCSS('opacity', '1');
    }
    // Existing bespoke text reveals remain active in the remaining sections.
    await seek(page, page.locator('#integrations'), 0.15);
    await expect(page.locator('.ecosystem-title-line > span').first()).toHaveCSS(
      'opacity',
      '1',
    );
    await seek(page, page.locator('#why'), 0.03);
    await expect(page.locator('.comparison-title-line > span').first()).toHaveCSS(
      'opacity',
      '1',
    );
    await seek(page, page.locator('.closing-showcase'), 0.5);
    await expect(page.locator('.closing-showcase')).toHaveAttribute(
      'data-reveal-state',
      'ready',
    );
    await seek(page, page.locator('.contact-reference'), 0.5);
    await expect(page.locator('.contact-reference')).toHaveAttribute(
      'data-reveal-state',
      'ready',
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'No text-reveal overflow',
    );

    await page.goto(origin, { waitUntil: 'networkidle' });
    await expect(heading).toHaveAttribute('data-text-reveal', 'waiting');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    await expect(heading.locator('h2')).toHaveCSS('opacity', '1');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(heading).toHaveAttribute('data-text-reveal', 'waiting');
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    await expect(heading.locator('h2')).toHaveCSS('opacity', '1');
    await page.close();
  }
  for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, ...options });
    await page.goto(origin, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-text-reveal]')).toHaveCount(0);
    await expect(page.locator('#hero-title')).toHaveCSS('opacity', '1');
    await expect(page.locator('.architecture-heading h2')).toHaveCSS('opacity', '1');
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: mobile hero, journey and readiness text reveals; title/diagram synchronization; existing integration/comparison/closing/contact text sequences; responsive cleanup; reduced-motion and no-JavaScript readability at 320/390/768px.',
  );
} finally {
  await browser.close();
}
