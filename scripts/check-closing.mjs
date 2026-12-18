import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { buyerJourney } from '../content/buyer-journey.ts';
import { closing, dashboard } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const root = page.locator('.closing-showcase');
  await expect(root).toHaveAttribute('data-reveal-state', 'waiting');
  await page
    .locator('#demo')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await expect(root).toHaveAttribute('data-reveal-state', 'revealing');
  await page.waitForTimeout(250);
  assert.ok(
    (await root.locator('.closing-nature-first').boundingBox()).width < 1,
    'Heading starts revealing before the first capsule expands',
  );
  await expect
    .poll(async () => (await root.locator('.closing-nature-first').boundingBox()).width, {
      timeout: 1400,
      intervals: [40],
    })
    .toBeGreaterThan(20);
  const firstWidth = (await root.locator('.closing-nature-first').boundingBox()).width;
  const secondWidth = (await root.locator('.closing-nature-second').boundingBox()).width;
  assert.ok(firstWidth > secondWidth + 5, 'Nature capsules expand in sequence');
  await page.screenshot({ path: '/tmp/firstpass-closing-reveal.png' });
  await expect(root).toHaveAttribute('data-reveal-state', 'ready');
  await expect(root.getByRole('heading', { name: closing.title, exact: true })).toBeVisible();
  await expect(root.locator('.closing-reference-description')).toHaveText(buyerJourney.demo);
  await expect(root.locator('.closing-reference-ending')).toHaveText(buyerJourney.review);
  await expect(page.locator('.future-section')).toHaveCount(0);
  await expect(root.getByRole('link', { name: 'Request a demo' })).toHaveAttribute(
    'href',
    '/demo',
  );
  await expect(root.getByRole('link', { name: 'Explore the platform' })).toHaveAttribute(
    'href',
    '/platform',
  );
  assert.deepEqual(
    await root.locator('.closing-reference-feed article h3').allTextContents(),
    dashboard.feed.slice(0, 4).map((row) => row[0]),
  );
  assert.deepEqual(
    await root.locator('.closing-reference-feed article p').allTextContents(),
    dashboard.feed.slice(0, 4).map((row) => row[1]),
  );
  await page.screenshot({ path: '/tmp/firstpass-closing-desktop.png' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(root).toHaveAttribute('data-reveal-state', 'waiting');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page
    .locator('#demo')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await page.waitForTimeout(400);
  assert.ok(
    (await root.locator('.closing-nature-first').boundingBox()).width > 140,
    'Reduced motion shows full capsules immediately',
  );
  assert.equal(
    await root
      .locator('.closing-word')
      .first()
      .evaluate((el) => getComputedStyle(el).filter),
    'none',
  );
  for (const [width, height, reducedMotion, anchor] of [
    [390, 844, 'no-preference', '#demo'],
    [320, 568, 'no-preference', '#contact'],
    [390, 844, 'reduce', '#contact'],
    [320, 568, 'reduce', '#demo'],
    [768, 1024, 'reduce', '#contact'],
  ]) {
    const mobile = await browser.newPage({
      viewport: { width, height },
      reducedMotion,
      isMobile: true,
      hasTouch: true,
    });
    mobile.on('pageerror', (e) => errors.push(e.message));
    const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
    await mobile.goto(new URL(anchor, origin).toString(), { waitUntil: 'networkidle' });
    const closingSection = mobile.locator('#demo');
    const invite = closingSection.locator('.contact-reference-grid');
    const heading = invite.getByRole('heading', { name: 'See Firstpass in action' });
    const action = invite.getByRole('link', { name: 'Request a demo' });
    await expect(closingSection.locator('.closing-showcase')).toBeHidden();
    await expect(closingSection.getByRole('heading')).toHaveCount(1);
    await expect(invite.getByRole('link')).toHaveCount(1);
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(action).toBeInViewport({ ratio: 1 });
    await expect(action).toHaveAttribute('href', '/demo');
    await expect(invite.locator('p.contact-mobile-copy')).toContainText(
      'scheduling, intake and follow-up',
    );
    await expect(invite.locator('.contact-reference-column:visible p')).toContainText(
      'name and work email',
    );
    const geometry = await invite.evaluate((el) => {
      const box = (selector) => el.querySelector(selector).getBoundingClientRect();
      const title = box('h2.contact-mobile-copy');
      const copy = box('p.contact-mobile-copy');
      const button = box('a[href="/demo"]');
      const note = box('.contact-reference-column p');
      return {
        ordered:
          title.bottom <= copy.top && copy.bottom <= button.top && button.bottom <= note.top,
        belowHeader:
          title.top >=
          document.querySelector('.site-header').getBoundingClientRect().bottom - 1,
        buttonHeight: button.height,
        fits: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    assert.ok(geometry.fits, 'No horizontal overflow at ' + width);
    assert.ok(geometry.belowHeader, anchor + ' clears the site header at ' + width);
    assert.ok(geometry.ordered, 'The demo message, button and form note do not overlap');
    assert.ok(geometry.buttonHeight >= 48, 'The main demo action is easy to tap');
    if (width === 390 && reducedMotion === 'no-preference')
      await closingSection.screenshot({ path: '/tmp/firstpass-closing-mobile.png' });
    await action.focus();
    await mobile.keyboard.press('Tab');
    await expect(closingSection.locator('.site-footer .site-logo')).toBeFocused();
    await mobile.keyboard.press('Tab');
    await expect(closingSection.locator('.site-footer nav a').first()).toBeFocused();
    await mobile.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: timed word reveal, sequential image expansion, full source message and activity, source CTA links, replay, reduced motion, both mobile anchors, a single mobile demo action and keyboard navigation.',
  );
} finally {
  await browser.close();
}
