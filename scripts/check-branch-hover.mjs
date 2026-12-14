import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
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
  await page.locator('.branch-terrain.is-ready').waitFor();
  const start = await page
    .locator('#capabilities')
    .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y + 650), start);
  await page.waitForTimeout(1500);
  const branch = page.locator('.branch-terrain');
  const fixedBox = await page.locator('.branch-image').boundingBox();
  const background = await page
    .locator('.pillar-surface-destination')
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  const idle = await page.screenshot({ path: '/tmp/firstpass-branch-idle.png' });
  await page.mouse.move(450, 525);
  await expect(branch).toHaveAttribute('data-hovered', 'true');
  await page.waitForTimeout(900);
  const grown = await page.screenshot({ path: '/tmp/firstpass-branch-grass.png' });
  async function greenPixels(buffer) {
    const data = await sharp(buffer)
      .extract({ left: 350, top: 445, width: 190, height: 180 })
      .removeAlpha()
      .raw()
      .toBuffer();
    let count = 0;
    for (let i = 0; i < data.length; i += 3)
      if (data[i + 1] > data[i] + 10 && data[i + 1] > data[i + 2] + 20) count++;
    return count;
  }
  assert.ok(
    (await greenPixels(grown)) > (await greenPixels(idle)) + 800,
    'Hover visibly raises green grass on the branch',
  );
  const underside = await sharp(grown)
    .extract({ left: 370, top: 638, width: 170, height: 35 })
    .removeAlpha()
    .raw()
    .toBuffer();
  let undersideGrowth = 0;
  for (let i = 0; i < underside.length; i += 3)
    if (underside[i + 1] > underside[i] + 10 && underside[i + 1] > underside[i + 2] + 20)
      undersideGrowth++;
  assert.ok(undersideGrowth > 100, 'Grass wraps around the lower branch silhouette');
  await page.mouse.move(1100, 180);
  await expect(branch).toHaveAttribute('data-hovered', 'false');
  await expect(branch).toHaveAttribute('data-trail-active', 'false', { timeout: 3000 });
  const faded = await page.screenshot();
  assert.ok(
    (await greenPixels(faded)) < (await greenPixels(grown)) * 0.2,
    'Grass recedes after pointer exit',
  );
  const metric = page.locator('.pillar-surface-destination .journey-surface-metric');
  const ribbon = await metric.locator('svg').boundingBox();
  await page.mouse.move(ribbon.x + 23, ribbon.y + 60);
  await expect(metric).toHaveAttribute('data-metric-value', '46%');
  await page.mouse.move(ribbon.x + ribbon.width - 20, ribbon.y + 60, { steps: 12 });
  await expect(metric).toHaveAttribute('data-metric-value', '100%');
  await expect(branch).toHaveAttribute('data-hovered', 'false');
  await page.mouse.move(1100, 180);
  await expect(metric).toHaveAttribute('data-metric-value', '92%');
  assert.equal(
    await page
      .locator('.pillar-surface-destination')
      .evaluate((el) => getComputedStyle(el).backgroundImage),
    background,
    'Chart hover never moves or changes the foliage image',
  );
  assert.deepEqual(
    await page.locator('.branch-image').boundingBox(),
    fixedBox,
    'Hover never shifts the branch artwork',
  );
  const activePanelId = await page
    .locator('.pillar-slide')
    .evaluateAll(
      (panels) => panels.find((panel) => Number(getComputedStyle(panel).opacity) > 0.9).id,
    );
  for (const selector of [
    '.pillar-float-card',
    '.branch-note-top',
    '.branch-note-bottom',
    '.pillar-copy',
  ]) {
    const card = page.locator(`#${activePanelId} ${selector}`);
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width * 0.22, box.y + box.height * 0.3);
    await expect(card).toHaveAttribute('data-pointer-active', 'true');
    await expect
      .poll(async () =>
        card.evaluate((el) => parseFloat(el.style.getPropertyValue('--reel-x'))),
      )
      .toBeLessThan(-0.4);
    await page.mouse.move(box.x + box.width * 0.78, box.y + box.height * 0.65);
    await expect
      .poll(async () =>
        card.evaluate((el) => parseFloat(el.style.getPropertyValue('--reel-x'))),
      )
      .toBeGreaterThan(0.4);
    await expect
      .poll(async () => card.evaluate((el) => getComputedStyle(el).rotate))
      .not.toBe('none');
    // Measure projected corners: real perspective produces unequal opposite
    // edge lengths. Merely updating CSS variables or translating cannot pass.
    await expect
      .poll(async () =>
        card.evaluate((el) => {
          const points = [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100],
          ].map(([x, y]) => {
            const marker = document.createElement('span');
            marker.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:0;height:0;pointer-events:none`;
            el.appendChild(marker);
            const { left, top } = marker.getBoundingClientRect();
            marker.remove();
            return { x: left, y: top };
          });
          const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
          return Math.max(
            Math.abs(length(points[0], points[1]) - length(points[3], points[2])),
            Math.abs(length(points[0], points[3]) - length(points[1], points[2])),
          );
        }),
      )
      .toBeGreaterThan(0.5);
  }
  await page.screenshot({ path: '/tmp/firstpass-reel-card-hover.png' });
  await page.mouse.move(1400, 970);
  await expect
    .poll(async () =>
      page
        .locator('.pillar-surface-destination')
        .evaluate((el) => Math.abs(parseFloat(el.style.getPropertyValue('--reel-x')))),
    )
    .toBeLessThan(0.02);
  await expect(page.locator(`#${activePanelId} .pillar-copy`)).toHaveAttribute(
    'data-pointer-active',
    'false',
  );
  await page.evaluate((y) => scrollTo(0, y + 1450), start);
  await page.waitForTimeout(1000);
  assert.deepEqual(
    await page.locator('.branch-image').boundingBox(),
    fixedBox,
    'The pinned branch has no scroll parallax',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(
    await page
      .locator('.pillar-surface-destination')
      .evaluate((el) => el.style.getPropertyValue('--reel-turn')),
    '',
    'Reduced motion removes pointer depth',
  );
  await expect(page.locator('.branch-terrain canvas')).toHaveCount(0);
  await expect(page.locator('.branch-terrain-fallback')).toHaveCSS('opacity', '1');
  assert.deepEqual(errors, []);
  console.log(
    'Passed: branch grass growth and recession, chart hover values, unchanged background, stationary branch, reduced motion, and clean browser rendering.',
  );
} finally {
  await browser.close();
}
