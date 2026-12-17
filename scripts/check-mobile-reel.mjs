import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { pillars } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
try {
  for (const [width, height] of [
    [320, 568],
    [390, 664],
    [390, 844],
    [768, 1000],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
      waitUntil: 'networkidle',
    });
    const reel = page.locator('#capabilities');
    await expect(reel).toHaveClass(/is-mobile-reel/);
    await expect(reel.locator('.capability-tab-rail')).toBeHidden();
    const range = await reel.locator('.branch-scene').evaluate((scene) => {
      const spacer = scene.parentElement;
      return {
        start: spacer.getBoundingClientRect().top + scrollY - 68,
        travel: spacer.getBoundingClientRect().height - scene.getBoundingClientRect().height,
      };
    });
    assert.ok(
      range.travel > 1500,
      'The scene has real scroll travel for all five capabilities',
    );
    let firstPortrait;
    // Sample each chapter after its entrance finishes, matching the desktop reel's holds.
    const holdTimes = [0.635, 1.45, 2.45, 3.45, 4.25];
    for (const index of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: 'instant' }),
        range.start + range.travel * (holdTimes[index] / 4.25),
      );
      await expect(reel).toHaveAttribute('data-mobile-reel-index', String(index));
      await expect(reel.locator('.pillar-slides')).toHaveCSS('opacity', '1');
      const panel = reel.locator('.pillar-slide[data-reel-active="true"]');
      await expect(panel).toHaveCSS('opacity', '1');
      await expect(panel.locator('.pillar-copy')).toHaveCSS('clip-path', 'inset(50%)');
      await expect(panel.locator('h3')).toHaveText(pillars[index].title);
      await expect(reel.locator('.mobile-reel-portrait .surface-metric-heading')).toHaveText(
        ['Booked', 'Checked in', 'Paid', 'Feedback given', 'Booked'][index],
      );
      await expect(panel.locator('.pillar-copy > p')).toHaveText(pillars[index].description);
      await expect(panel.locator('.pillar-agents > span')).toHaveCount(
        pillars[index].agents.length,
      );
      await expect(panel.locator('.pillar-metric-label')).toHaveText(
        pillars[index].metricLabel,
      );
      await expect(panel.locator('.branch-note > p')).toHaveText(pillars[index].detail);
      assert.equal(
        await reel.locator('.pillar-slide[inert]').count(),
        4,
        'Inactive content cannot receive focus',
      );
      const boxes = await panel.evaluate((el) => {
        const box = (selector) => {
          const r = el.querySelector(selector).getBoundingClientRect();
          return {
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            bottom: r.bottom,
            right: r.right,
          };
        };
        return {
          metric: box('.pillar-float-card'),
          note: box('.branch-note-bottom'),
        };
      });
      assert.ok(boxes.metric.bottom < boxes.note.y, 'Floating card text stays separate');
      const portrait = await reel.locator('.mobile-reel-portrait').boundingBox();
      const chart = await reel
        .locator('.mobile-reel-portrait .journey-surface-metric')
        .boundingBox();
      assert.ok(
        chart.y >= portrait.y + 8 &&
          chart.y + chart.height <= portrait.y + portrait.height - 12,
        'The entire metric and ribbon stay inside the portrait with bottom clearance',
      );
      assert.ok(
        boxes.metric.bottom <= portrait.y - 8,
        'The upper metric card stays above the portrait without covering the face',
      );
      assert.ok(
        Math.abs(portrait.x + portrait.width / 2 - width / 2) < 1,
        'The portrait stays on the section centreline',
      );
      assert.ok(
        boxes.metric.x + boxes.metric.width / 2 < width / 2 &&
          boxes.note.x + boxes.note.width / 2 > width / 2,
        'The upper and lower cards stagger left and right like desktop',
      );
      for (const box of [boxes.metric, portrait, boxes.note]) {
        assert.ok(
          box.y >= 66 && box.y + box.height <= height - 8,
          'All three cards fit below the header and inside the viewport',
        );
      }
      const scene = await reel.locator('.branch-scene').boundingBox();
      assert.ok(
        Math.abs((boxes.metric.y + boxes.note.bottom) / 2 - scene.y - scene.height / 2) < 1,
        `The whole group is centred at ${width}x${height}, chapter ${index}: top gap ${boxes.metric.y - scene.y}, bottom gap ${scene.y + scene.height - boxes.note.bottom}`,
      );
      await expect(reel.locator('.branch-image')).toBeVisible();
      assert.ok(
        boxes.note.y >= portrait.y + portrait.height + 8,
        `Notification stays clear of the entire portrait chart at ${width}px`,
      );
      if (!firstPortrait) firstPortrait = portrait;
      assert.ok(
        Math.abs(portrait.y - firstPortrait.y) < 2,
        'Portrait remains pinned while the content changes',
      );
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'No horizontal page overflow',
      );
      if (index === 2)
        await page.screenshot({ path: `/tmp/firstpass-mobile-scroll-reel-${width}.png` });
    }
    await page.evaluate((y) => scrollTo(0, y), range.start + (range.travel * 0.37) / 4.25);
    for (const card of await reel
      .locator('.pillar-slide')
      .first()
      .locator('.pillar-float-card, .branch-note-bottom')
      .all()) {
      await expect
        .poll(async () =>
          Math.abs(Number(await card.evaluate((el) => getComputedStyle(el).opacity)) - 0.875),
        )
        .toBeLessThan(0.025);
      await expect
        .poll(async () =>
          Math.abs(
            (await card.evaluate(
              (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
            )) - 1,
          ),
        )
        .toBeLessThan(0.2);
    }
    // Stop halfway through an entrance: the card must keep the same partial pose,
    // rather than complete a time-based fade after scrolling has stopped.
    for (const time of [1.075, 1.025, 1.075]) {
      await page.evaluate((y) => scrollTo(0, y), range.start + (range.travel * time) / 4.25);
      const panel = reel.locator('.pillar-slide').nth(1);
      const fraction = (time - 0.9) / 0.35;
      const expectedOpacity = 1 - (1 - fraction) ** 2;
      await expect
        .poll(async () =>
          Math.abs(
            Number(await panel.evaluate((el) => getComputedStyle(el).opacity)) -
              expectedOpacity,
          ),
        )
        .toBeLessThan(0.025);
      await page.waitForTimeout(800);
      const pose = await panel.evaluate((el) => ({
        opacity: Number(getComputedStyle(el).opacity),
        y: new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
      }));
      assert.ok(
        Math.abs(pose.opacity - expectedOpacity) < 0.025,
        'Both cards hold their scroll-driven partial fade when scrolling stops',
      );
      assert.ok(
        Math.abs(pose.y - 8 * (1 - expectedOpacity)) < 0.3,
        'The lift follows the desktop easing with travel fitted to mobile gaps',
      );
    }
    await page.evaluate(
      (y) => scrollTo(0, y),
      range.start + (range.travel * holdTimes[0]) / 4.25,
    );
    await expect(reel).toHaveAttribute('data-mobile-reel-index', '0');
    await expect(reel.locator('.pillar-slide').first()).toHaveCSS('opacity', '1');
    // Native touch continues to drive the scroll chapter without visible navigation.
    const client = await context.newCDPSession(page);
    await client.send('Input.synthesizeScrollGesture', {
      x: width / 2,
      y: height * 0.7,
      yDistance: -range.travel * 0.2,
      speed: 1200,
      gestureSourceType: 'touch',
    });
    await expect(reel).toHaveAttribute('data-mobile-reel-index', '1');
    await expect(reel.locator('.mobile-reel-navigation')).toHaveCount(0);
    // A hardware keyboard can reveal the same controls without a permanent touch overlay.
    await reel.locator('[role="tab"][aria-selected="true"]').focus();
    await expect(reel.locator('.capability-tab-rail')).toBeVisible();
    await page.keyboard.press('End');
    await expect(reel).toHaveAttribute('data-mobile-reel-index', '4');
    await page.keyboard.press('Tab');
    await expect(reel.locator('#pillar-4 .pillar-metric-action')).toBeFocused();
    await expect(reel.locator('.capability-tab-rail')).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(reel).not.toHaveClass(/is-mobile-reel/);
    await expect(reel.getByRole('tablist')).toBeVisible();
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: desktop-matched scroll-scrubbed entrances, held partial card poses and reversal, five mobile chapters, fixed portrait, preserved source content/metrics, native touch, text separation, short-screen fit, reduced-motion cleanup and no overflow at 320/390/768px.',
  );
} finally {
  await browser.close();
}
