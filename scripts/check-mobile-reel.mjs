import { phoneWorkflows } from '../content/buyer-journey.ts';
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { pillars, site } from '../content/firstpass.ts';

const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const topics = ['access', 'communication', 'payments', 'feedback', 'recall'];
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

async function load(page) {
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page.locator('#capabilities');
}

async function checkFlow(section) {
  await expect(section).not.toHaveClass(/is-(mobile|desktop)-reel/);
  await expect(section.locator('.pin-spacer')).toHaveCount(0);
  await expect(section.getByRole('tablist')).toBeVisible();
  await expect(section.getByRole('tab')).toHaveCount(topics.length);
  await expect(section.getByRole('tabpanel')).toHaveCount(1);
  await expect
    .poll(
      () =>
        section.evaluate((el) => {
          const scene = el.querySelector('.branch-scene');
          return (
            !el.closest('.pin-spacer') &&
            [el, scene].every(
              (node) => !['sticky', 'fixed'].includes(getComputedStyle(node).position),
            ) &&
            document.documentElement.scrollWidth <= innerWidth + 1
          );
        }),
      { message: 'Capability panels flow with the document and fit its width' },
    )
    .toBe(true);
}

// Align only the page vertically. Never ask a locator to bring a hidden tab into view.
async function alignRail(list) {
  await list.evaluate((el) => {
    const header = document.querySelector('.site-header').getBoundingClientRect();
    scrollBy({
      top: el.getBoundingClientRect().top - header.bottom - 18,
      behavior: 'instant',
    });
  });
  await expect(list).toBeInViewport({ ratio: 0.99 });
}

async function tapVisibleTab(page, section, tab) {
  const target = () =>
    tab.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const list = el.closest('[role="tablist"]').getBoundingClientRect();
      const left = Math.max(r.left, list.left);
      const right = Math.min(r.right, list.right);
      const x = (left + right) / 2,
        y = r.top + r.height / 2;
      if (right - left < 44 || r.height < 44 || !el.contains(document.elementFromPoint(x, y)))
        return null;
      return { x, y };
    });
  if (!(await target())) {
    const next = section.getByRole('button', { name: 'Scroll capabilities right' });
    await expect(next).toBeInViewport({ ratio: 0.99 });
    await expect(next).toBeEnabled();
    const box = await next.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    // The rail may be panning smoothly. Wait for the tap point to stop moving.
    await expect
      .poll(
        async () => {
          const start = await target();
          if (!start) return false;
          await page.waitForTimeout(80);
          const end = await target();
          return !!end && Math.abs(start.x - end.x) <= 1;
        },
        { message: 'Next tab must be reachable using the visible controls' },
      )
      .toBe(true);
  }
  const point = await target();
  assert.ok(point, 'Full 44px touch target within the visible rail');
  const before = await page.evaluate(() => scrollY);
  await page.touchscreen.tap(point.x, point.y);
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await expect(tab).toBeInViewport({ ratio: 0.98 });
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - before) < 3,
    'Choosing a capability must not move the document vertically',
  );
}

async function checkPanel(section, index) {
  const { title, example, label: mobileLabel } = phoneWorkflows[index];
  const tab = section.getByRole('tab', { name: mobileLabel, exact: true });
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await expect(tab).toHaveText(mobileLabel, { useInnerText: true });
  const panel = section.getByRole('tabpanel');
  await expect(panel).toHaveCount(1);
  await expect(panel).toHaveAttribute('id', await tab.getAttribute('aria-controls'));
  await expect(panel).toHaveAccessibleName(mobileLabel);
  const heading = panel.locator('.pillar-copy h3');
  const body = panel.locator('.pillar-copy > p');
  await expect(heading).toHaveText(title, { useInnerText: true });
  await expect(body).toHaveText(example, { useInnerText: true });
  // Visibility in Playwright alone allows opacity:0 and a 1px clipping parent.
  for (const text of [heading, body]) {
    await expect(text).toBeInViewport({ ratio: 0.98 });
    await expect
      .poll(
        () =>
          text.evaluate((el) => {
            let opacity = 1;
            for (let node = el; node; node = node.parentElement) {
              const style = getComputedStyle(node);
              if (style.clipPath === 'inset(50%)' || style.visibility !== 'visible')
                return false;
              opacity *= Number(style.opacity);
            }
            return (
              opacity >= 0.95 &&
              el.scrollHeight <= el.clientHeight + 1 &&
              el.scrollWidth <= el.clientWidth + 1 &&
              parseFloat(getComputedStyle(el).fontSize) >= 16
            );
          }),
        { message: title + ' must be readable without another swipe' },
      )
      .toBe(true);
  }
  const action = panel.getByRole('link', { name: site.cta, exact: true });
  await expect(action).toHaveAttribute('href', '/demo?topic=' + topics[index]);
  await expect(action).toBeVisible();
  await action.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(action).toBeInViewport({ ratio: 0.99 });
  assert.ok(
    await action.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.width >= 44 &&
        r.height >= 44 &&
        el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      );
    }),
    title + ' demo action must be reachable and unobstructed',
  );
  await expect(tab).toHaveAttribute('aria-selected', 'true');
}

try {
  for (const [width, height] of [
    [320, 568],
    [390, 664],
    [390, 844],
    [768, 1000],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'no-preference',
    });
    const section = await load(page);
    const list = section.getByRole('tablist', { name: 'Platform capabilities' });
    await checkFlow(section);
    for (const [i, pillar] of pillars.entries()) {
      await alignRail(list);
      const tab = list.getByRole('tab', { name: phoneWorkflows[i].label, exact: true });
      await tapVisibleTab(page, section, tab);
      await checkPanel(section, i);
    }
    await alignRail(list);
    const tabs = list.getByRole('tab');
    await tabs.last().focus();
    for (const [key, i] of [
      ['Home', 0],
      ['ArrowRight', 1],
      ['End', 4],
      ['ArrowLeft', 3],
    ]) {
      await page.keyboard.press(key);
      await expect(tabs.nth(i)).toBeFocused();
      await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      await expect(tabs.nth(i)).toBeInViewport({ ratio: 0.98 });
    }
    // A change in browser chrome or a motion preference must not discard the choice.
    await page.setViewportSize({ width, height: height - 72 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await checkFlow(section);
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await alignRail(list);
    await tabs.nth(3).focus();
    await page.keyboard.press('Home');
    await checkPanel(section, 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await checkFlow(section);
    await page.close();
  }

  // Resize the same mounted page so stale animation styles and pin spacers are detected.
  const desktop = { width: 1440, height: 900 };
  const page = await browser.newPage({ viewport: desktop, reducedMotion: 'no-preference' });
  const section = await load(page);
  await expect(section).toHaveClass(/is-desktop-reel/);
  await page.setViewportSize({ width: 390, height: 844 });
  await checkFlow(section);
  await alignRail(section.getByRole('tablist'));
  await checkPanel(section, 0);
  await page.setViewportSize(desktop);
  await expect(section).toHaveClass(/is-desktop-reel/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await checkFlow(section);
  await page.close();
  assert.deepEqual(errors, []);
  console.log(
    'Passed mobile capability selection, readable copy, demo destinations, touch, keyboard, reduced motion and desktop resize.',
  );
} finally {
  await browser.close();
}
