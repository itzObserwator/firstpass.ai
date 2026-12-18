import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const footer = page.locator('#contact');
  await expect(footer).toHaveAttribute('data-reveal-state', 'waiting');
  await footer.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 390, behavior: 'instant' }),
  );
  await expect(footer).toHaveAttribute('data-reveal-state', 'revealing');
  assert.equal(
    await footer
      .locator('.contact-reference-waves')
      .evaluate((el) => getComputedStyle(el).opacity),
    '1',
    'Waves stay visible during the text reveal',
  );
  await page.screenshot({ path: '/tmp/firstpass-footer-revealing.png' });
  await expect(footer).toHaveAttribute('data-reveal-state', 'ready');
  assert.ok(
    await footer
      .locator('.contact-reference-waves')
      .evaluate((el) => el.complete && el.naturalWidth > 0),
  );
  await expect(
    footer.locator('.contact-reference-column').getByRole('link', { name: 'Request a demo' }),
  ).toHaveAttribute('href', '/demo');
  await expect(
    footer
      .locator('.contact-reference-column')
      .getByRole('link', { name: 'firstpass ai', exact: true }),
  ).toHaveAttribute('href', '/platform');
  // Use the same eight destinations as desktop without importing TS into
  // the plain Node footer check.
  const navigation = () =>
    footer
      .locator('.site-footer nav a')
      .evaluateAll((links) =>
        links.map((link) => [link.textContent.trim(), link.getAttribute('href')]),
      );
  const desktopNavigation = await navigation();
  const landscape = footer.locator('.contact-reference-landscape');
  const terrain = footer.locator('.contact-reference-waves');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1050 });
    // Allow the upstream pinned reel to refresh after the viewport changes.
    await page.waitForTimeout(400);
    await landscape.evaluate((el) =>
      scrollTo({
        top: el.getBoundingClientRect().top + scrollY - innerHeight - 120,
        behavior: 'instant',
      }),
    );
    await expect(landscape).toHaveAttribute('data-reveal-state', 'waiting');
    assert.ok(
      (await terrain.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42)) >
        (await terrain.evaluate((el) => el.clientHeight)) * 0.7,
      'Waves wait below the clipped frame',
    );
    // Jumping to the document end must PLAY the entrance, never seek to its end.
    await page.evaluate(() =>
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect(landscape).toHaveAttribute('data-reveal-state', 'revealing');
    assert.ok(
      (await terrain.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42)) > 1,
      'Direct bottom navigation retains the image entrance',
    );
    const stoppedAt = await page.evaluate(() => scrollY);
    const headingSelector =
      width <= 800 ? '#contact .contact-reference-intro' : '.closing-reference-heading';
    if (width <= 800) {
      await expect(footer.locator('.contact-mobile-copy').first()).toBeVisible();
      await expect(footer.locator('a[href="/demo"]').first()).toHaveCSS('opacity', '1');
      await expect(footer.locator('a[href="/demo"]').first()).toHaveCSS('filter', 'none');
      await expect(footer.locator('.site-footer')).toHaveCSS('opacity', '1');
    }
    const headingBefore = await page
      .locator(headingSelector)
      .evaluate((el) =>
        [...el.children].map((c) => [
          c.className,
          c.getBoundingClientRect().height,
          getComputedStyle(c).minHeight,
        ]),
      );
    const early = Number(await landscape.getAttribute('data-reveal-progress'));
    await expect
      .poll(async () => Number(await landscape.getAttribute('data-reveal-progress')))
      .toBeGreaterThan(early + 0.12);
    await page.screenshot({ path: `/tmp/firstpass-wave-reveal-${width}.png` });
    await expect(landscape).toHaveAttribute('data-reveal-state', 'ready');
    const headingAfter = await page
      .locator(headingSelector)
      .evaluate((el) =>
        [...el.children].map((c) => [
          c.className,
          c.getBoundingClientRect().height,
          getComputedStyle(c).minHeight,
        ]),
      );
    assert.deepEqual(
      headingAfter,
      headingBefore,
      'Closing headline space stays stable during the foreground entrance',
    );
    assert.equal(
      await page.evaluate(() => scrollY),
      stoppedAt,
      `The foreground continues settling while scrolling is stopped at ${width}px`,
    );
    assert.ok(
      Math.abs(
        await terrain.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42),
      ) < 1,
      'Waves finish exactly at the bottom edge',
    );
    await landscape.evaluate((el) =>
      scrollTo({
        top: el.getBoundingClientRect().top + scrollY - innerHeight - 120,
        behavior: 'instant',
      }),
    );
    await expect(landscape).toHaveAttribute('data-reveal-state', 'waiting');
    await page.evaluate(() =>
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect(landscape).toHaveAttribute('data-reveal-state', 'revealing');
    await expect(landscape).toHaveAttribute('data-reveal-state', 'ready');
  }
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.evaluate(() =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  );
  // A pin refresh can change the document height between Playwright calls.
  // Compare both edges in one frame, then re-check after the desktop pin returns.
  const checkBottom = async () => {
    const gap = await landscape.evaluate((el) =>
      Math.abs(
        el.getBoundingClientRect().bottom + scrollY - document.documentElement.scrollHeight,
      ),
    );
    assert.ok(gap < 2, `Footer waves end at the page bottom (gap ${gap}px)`);
  };
  await checkBottom();
  await expect(page.locator('.pin-spacer')).toHaveCount(1);
  await checkBottom();
  assert.ok(
    await footer
      .locator('.site-footer')
      .evaluate(
        (el) =>
          el.getBoundingClientRect().bottom <=
          document.querySelector('.contact-reference-landscape').getBoundingClientRect().top,
      ),
    'All footer text is above the waves',
  );
  await page.screenshot({ path: '/tmp/firstpass-footer-desktop.png' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(footer).toHaveAttribute('data-reveal-state', 'waiting');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [390, 320, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await footer.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
    // Resizing from the pinned desktop scene schedules a ScrollTrigger refresh.
    // Assert the settled layout, while still failing persistent horizontal overflow.
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    const title = footer.locator('h2.contact-mobile-copy');
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS('opacity', '1');
    await expect(title).toHaveCSS('filter', 'none');
    await expect(footer.locator('h2.contact-wide-copy')).toBeHidden();
    const action = footer
      .locator('.contact-reference-column')
      .getByRole('link', { name: 'Request a demo' });
    await expect(action).toBeVisible();
    await expect(action).toHaveAttribute('href', '/demo');
    await expect(footer.locator('.contact-reference-column:visible')).toHaveCount(1);
    const footerLinks = footer.locator('.site-footer nav a');
    assert.deepEqual(
      await navigation(),
      desktopNavigation,
      'Mobile footer preserves all navigation labels and destinations',
    );
    for (const link of await footerLinks.all()) {
      const box = await link.boundingBox();
      assert.ok(box.height >= 44, 'Footer links retain mobile touch targets');
    }
    assert.equal(
      await footer
        .locator('.site-footer nav')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
      2,
      'Footer navigation has two aligned columns',
    );
    await page.evaluate(() =>
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    const gap = await footer
      .locator('.contact-reference-landscape')
      .evaluate(
        (el) =>
          document.documentElement.scrollHeight -
          (el.getBoundingClientRect().bottom + scrollY),
      );
    assert.ok(Math.abs(gap) < 2, 'Mobile image remains at page bottom');
    assert.ok(
      Math.abs(
        await terrain.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42),
      ) < 1,
      'Reduced motion shows the complete image without a transform',
    );
    await footer.screenshot({ path: `/tmp/firstpass-footer-${width}.png` });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: actual wave transforms at hidden/partial/full progress, bottom-jump entrance, settling without scrolling, replay, desktop reveal, immediate mobile contact text, bottom alignment, contact links, reduced motion, no browser errors.',
  );
} finally {
  await browser.close();
}
