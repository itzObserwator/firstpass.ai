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
  const client = await touch.newCDPSession(mobile);
  const capabilities = mobile
    .getByRole('tablist', { name: 'Platform capabilities', exact: true })
    .getByRole('tab');
  const activePillar = mobile.locator('.pillar-slide[data-state="active"]');
  const heading = mobile.locator('#capabilities h2');
  const frames = () =>
    mobile.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );

  async function checkStage(index) {
    const tab = tabs.nth(index);
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(mobile.locator('.journey-column:visible')).toHaveCount(1);
    await expect(activeCard).toHaveAttribute(
      'aria-label',
      (await tab.innerText()).trim() + ' metrics preview',
      { ignoreCase: true },
    );
    const result = await activeCard.evaluate(async (card) => {
      const frame = () => {
        const style = getComputedStyle(card);
        const rect = card.getBoundingClientRect();
        return {
          y: rect.top,
          opacity: style.opacity,
          visibility: style.visibility,
          width: rect.width,
          height: rect.height,
          overflow: Math.max(
            card.scrollHeight - card.clientHeight,
            card.scrollWidth - card.clientWidth,
          ),
        };
      };
      const first = frame();
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      return [first, frame()];
    });
    for (const frame of result) {
      assert.equal(frame.opacity, '1', 'Selected dashboard must be readable immediately');
      assert.equal(frame.visibility, 'visible');
      assert.ok(
        frame.width >= 200 && frame.height >= 130 && frame.overflow <= 1,
        JSON.stringify(frame),
      );
    }
    assert.ok(
      Math.abs(result[1].y - result[0].y) < 2,
      'Selected dashboard stays in place after touch',
    );
    const chart = activeCard
      .locator(
        [
          '.journey-preparation-track > div',
          '.journey-completion-rail > span',
          '.journey-feedback-network',
        ][index],
      )
      .first();
    await expect(chart).toBeVisible();
    const scale = await chart.evaluate((el) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return Math.min(matrix.m11, matrix.m22);
    });
    assert.ok(scale > 0.999, 'No incomplete chart while the page is at rest');
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }

  await expect(tabs).toHaveCount(3);
  await expect(capabilities).toHaveCount(5);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [412, 915],
    [440, 956],
    [768, 1000],
  ]) {
    await mobile.setViewportSize({ width, height });
    await frames();
    await mobile
      .locator('.journey-grid')
      .evaluate((el) =>
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 110, behavior: 'instant' }),
      );
    await frames();
    for (const index of [0, 1, 2, 0]) {
      const tab = tabs.nth(index);
      const box = await tab.boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44, 'Usable patient stage touch target');
      await tab.tap();
      await checkStage(index);
      assert.ok(
        Math.abs((await tab.boundingBox()).y - box.y) < 2,
        'Selecting a stage must not scroll the page',
      );
    }
    await tabs.nth(0).focus();
    await mobile.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await checkStage(1);
    await expect(mobile.locator('.journey-shared-surface')).toBeHidden();
    await expect(mobile.locator('.journey-experience')).not.toHaveClass(/is-mobile-connected/);
    await expect(mobile.locator('#capabilities')).not.toHaveClass(/is-mobile-reel/);
    await expect(mobile.locator('.journey-experience .pin-spacer')).toHaveCount(0);

    // Stop between sections, then swipe across the boundary and back. Each
    // visible panel must travel by exactly the native scroll distance.
    await activeCard.evaluate((card) =>
      scrollTo({
        top: card.getBoundingClientRect().bottom + scrollY - innerHeight * 0.4,
        behavior: 'instant',
      }),
    );
    await frames();
    const geometry = () =>
      mobile.evaluate(() => ({
        scroll: scrollY,
        card: document
          .querySelector('.journey-column[data-state="active"] .journey-glass')
          .getBoundingClientRect().bottom,
        title: document.querySelector('#capabilities h2').getBoundingClientRect().top,
      }));
    const start = await geometry();
    assert.ok(
      start.title >= start.card && start.title - start.card <= 180,
      `No overlap or blank transition at ${width}px: ${JSON.stringify(start)}`,
    );
    await expect(activeCard).toBeInViewport();
    await expect(heading).toBeInViewport();
    if (width === 390)
      await mobile.screenshot({ path: '/tmp/firstpass-mobile-journey-boundary.png' });
    for (const distance of [-110, 110]) {
      const before = await geometry();
      await client.send('Input.synthesizeScrollGesture', {
        x: Math.round(width * 0.5),
        y: Math.round(height * 0.58),
        yDistance: distance,
        speed: 600,
        gestureSourceType: 'touch',
      });
      await expect
        .poll(async () => (before.scroll - (await geometry()).scroll) * Math.sign(distance))
        .toBeGreaterThan(55);
      await frames();
      const after = await geometry();
      for (const key of ['card', 'title']) {
        assert.ok(
          Math.abs(after[key] + after.scroll - before[key] - before.scroll) < 2,
          `Native scroll carries ${key} with the page at ${width}px`,
        );
      }
      await expect(activeCard).toHaveCSS('opacity', '1');
      await expect(activeCard).toHaveCSS('visibility', 'visible');
      await expect(heading).toHaveCSS('opacity', '1');
      await expect(activePillar.locator('.pillar-copy')).toBeVisible();
      await expect(activePillar.locator('.pillar-metric-action')).toBeVisible();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    }
  }
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  await expect(mobile.locator('.journey-shared-surface')).toBeHidden();
  for (const tab of await capabilities.all()) {
    await tab.tap();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(mobile.locator('.pillar-slide:visible')).toHaveCount(1);
    const panel = activePillar.locator('.pillar-card-composition');
    await expect(panel).toBeVisible();
    assert.ok(
      (await panel.boundingBox()).width > 200,
      'Phone card keeps a legible composition width',
    );
    await expect(activePillar.locator('.pillar-copy h3')).toBeVisible();
    await expect(activePillar.locator('.pillar-copy p')).toBeVisible();
    await expect(activePillar.locator('.pillar-metric-action')).toBeVisible();
  }
  for (const index of [0, 1, 2]) {
    await tabs.nth(index).tap();
    await checkStage(index);
    await expect(activeCard).toHaveCSS('transform', 'none');
  }
  await touch.close();
  assert.deepEqual(errors, [], 'No runtime or hydration errors');
  console.log(
    'Passed desktop reveal and reversible handoff, immediate phone dashboards, stable tab selection, keyboard, forward/reverse touch scrolling at 320/390/412/440/768px, reduced motion and clean hydration.',
  );
} finally {
  await browser.close();
}
