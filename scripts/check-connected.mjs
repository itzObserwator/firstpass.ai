import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  const diagram = page.locator('.intelligence-architecture');
  const stroke = () =>
    page
      .locator('.intelligence-spoke')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
  assert.ok((await stroke()) > 0.9, 'Connections wait to draw until the section is visible');
  const top = await page
    .locator('#trust')
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const diagramTop = await diagram.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo({ top: y - 560, behavior: 'instant' }), diagramTop);
  await page.waitForTimeout(800);
  const partialStroke = await stroke();
  assert.ok(
    partialStroke > 0.01 && partialStroke < 0.99,
    `The assembly remains in progress while entering the viewport (stroke=${partialStroke}, top=${(await diagram.boundingBox()).y}, state=${JSON.stringify(await diagram.evaluate((el) => el.dataset))})`,
  );
  await page.evaluate((y) => scrollTo(0, y - 85), top);
  await page.waitForTimeout(2400);
  assert.ok((await stroke()) < 0.01, 'Scroll entry draws all connections');
  await expect(diagram.locator('.intelligence-node')).toHaveCount(4);
  await expect(diagram.locator('.intelligence-frame')).toHaveCount(1);
  await expect(diagram.locator('.intelligence-depth rect')).toHaveCount(3);
  await expect(diagram.locator('.intelligence-grid')).toBeVisible();
  const movingNode = diagram.locator('.intelligence-node-position').last();
  const beforeMotion = await movingNode.getAttribute('transform');
  await page.waitForTimeout(1200);
  const afterMotion = await movingNode.getAttribute('transform');
  assert.notEqual(
    beforeMotion,
    afterMotion,
    'Foreground components move without pointer input',
  );
  const point = await diagram.locator('.intelligence-spoke').last().getAttribute('d');
  assert.notEqual(point, 'M530 210L870 350', 'Connecting lines follow the moving component');

  const leftNode = await diagram.locator('.intelligence-node').first().boundingBox();
  const leftLabel = await diagram.locator('.intelligence-label-0').boundingBox();
  assert.ok(
    leftLabel.y > leftNode.y + leftNode.height + 5,
    'Labels stay clear of the nodes after reveal',
  );

  await expect(page.locator('#trust h2')).toHaveText('Fits into the systemsyou already run.');
  await expect(page.locator('#trust .trust-groups h3')).toHaveCount(3);
  await page.screenshot({ path: '/tmp/firstpass-connected-desktop.png' });
  await page.mouse.move(1050, 550);
  await page.waitForTimeout(800);
  assert.notEqual(
    await diagram
      .locator('.intelligence-diagram')
      .evaluate((el) => getComputedStyle(el).transform),
    'none',
  );
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(2400);
  assert.ok((await stroke()) > 0.9, 'Reverse scroll restores the entrance');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate((y) => scrollTo(0, y - 85), top);
  await page.waitForTimeout(900);
  assert.ok((await stroke()) < 0.01, 'Reduced motion shows the complete diagram immediately');
  const staticPosition = await movingNode.getAttribute('transform');
  await page.waitForTimeout(400);
  assert.equal(
    await movingNode.getAttribute('transform'),
    staticPosition,
    'Reduced motion stops the moving component',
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
    .locator('#trust')
    .evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
  await mobile.waitForTimeout(700);
  const mobileBounds = await mobile.locator('#trust').boundingBox();
  assert.ok(
    Math.abs(mobileBounds.y - 85) < 5,
    `Mobile screenshot shows the redesigned section (top=${mobileBounds.y})`,
  );
  await mobile.screenshot({ path: '/tmp/firstpass-connected-mobile.png' });
  assert.ok(
    await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Mobile has no horizontal overflow',
  );
  await expect(mobile.locator('#trust h2')).toBeVisible();
  assert.deepEqual(errors, []);
  console.log(
    'Passed: four-spoke reveal, reverse scroll, pointer depth, complete reduced-motion diagram, Firstpass content, mobile layout, and clean rendering.',
  );
} finally {
  await browser.close();
}
