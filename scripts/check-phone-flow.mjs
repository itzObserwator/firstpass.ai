import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// FP_BASELINE=1 records the old site's problems without enforcing the new design.
// Set PREVIEW_URL to compare a production build with the deployed homepage.
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const baseline = process.env.FP_BASELINE === '1';
const version = baseline ? 'before' : 'after';
const screens = [
  [320, 568],
  [390, 664],
  [412, 915],
  [440, 956],
];

// A matching text node can still be cropped to one pixel by an ancestor, faded
// out, or entirely behind the header. Inspect painted text at actual stops.
function measure(panelId) {
  const header = document.querySelector('.site-header').getBoundingClientRect().bottom;
  const viewport = visualViewport.height;
  const issues = [];
  const fits = (el, rect, full) => {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    if (rect.width < 2 || rect.height < 2) return false;
    if (full && (rect.left < -1 || rect.right > innerWidth + 1)) return false;
    let opacity = 1;
    for (let owner = el; owner; owner = owner.parentElement) {
      const style = getComputedStyle(owner);
      opacity *= Number(style.opacity);
      if (style.clipPath === 'inset(50%)' || (style.clip !== 'auto' && owner.offsetWidth < 3))
        return false;
      if (owner === document.body) break;
      const r = owner.getBoundingClientRect();
      if (
        style.overflowX !== 'visible' &&
        (full
          ? rect.left < r.left - 1 || rect.right > r.right + 1
          : rect.right <= r.left || rect.left >= r.right)
      )
        return false;
      if (
        style.overflowY !== 'visible' &&
        (full
          ? rect.top < r.top - 1 || rect.bottom > r.bottom + 1
          : rect.bottom <= r.top || rect.top >= r.bottom)
      )
        return false;
    }
    return opacity >= (full ? 0.9 : 0.22);
  };

  const visibleText = [];
  const walker = document.createTreeWalker(
    document.querySelector('main'),
    NodeFilter.SHOW_TEXT,
  );
  const range = new Range();
  for (let node; (node = walker.nextNode());) {
    const el = node.parentElement;
    const text = node.textContent.trim();
    if (!text || el.closest('script,style,noscript,svg,.sr-only')) continue;
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (
      rect.bottom <= header + 8 ||
      rect.top >= viewport - 8 ||
      rect.left >= innerWidth ||
      rect.right <= 0 ||
      !fits(el, rect, false)
    )
      continue;
    visibleText.push(text);
    if (visibleText.join(' ').length >= 70) break;
  }
  if (!visibleText.length) issues.push('no visible main text below the header');
  const overflow = document.documentElement.scrollWidth - innerWidth;
  if (overflow > 1) issues.push('page overflow ' + overflow + 'px');

  const fonts = {};
  const copy = (el, label, min) => {
    if (!el?.textContent.trim()) return issues.push('missing ' + label);
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    fonts[label] = size;
    if (size < min) issues.push(label + ' font ' + size + 'px');
    if (
      !fits(el, rect, true) ||
      rect.bottom <= header ||
      rect.top >= viewport ||
      el.scrollHeight > el.clientHeight + 2 ||
      el.scrollWidth > el.clientWidth + 2
    )
      issues.push('hidden or clipped ' + label);
  };
  if (!scrollY) {
    copy(document.querySelector('h1'), 'headline', 24);
    copy(document.querySelector('.hospital-intro'), 'intro', 15);
  }
  if (panelId) {
    const panel = document.getElementById(panelId);
    const heading = panel?.querySelector('h3');
    const paragraph = panel?.querySelector('.journey-column-heading p, .pillar-copy p');
    copy(heading, 'stage title', 18);
    copy(paragraph, 'description', panel?.closest('#capabilities') ? 16 : 15);
    if (!panel || panel.closest('[inert],[hidden],[aria-hidden="true"]'))
      issues.push('selected panel is inactive');
    const active = panel?.closest('section')?.querySelector('[role=tab][aria-selected=true]');
    if (active?.getAttribute('aria-controls') !== panelId)
      issues.push('active tab does not match the displayed panel');
  }
  const controls = {};
  for (const el of document.querySelectorAll(
    '.nav-actions a[href="/demo"], .nav-actions .mobile-menu, [role="tab"][aria-selected="true"], .pillar-metric-action',
  )) {
    const rect = el.getBoundingClientRect();
    if (rect.top < header && !el.closest('.site-header')) continue;
    if (rect.bottom > viewport || !rect.width || !rect.height || el.closest('[inert]'))
      continue;
    const name = el.getAttribute('aria-label') || el.textContent.trim();
    const size = parseFloat(
      getComputedStyle(el.querySelector('.hospital-stop-name') || el).fontSize,
    );
    const area = el.closest('section, header')?.id || 'header';
    controls[area + ' ' + name] = [rect.width, rect.height, size];
    if (el.offsetWidth < 44 || el.offsetHeight < 44 || (el.textContent.trim() && size < 14))
      issues.push('small control or text: ' + name);
    if (
      !el.contains(
        document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
      )
    )
      issues.push('covered control: ' + name);
  }
  return {
    y: scrollY,
    viewport,
    left: Math.round(document.documentElement.scrollHeight - viewport - scrollY),
    overflow,
    fonts,
    controls,
    visibleText: visibleText.join(' '),
    issues,
  };
}

async function audit(browser, [width, height]) {
  const id = width + 'x' + height;
  const context = await browser.newContext({
    viewport: { width, height },
    screen: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  const report = { id, glb: [], stops: [], issues: [] };
  const fail = (message) => report.issues.push(message);
  page.on('pageerror', (error) => fail(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') fail(msg.text());
  });
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (/\.glb$/i.test(path)) report.glb.push(path);
  });

  // Use physical viewport coordinates only. Locator.click/tap can silently scroll
  // an unreachable control into view and conceal a broken rail.
  async function stop(name, panelId) {
    const data = await page.evaluate(measure, panelId);
    const frame = String(report.stops.length).padStart(2, '0') + '-' + name;
    const path = '/tmp/fp-phone-' + id + '-' + version + '-' + frame + '.png';
    report.stops.push({ path, ...data });
    for (const issue of data.issues) fail(frame + ': ' + issue);
    await page.screenshot({ path, scale: 'css' });
    return data;
  }

  async function swipe(distance, name) {
    const y = await page.evaluate(() => scrollY);
    await client.send('Input.synthesizeScrollGesture', {
      gestureSourceType: 'touch',
      x: Math.round(width * 0.53),
      y: Math.round(height * (distance > 0 ? 0.82 : 0.26)),
      yDistance: -Math.round(distance),
      speed: 2000,
      preventFling: true,
    });
    await page.waitForTimeout(260);
    const next = await stop(name);
    if ((next.y - y) * Math.sign(distance) < 4 && (distance < 0 || next.left > 3))
      fail(name + ': touch did not advance at ' + y);
    return next;
  }

  async function choose(section, count) {
    const rail = page.locator('#' + section + ' [role=tablist]').first();
    const tabs = rail.locator('[role=tab]');
    if ((await tabs.count()) !== count)
      return fail(section + ': expected ' + count + ' stages');
    const aim = Math.max(108, height * 0.2);
    for (let attempt = 0; attempt < 16; attempt++) {
      const box = await rail.boundingBox();
      if (!box) return fail(section + ': hidden rail');
      const delta = box.y - aim;
      if (Math.abs(delta) < 32) break;
      const distance = Math.sign(delta) * Math.min(Math.abs(delta), height * 0.55);
      const next = await swipe(distance, 'toward-' + section);
      if (next.left <= 3 && delta > 0) break;
    }
    for (let i = 0; i < count; i++) {
      const tab = tabs.nth(i);
      const name = section + '-' + (i + 1);
      const box = await rail.boundingBox();
      if (!box || box.y < 0 || box.y + box.height > height)
        return fail(name + ': unreachable rail');
      // Pan horizontally only if the next target would be clipped.
      const item = await tab.boundingBox();
      if (!item) return fail(name + ': missing tab');
      if (item.x + item.width > box.x + box.width + 1) {
        await client.send('Input.synthesizeScrollGesture', {
          gestureSourceType: 'touch',
          x: Math.round(box.x + box.width * 0.88),
          y: Math.round(item.y + item.height / 2),
          speed: 1100,
          preventFling: true,
          xDistance: -Math.round(Math.min(box.width * 0.75, item.x - box.x)),
        });
        await page.waitForTimeout(180);
      }
      const target = await tab.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const x = rect.left + rect.width / 2,
          y = rect.top + rect.height / 2;
        if (!el.contains(document.elementFromPoint(x, y))) return null;
        return { x, y, panel: el.getAttribute('aria-controls'), top: scrollY };
      });
      if (!target) return fail(name + ': tab covered or out of reach');
      await page.touchscreen.tap(target.x, target.y);
      await page.waitForTimeout(section === 'journey' ? 850 : 350);
      if (!target.panel || (await tab.getAttribute('aria-selected')) !== 'true')
        fail(name + ': tap did not activate the panel');
      const state = await stop(name, target.panel);
      if (Math.abs(state.y - target.top) > 24) fail(name + ': tap moved the page');
    }
  }

  try {
    const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    assert.ok(response.ok(), 'Homepage HTTP ' + response.status());
    await page.evaluate(() => document.fonts.ready);
    report.heights = await page.evaluate(() =>
      Object.fromEntries([
        ['document', document.documentElement.scrollHeight],
        ...[...document.querySelectorAll('main section, main aside, main footer')].map(
          (el) => [el.id || el.classList[0], Math.round(el.getBoundingClientRect().height)],
        ),
      ]),
    );
    const hero = await page.locator('.hospital-hero').boundingBox();
    if (!hero || hero.height > height * 1.35) fail('oversized or missing mobile hero');
    for (const section of [
      'journey',
      'capabilities',
      'trust',
      'integrations',
      'why',
      'demo',
    ]) {
      if (!report.heights[section]) fail('missing or collapsed section: ' + section);
    }
    await stop('hero');
    if (report.glb.length) fail('initial GLB download');
    await swipe(height * 0.48, 'first-swipe');
    await page.setViewportSize({ width, height: height - 78 });
    await page.waitForFunction((h) => Math.abs(visualViewport.height - h) < 1, height - 78, {
      timeout: 3000,
    });
    await page.waitForTimeout(300);
    await stop('short-viewport');
    await page.setViewportSize({ width, height });
    await page.waitForFunction((h) => Math.abs(visualViewport.height - h) < 1, height, {
      timeout: 3000,
    });
    await swipe(-height * 0.28, 'reverse');
    await choose('journey', 3);
    await choose('capabilities', 5);
    let last = report.stops.at(-1);
    for (let i = 0; i < 45 && last.left > 3; i++) {
      const next = await swipe(height * 0.63, 'read');
      if (next.y === last.y) break;
      last = next;
    }
    if (last.left > 3) fail('footer unreachable');
    await swipe(-height * 0.42, 'back-from-footer');
  } catch (error) {
    report.fatal = error.message;
  } finally {
    await context.close();
  }
  console.log(id, report.heights, report.stops.length, 'screenshots', report.issues);
  return report;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const reports = await Promise.all(screens.map((screen) => audit(browser, screen)));
  const path = '/tmp/fp-phone-' + version + '.json';
  await writeFile(path, JSON.stringify({ url, reports }, null, 2));
  console.log('Phone flow evidence:', path);
  for (const report of reports) assert.ok(!report.fatal, report.id + ': ' + report.fatal);
  if (!baseline)
    assert.deepEqual(
      reports.flatMap((r) => r.issues.map((issue) => r.id + ': ' + issue)),
      [],
    );
} finally {
  await browser.close();
}
