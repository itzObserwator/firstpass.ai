import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { comparison, story } from '../content/firstpass.ts';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const root = page.locator('#why');
  await root.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.48,
      behavior: 'instant',
    }),
  );
  await page.waitForTimeout(900);
  const partial = Number(await root.getAttribute('data-reveal-progress'));
  assert.ok(partial > 0.1 && partial < 0.8, 'Scroll arrival has a partial reveal state');
  const early = await root
    .locator('.comparison-legacy')
    .first()
    .evaluate((el) => Number(getComputedStyle(el).opacity));
  assert.ok(early < 0.4, 'Traditional column waits until after the brand reveal');
  await page.screenshot({ path: '/tmp/firstpass-comparison-reveal.png' });
  await root.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }),
  );
  await page.waitForTimeout(1200);
  await expect(root.locator('tbody tr')).toHaveCount(comparison.rows.length);
  for (let i = 0; i < comparison.rows.length; i++) {
    const [dimension, traditional, firstpass] = comparison.rows[i];
    await expect(root.locator('tbody tr').nth(i).locator('th')).toContainText(dimension);
    const answers = root.locator('tbody tr').nth(i).locator('td');
    await expect(answers.nth(0)).toContainText(firstpass);
    await expect(answers.nth(1)).toContainText(traditional);
    await expect(answers.nth(1)).not.toContainText('Absent');
  }
  await expect(root.locator('.comparison-reference-description')).toHaveText(story.statement);
  assert.ok(
    (await root
      .locator('.comparison-legacy')
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity))) > 0.98,
  );
  const highlight = await root.locator('.comparison-highlight').boundingBox();
  const sheet = await root.locator('.comparison-sheet').boundingBox();
  assert.ok(
    highlight.y < sheet.y - 40,
    'Firstpass column stands above the glass comparison panel',
  );
  await page.screenshot({ path: '/tmp/firstpass-comparison-desktop.png' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(800);
  assert.ok(
    Number(await root.getAttribute('data-reveal-progress')) < 0.01,
    'Reverse scrolling resets the sequence',
  );
  // Rotating a phone into a compact layout must tear down the hidden desktop
  // entrance even when neither answer has entered the viewport yet.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(root.locator('.comparison-assembly')).toHaveCSS('opacity', '1');
  await expect(root.locator('.comparison-legacy').first()).toHaveCSS('opacity', '1');
  await expect(root.locator('.comparison-mobile-title')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await root.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
  );
  await page.waitForTimeout(500);
  assert.equal(
    await root.locator('.comparison-assembly').evaluate((el) => getComputedStyle(el).filter),
    'none',
  );
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await mobile
    .locator('#why')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await mobile.waitForTimeout(500);
  assert.ok(
    await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Mobile has no horizontal overflow',
  );
  const terrain = await mobile.locator('.comparison-waves').boundingBox();
  assert.ok(
    Math.abs(terrain.x) < 1 && terrain.width >= 389,
    'Abstract waves span the full mobile viewport',
  );
  await mobile.locator('#why').screenshot({ path: '/tmp/firstpass-comparison-mobile.png' });
  for (const [path, table] of [
    ['/', '.comparison-table'],
    ['/platform', '.essential-comparison'],
  ]) {
    if (path === '/platform')
      await mobile.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + path, {
        waitUntil: 'networkidle',
      });
    const rows = mobile.locator(table + ' tbody tr');
    await expect(rows).toHaveCount(comparison.rows.length);
    await expect(mobile.locator(table).getByRole('columnheader')).toHaveCount(3);
    await expect(mobile.locator(table).getByRole('rowheader')).toHaveCount(
      comparison.rows.length,
    );
    for (const width of [320, 360, 375, 390, 393, 412, 414, 430, 700, 701, 768, 800, 801]) {
      await mobile.setViewportSize({ width, height: 844 });
      const issues = await rows.evaluateAll((rows) =>
        rows.flatMap((row) => {
          const box = row.closest('table').parentElement.getBoundingClientRect();
          return [...row.children]
            .filter((cell) => {
              const b = cell.getBoundingClientRect();
              return (
                b.width === 0 ||
                b.left < box.left - 1 ||
                b.right > box.right + 1 ||
                cell.scrollWidth > cell.clientWidth + 1 ||
                b.left < -1 ||
                b.right > innerWidth + 1
              );
            })
            .map((cell) => cell.innerText);
        }),
      );
      assert.deepEqual(
        issues,
        [],
        path + ' must show both answers without panning at ' + width,
      );
      await expect(rows.locator('.comparison-label:visible')).toHaveCount(0);
      if (width <= 800) {
        const aligned = await mobile.locator(table).evaluate((table) => {
          const headers = [...table.querySelectorAll('thead th')].slice(1);
          const [first, second] = headers.map((node) => node.getBoundingClientRect());
          return (
            first.width > 0 &&
            second.width > 0 &&
            first.right <= second.left + 1 &&
            headers.every((node) => node.scrollWidth <= node.clientWidth + 1) &&
            [...table.querySelectorAll('tbody tr')].every((row) => {
              const [label, left, right] = [...row.children].map((node) =>
                node.getBoundingClientRect(),
              );
              return (
                label.bottom <= left.top + 1 &&
                Math.abs(left.top - right.top) < 1 &&
                Math.abs(left.left - first.left) < 1 &&
                Math.abs(right.left - second.left) < 1 &&
                Math.abs(left.width - first.width) < 1 &&
                Math.abs(right.width - second.width) < 1
              );
            })
          );
        });
        assert.ok(aligned, path + ' keeps answers under shared headings at ' + width);
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: staged comparison reveal, delayed traditional column, raised Firstpass column, six sourced comparisons, reverse scrolling, reduced motion, mobile layout, and clean rendering.',
  );
} finally {
  await browser.close();
}
