import { chromium, devices, expect, webkit } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = (process.env.PREVIEW_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const matrix = [
  ['iphone-max', webkit, devices['iPhone 16 Pro Max']],
  ['iphone-wide', webkit, devices['iPhone 16 Pro Max landscape']],
  ['iphone-se', webkit, devices['iPhone SE']],
  ['galaxy', chromium, devices['Galaxy S24']],
  [
    'android',
    chromium,
    {
      ...devices['Galaxy S24'],
      viewport: { width: 412, height: 780 },
      screen: { width: 412, height: 915 },
    },
  ],
];
const topics = ['access', 'communication', 'payments', 'feedback', 'recall'];

async function run([id, engine, profile]) {
  const result = {
    id,
    engine: engine.name(),
    viewport: profile.viewport,
    passed: [],
    issues: [],
    screenshots: [],
  };
  let browser;
  try {
    browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
    const page = await browser.newPage({ ...profile, reducedMotion: 'no-preference' });
    page.setDefaultTimeout(5000);
    page.setDefaultNavigationTimeout(20000);
    page.on('pageerror', (e) => result.issues.push(e.message));
    await page.route('**/api/request-demo*', async (route) => {
      result.issues.push('Unexpected demo request blocked');
      await route.abort();
    });
    const check = async (label, task) => {
      try {
        await task();
        result.passed.push(label);
      } catch (error) {
        result.issues.push(label + ': ' + error.message.slice(0, 380));
      }
    };
    const shot = async (label, selector) => {
      if (selector)
        await page
          .locator(selector)
          .first()
          .evaluate((el) => {
            const top =
              document.querySelector('.site-header').getBoundingClientRect().bottom + 16;
            scrollBy({ top: el.getBoundingClientRect().top - top, behavior: 'instant' });
          });
      await page.waitForTimeout(selector ? 750 : 350);
      const path = '/tmp/fp-engine-' + id + '-' + label + '.png';
      await page.screenshot({ path, scale: 'css' });
      result.screenshots.push(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.ok(overflow <= 1, label + ' horizontal overflow ' + overflow + 'px');
    };
    const visit = async (route, label) => {
      const response = await page.goto(base + route, { waitUntil: 'load' });
      assert.ok(response.ok(), route + ' HTTP ' + response.status());
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await shot(label);
    };
    const select = async (tab) => {
      await tab.tap();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
    };

    await check('home', () => visit('/', 'home'));
    await check('rooms', async () => {
      const hero = page.locator('.hospital-hero');
      const tabs = hero.getByRole('tab');
      await expect(tabs).toHaveCount(3);
      for (const i of [1, 2, 0]) {
        await select(tabs.nth(i));
        await expect(hero).toHaveAttribute(
          'data-stop',
          ['reception', 'opd', 'diagnostics'][i],
        );
      }
    });
    await check('journey', async () => {
      await shot('journey', '#journey');
      const journey = page.locator('#journey');
      const tabs = journey.getByRole('tab');
      if (profile.viewport.width > 800 && !(await tabs.count())) {
        await expect(journey.locator('.journey-column:visible')).toHaveCount(3);
        return;
      }
      await expect(tabs).toHaveCount(3);
      for (const i of [1, 2, 0]) {
        await select(tabs.nth(i));
        await expect(journey.locator('.journey-column:visible h3')).toBeVisible();
      }
    });
    await check('workflows', async () => {
      await shot('workflows', '#capabilities');
      const section = page.locator('#capabilities');
      const tabs = section.getByRole('tab');
      await expect(tabs).toHaveCount(5);
      for (const i of [0, 1, 3, 4, 2]) {
        await select(tabs.nth(i));
        const panel = section.locator('.pillar-slide:visible');
        await expect(panel).toHaveCount(1);
        await expect(panel.locator('.pillar-copy h3')).toBeVisible();
        await expect(panel.locator('.pillar-copy > p')).toBeVisible();
        await expect(panel.locator('.pillar-metric-action')).toHaveAttribute(
          'href',
          '/demo?topic=' + topics[i],
        );
      }
      await shot('payment', '#capabilities [role=tablist]');
    });
    for (const section of ['trust', 'integrations', 'why', 'demo']) {
      await check(section, () => shot('home-' + section, '#' + section));
    }
    await check('payment CTA', async () => {
      const section = page.locator('#capabilities');
      await select(section.getByRole('tab').nth(2));
      await section.locator('.pillar-slide:visible .pillar-metric-action').tap();
      await expect(page).toHaveURL(/\/demo\?topic=payments$/);
      await expect(page.getByLabel('Demo focus')).toHaveValue('Copay collection by text link');
    });
    await check('form', async () => {
      if (new URL(page.url()).pathname !== '/demo') await visit('/demo', 'demo-direct');
      await expect(page.getByRole('form')).toBeVisible();
      await shot('demo');
      await page.getByLabel('Full name').fill('Preview Test');
      await page.getByLabel('Work email').fill('preview@example.com');
      await expect(page.getByLabel('Work email')).toHaveValue('preview@example.com');
    });
    await check('navigation', async () => {
      const menu = page.getByRole('button', { name: 'Open navigation' });
      if (await menu.isVisible()) {
        await menu.tap();
        await shot('menu');
      }
      await page.locator('#main-navigation a[href="/platform"]').tap();
      await expect(page).toHaveURL(/\/platform$/);
    });
    await check('platform', () => visit('/platform', 'platform'));
    await check('agents', async () => {
      await shot('agents', '#agents');
      // A translucent scrolled header can show page copy through the logo,
      // especially on WebKit while the compositor suspends backdrop blur.
      await expect(page.locator('.site-header')).toHaveCSS(
        'background-color',
        'rgb(252, 252, 254)',
      );
      await expect(page.locator('#agents h2').first()).toHaveCSS('filter', 'none');

      const tabs = page.getByRole('tablist', { name: 'AI agent library' }).getByRole('tab');
      await expect(tabs).toHaveCount(8);
      await select(tabs.nth(3));
      const panel = page.locator('.agent-panel:visible');
      await expect(panel.locator('h3')).toBeVisible();
      await expect(panel.locator('.agent-demo')).toHaveAttribute(
        'href',
        /^\/demo\?topic=agents&agent=/,
      );
      await shot('agent-detail', '.agent-panel:visible');
    });
    await check('stories', () => visit('/client-stories', 'stories'));
    await check('security', () => visit('/security', 'security'));
  } catch (error) {
    result.issues.push(error.message.slice(0, 450));
  } finally {
    await browser?.close();
  }
  const { width, height } = result.viewport;
  console.log(
    id,
    result.engine,
    width + 'x' + height,
    result.passed.length + ' passed',
    result.issues,
  );
  return result;
}

const results = await Promise.all(matrix.map(run));
await writeFile('/tmp/fp-engines.json', JSON.stringify({ base, results }, null, 2));
console.log('Evidence in /tmp/fp-engines.json and /tmp/fp-engine-*.png');
if (results.some((result) => result.issues.length)) process.exitCode = 1;
