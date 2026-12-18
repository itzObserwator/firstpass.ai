import { trust } from '../content/firstpass.ts';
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

  await expect(page.locator('#trust h2')).toHaveText(trust.title);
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
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000', {
    waitUntil: 'networkidle',
  });
  await mobile.evaluate(() => document.fonts.ready);
  const section = mobile.locator('#trust');
  const diagramLabels = section.locator('.phone-connections .intelligence-label');
  const cards = section.locator('.readiness-card');
  await expect(section.locator('h2')).toHaveText(trust.title);
  await expect(cards).toHaveCount(trust.groups.length);
  await expect(cards.locator('li:visible')).toHaveCount(0);
  await expect(section.locator('.integration-contact-link')).toHaveAttribute(
    'href',
    '/security',
  );
  for (const width of [320, 390, 412, 440, 768]) {
    await mobile.setViewportSize({ width, height: 844 });
    await section.evaluate((el) =>
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 85, behavior: 'instant' }),
    );
    await expect(diagramLabels).toHaveText([
      'EHR systems',
      'Messaging',
      'Practice management',
      'Payment platforms',
    ]);
    await expect(section.locator('.phone-connections-core img')).toBeVisible();
    const issues = await section.evaluate((section) => {
      const errors = [];
      const boxes = [];
      const shell = section.querySelector('.section-shell').getBoundingClientRect();
      const linkText = section.querySelector(
        '.integration-contact-link .phone-connection-copy',
      );
      if (Math.abs(linkText.getBoundingClientRect().left - shell.left) > 1)
        errors.push('Security link is indented');
      const controls = section.querySelectorAll('summary');
      for (const row of controls) {
        const box = row.getBoundingClientRect();
        if (box.height < 44 || box.width < shell.width - 1)
          errors.push('Incomplete touch area: ' + row.innerText);
      }
      for (const item of section.querySelectorAll(
        '.intelligence-label, .phone-connections-core img, summary h3, .readiness-lead, .readiness-toggle, .integration-contact-link',
      )) {
        const box = item.getBoundingClientRect();
        const name = item.innerText || item.className;
        if (
          !box.width ||
          !box.height ||
          box.left < shell.left - 1 ||
          box.right > shell.right + 1 ||
          item.scrollWidth > item.clientWidth + 1 ||
          item.scrollHeight > item.clientHeight + 1
        )
          errors.push(name + ' clipped');
        if (parseFloat(getComputedStyle(item).fontSize) < 14)
          errors.push(name + ' is too small');
        if (
          item.matches('.intelligence-label') &&
          box.height > 2 * parseFloat(getComputedStyle(item).lineHeight) + 1
        )
          errors.push(name + ' wraps inside a word');
        for (const [other, label] of boxes) {
          if (
            box.left < other.right - 1 &&
            box.right > other.left + 1 &&
            box.top < other.bottom - 1 &&
            box.bottom > other.top + 1
          )
            errors.push(name + ' overlaps ' + label);
        }
        boxes.push([box, name]);
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('Page overflow');
      return errors;
    });
    assert.deepEqual(issues, [], width + 'px connection map and controls');
    if (width === 390)
      await section.screenshot({ path: '/tmp/firstpass-connected-mobile.png' });
  }

  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(section.locator('.intelligence-architecture')).toHaveCount(0);
  await expect(diagramLabels).toHaveCount(4);
  for (let index = 0; index < trust.groups.length; index++) {
    const card = cards.nth(index);
    const summary = card.locator('summary');
    const group = trust.groups[index];
    await expect(summary.locator('h3')).toHaveText(group.title);
    await expect(summary.locator('.readiness-lead')).toHaveText(group.items[0]);
    await summary.locator('h3').tap();
    await expect(card.locator('li:visible')).toHaveText(group.items.slice(1));
    await summary.locator('.readiness-lead').tap();
    await expect(card.locator('li:visible')).toHaveCount(0);
    await summary.press('Enter');
    await expect(card.locator('li:visible')).toHaveText(group.items.slice(1));
    await summary.press('Space');
    await expect(card.locator('li:visible')).toHaveCount(0);
  }

  const fallback = await browser.newPage({
    viewport: { width: 320, height: 568 },
    javaScriptEnabled: false,
  });
  await fallback.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
  await expect(fallback.locator('#trust .intelligence-label:visible')).toHaveCount(4);
  await fallback.locator('#trust summary').first().press('Enter');
  await expect(fallback.locator('#trust li:visible')).toHaveText(
    trust.groups[0].items.slice(1),
  );
  assert.deepEqual(errors, []);
  console.log(
    'Passed: four-spoke reveal, reverse scroll, pointer depth, complete reduced-motion diagram, static phone map at 320/390/412/440/768px, all 15 source features, touch, keyboard and JavaScript-disabled disclosures.',
  );
} finally {
  await browser.close();
}
