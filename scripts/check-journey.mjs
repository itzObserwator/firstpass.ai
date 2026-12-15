import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(origin, { waitUntil: 'networkidle' });
  const chapter = page.locator('.journey-experience');
  await expect(chapter).toHaveClass(/is-connected/);
  const journeyTop = await page
    .locator('#journey')
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y - 180), journeyTop);
  await expect
    .poll(async () =>
      Number(
        await page
          .locator('.journey-glass')
          .last()
          .evaluate((el) => getComputedStyle(el).opacity),
      ),
    )
    .toBeGreaterThan(0.99);
  await page.screenshot({ path: '/tmp/firstpass-journey-reveal.png' });
  const [start, end] = await page.evaluate(() => [
    document.querySelector('.journey-grid').getBoundingClientRect().bottom +
      scrollY -
      innerHeight +
      55,
    document.querySelector('#capabilities').parentElement.getBoundingClientRect().top +
      scrollY -
      80,
  ]);
  let previous;
  for (const progress of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
    await page.evaluate((y) => scrollTo(0, y), start + (end - start) * progress);
    await expect
      .poll(async () =>
        Math.abs(Number(await chapter.getAttribute('data-handoff')) - progress),
      )
      .toBeLessThan(0.025);
    const surface = page.locator('.journey-shared-surface');
    await expect(surface).toHaveCSS('visibility', 'visible');
    await expect(surface.locator('.journey-surface-metric')).toBeHidden();
    await expect(
      page.locator('.pillar-surface-destination .journey-surface-metric'),
    ).toHaveCSS('opacity', '0');
    const box = await surface.boundingBox();
    assert.ok(
      box.y > 70 && box.y + box.height < 1100,
      'The middle background remains in view while the cards scroll away',
    );
    if (previous)
      assert.ok(
        Math.abs(box.y - previous.y) < 100,
        'No abrupt jump during the shared-surface handoff',
      );
    previous = box;
    if (progress === 0.6)
      await page.screenshot({ path: '/tmp/firstpass-journey-transfer.png' });
  }
  await page.evaluate((y) => scrollTo(0, y + 4), end);
  await expect(chapter).toHaveAttribute('data-handoff', '1.000');
  await expect(page.locator('.journey-shared-surface')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.pillar-surface-destination')).toHaveCSS('visibility', 'visible');
  await expect(chapter).toHaveClass(/is-surface-settled/);
  await expect(page.locator('.pillar-surface-destination .journey-surface-metric')).toHaveCSS(
    'opacity',
    '1',
  );
  await page.screenshot({ path: '/tmp/firstpass-journey-arrived.png' });
  await page.evaluate((y) => scrollTo(0, y), start + (end - start) * 0.5);
  await expect
    .poll(async () => Number(await chapter.getAttribute('data-handoff')))
    .toBeLessThan(0.55);
  await expect(page.locator('.journey-shared-surface')).toHaveCSS('visibility', 'visible');
  await expect(chapter).not.toHaveClass(/is-surface-settled/);
  await expect(page.locator('.journey-shared-surface .journey-surface-metric')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(chapter).not.toHaveClass(/is-connected/);
  await expect(page.locator('.journey-shared-surface')).toBeHidden();
  for (const card of await page.locator('.journey-glass').all())
    await expect(card).toHaveCSS('opacity', '1');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(
        async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        { message: `No overflow at ${width}px after responsive layout settles` },
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#journey').screenshot({ path: '/tmp/firstpass-journey-mobile.png' });
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await touch.newPage();
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(origin, { waitUntil: 'networkidle' });
  const tabs = mobile
    .getByRole('tablist', { name: 'Patient journey stages' })
    .getByRole('tab');
  const activeCard = mobile.locator('.journey-column[data-state="active"] .journey-glass');
  // Scroll with the real touch input path, then sample the visible card as it enters.
  const client = await touch.newCDPSession(mobile);
  const target = await mobile
    .locator('.journey-tone-0 .journey-art')
    .evaluate((el) => el.getBoundingClientRect().top + scrollY - 280);
  await mobile.evaluate((y) => scrollTo(0, y - 450), target);
  await client.send('Input.synthesizeScrollGesture', {
    x: 195,
    y: 650,
    yDistance: -450,
    speed: 900,
    gestureSourceType: 'touch',
  });
  await expect(activeCard).toHaveCSS('opacity', '1');
  for (const width of [320, 390, 768]) {
    await mobile.setViewportSize({ width, height: 1000 });
    await mobile
      .locator('.journey-grid')
      .evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 100));
    await tabs.nth(0).click();
    await expect(activeCard).toHaveCSS('opacity', '1');
    for (const index of [1, 2, 0]) {
      await tabs.nth(index).click();
      await expect
        .poll(
          () =>
            activeCard.evaluate(
              (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
            ),
          { message: `Selected card visibly rises at ${width}px` },
        )
        .toBeGreaterThan(1);
      await expect(activeCard).toHaveCSS('opacity', '1');
      await expect
        .poll(() =>
          activeCard.evaluate((el) =>
            Math.abs(new DOMMatrixReadOnly(getComputedStyle(el).transform).m42),
          ),
        )
        .toBeLessThan(0.1);
      const chart = activeCard
        .locator(
          '.journey-preparation-track > div, .journey-completion-rail > span, .journey-feedback-network',
        )
        .first();
      await expect
        .poll(() =>
          chart.evaluate((el) => {
            const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
            return Math.min(matrix.m11, matrix.m22);
          }),
        )
        .toBeGreaterThan(0.999);
      await expect(activeCard.locator('.sample-disclosure')).toHaveText('Illustrative sample');
      assert.ok(
        await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      );
    }
    // Keyboard selection also replays the card; reduced motion clears all transforms.
    await tabs.nth(0).focus();
    await mobile.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(activeCard).toHaveCSS('opacity', '1');
    const bridge = mobile.locator('.journey-experience');
    await expect(bridge).toHaveClass(/is-mobile-connected/);
    const [transferStart, transferEnd] = await mobile.evaluate(() => [
      document
        .querySelector('.journey-column[data-state="active"] .journey-art')
        .getBoundingClientRect().bottom +
        scrollY -
        innerHeight +
        40,
      document.querySelector('.journey-mobile-arrival').getBoundingClientRect().top +
        scrollY -
        120,
    ]);
    const travelling = mobile.locator('.journey-shared-surface');
    const arrivedCard = mobile.locator('.journey-mobile-destination');
    async function seekTransfer(progress) {
      await mobile.evaluate(
        (y) => scrollTo(0, y),
        transferStart + (transferEnd - transferStart) * progress,
      );
      await expect
        .poll(async () =>
          Math.abs(Number(await bridge.getAttribute('data-mobile-handoff')) - progress),
        )
        .toBeLessThan(0.006);
    }
    let previousGlassBottom;
    for (const progress of [0.05, 0.25, 0.5, 0.75, 0.95]) {
      await seekTransfer(progress);
      await expect(travelling).toHaveCSS('visibility', 'visible');
      await expect(arrivedCard).toHaveCSS('visibility', 'hidden');
      const rect = await travelling.boundingBox();
      assert.ok(
        rect.y >= 0 && rect.y + rect.height < 1005,
        `Travelling plate stays visible at ${width}px`,
      );
      const glassBottom = await activeCard.evaluate((el) => el.getBoundingClientRect().bottom);
      if (previousGlassBottom !== undefined)
        assert.ok(
          glassBottom < previousGlassBottom,
          'The metric UI scrolls away while its background travels',
        );
      previousGlassBottom = glassBottom;
      const portrait = await travelling.evaluate((el) =>
        Number(getComputedStyle(el, '::before').opacity),
      );
      assert.ok(
        Math.abs(portrait - Math.max(0, (progress - 0.5) * 2)) < 0.025,
        'Portrait crossfade follows scroll progress',
      );
      if (width === 390 && progress === 0.75)
        await mobile.screenshot({ path: '/tmp/firstpass-mobile-handoff-midpoint.png' });
    }
    await seekTransfer(1);
    await expect(arrivedCard).toHaveCSS('visibility', 'visible');
    await expect(travelling).toHaveCSS('visibility', 'hidden');
    assert.ok(
      await arrivedCard.evaluate((el) =>
        getComputedStyle(el, '::before').backgroundImage.includes(
          'patient-signal-portrait-v2.webp',
        ),
      ),
    );
    const resting = await arrivedCard.boundingBox();
    assert.ok(
      Math.abs(resting.y - 120) < 2,
      'The human card lands at its measured destination',
    );
    if (width === 390)
      await mobile.screenshot({ path: '/tmp/firstpass-mobile-handoff-arrived.png' });
    await seekTransfer(0.4);
    await expect(travelling).toHaveCSS('visibility', 'visible');
    await expect(arrivedCard).toHaveCSS('visibility', 'hidden');
    await client.send('Input.synthesizeScrollGesture', {
      x: Math.min(195, width / 2),
      y: 650,
      yDistance: -100,
      speed: 600,
      gestureSourceType: 'touch',
    });
    await expect
      .poll(async () => Number(await bridge.getAttribute('data-mobile-handoff')))
      .toBeGreaterThan(0.45);
    await client.send('Input.synthesizeScrollGesture', {
      x: Math.min(195, width / 2),
      y: 650,
      yDistance: 100,
      speed: 600,
      gestureSourceType: 'touch',
    });
    await expect
      .poll(async () => Number(await bridge.getAttribute('data-mobile-handoff')))
      .toBeLessThan(0.45);
    await seekTransfer(0);
    await expect(travelling).toHaveCSS('visibility', 'hidden');
    await expect(mobile.locator('.journey-tone-1 .journey-art-background')).toHaveCSS(
      'visibility',
      'visible',
    );
  }
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  await expect(mobile.locator('.journey-mobile-arrival')).toBeHidden();
  await expect(mobile.locator('.journey-shared-surface')).toBeHidden();
  for (const index of [0, 1, 2]) {
    await tabs.nth(index).click();
    await expect(activeCard).toHaveCSS('opacity', '1');
    await expect(activeCard).toHaveCSS('transform', 'none');
  }
  await touch.close();
  assert.deepEqual(errors, [], 'No runtime or hydration errors');
  console.log(
    'Passed: staged reveal, continuous background handoff, resting surface, reverse scrolling, live reduced motion, responsive layouts, mobile tab replay/chart animation at 320/390/768px, touch entry, full mobile plate-to-portrait handoff and reversal, keyboard access, reduced motion, and clean hydration.',
  );
} finally {
  await browser.close();
}
