import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const errors = [],
  models = [];
async function seek(page, locator) {
  await locator.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.4,
      behavior: 'instant',
    }),
  );
  await page.waitForTimeout(1000);
}
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (/\.(glb|gltf)(\?|$)|\/models\//.test(r.url())) models.push(r.url());
  });
  await page.goto(origin + '/platform', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  const heroNode = page.locator('.platform-cover-card').first();
  const initial = await heroNode.evaluate(
    (el) => new DOMMatrix(getComputedStyle(el).transform).m42,
  );
  await page.evaluate(() => scrollTo({ top: 700, behavior: 'instant' }));
  await page.waitForTimeout(1000);
  const moved = await heroNode.evaluate(
    (el) => new DOMMatrix(getComputedStyle(el).transform).m42,
  );
  assert.ok(Math.abs(initial - moved) > 8, 'Hero graphic moves with scroll');
  const steps = page.locator('.capability-step');
  await seek(page, steps.nth(3));
  await expect(page.locator('.capability-layout')).toHaveAttribute('data-active', '3');
  await seek(page, steps.first());
  await expect(page.locator('.capability-layout')).toHaveAttribute('data-active', '0');
  assert.equal(await page.locator('.pin-spacer').count(), 0, 'Uses native sticky layout');
  const agents = page.getByRole('tablist', { name: 'AI agent library' });
  await agents.getByRole('tab').last().click();
  await expect(page.locator('.agent-panel:visible h3')).toHaveText('Growth Agent');
  await agents.getByRole('tab').last().press('Home');
  await expect(page.locator('.agent-panel:visible h3')).toHaveText('Patient Access Agent');
  await seek(page, page.locator('#integrations .essential-card').last());
  await expect(page.locator('#integrations .essential-card').last()).toHaveCSS('opacity', '1');
  await page.goto(origin + '/client-stories', { waitUntil: 'networkidle' });
  await expect(page.locator('blockquote')).toHaveCount(5);
  await expect(page.locator('.story-speaker-kind').first()).toHaveText('Founder & CEO');
  assert.equal(new Set(await page.locator('blockquote').allTextContents()).size, 5);
  assert.equal(await page.locator('canvas').count(), 0);
  const frames = page.locator('.story-frame');
  await seek(page, frames.nth(3));
  await expect(page.locator('.story-layout')).toHaveAttribute('data-active', '3');
  await expect(frames.nth(3)).toHaveCSS('opacity', '1');
  await seek(page, frames.nth(1));
  await expect(page.locator('.story-layout')).toHaveAttribute('data-active', '1');
  await expect(page.getByRole('link', { name: 'View report', exact: true })).toHaveAttribute(
    'href',
    'https://vectramind.com/KLAS_Research_FirstLook_Report_2026/',
  );
  await page.screenshot({ path: '/tmp/firstpass-stories-scroll-verified.png' });
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(origin + '/platform', { waitUntil: 'networkidle' });
    for (const [name, panel] of [
      ['Platform capabilities', '.capability-step'],
      ['Patient journey stages', '.journey-visual-card'],
      ['AI agent library', '.agent-panel'],
    ]) {
      const tabs = page.getByRole('tablist', { name });
      for (const tab of await tabs.getByRole('tab').all()) {
        await tab.click();
        await expect(page.locator(panel + ':visible')).toHaveCount(1);
        const associated = await tab.getAttribute('aria-controls');
        await expect(page.locator(`[id="${associated}"]`)).toBeVisible();
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          width + 'px panel fits',
        );
      }
      await tabs.getByRole('tab').last().press('Home');
      await expect(tabs.getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
    }
    await page.goto(origin + '/client-stories', { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tablist', { name: 'Client stories' });
    for (const tab of await tabs.getByRole('tab').all()) {
      await tab.click();
      await expect(page.locator('.story-frame:visible')).toHaveCount(1);
      await expect(page.locator('.story-frame:visible')).toHaveCSS('opacity', '1');
    }
    await tabs.getByRole('tab').last().press('Home');
    await expect(tabs.getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const route of ['/platform', '/client-stories']) {
    await page.goto(origin + route, { waitUntil: 'networkidle' });
    const footer = page.locator('.experience-shared-footer #contact');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toHaveAttribute('data-reveal-state', 'ready', { timeout: 8000 });
    await page.evaluate(() =>
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect(footer.locator('.contact-reference-landscape')).toHaveAttribute(
      'data-reveal-state',
      'ready',
      { timeout: 8000 },
    );
    assert.ok(
      await footer
        .locator('.contact-reference-waves')
        .evaluate((el) => el.complete && el.naturalWidth > 0),
    );
  }
  const nojs = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await nojs.goto(origin + '/platform');
  await expect(nojs.locator('.capability-step:visible')).toHaveCount(5);
  await expect(nojs.locator('.journey-visual-card:visible')).toHaveCount(3);
  await expect(nojs.locator('.agent-panel:visible')).toHaveCount(8);
  await nojs.goto(origin + '/client-stories');
  await expect(nojs.locator('blockquote:visible')).toHaveCount(5);
  assert.deepEqual(errors, []);
  assert.deepEqual(models, []);
  console.log(
    'Passed: actual hero parallax; forward/reverse capability and quote scroll selection; revealed connected cards; agent keyboard controls; all capability/journey/agent/story tabs at 320/390/768px; reduced-motion and no-JavaScript access; five unique quotes; the landing contact/wave footer on both pages; zero 3D requests or browser errors.',
  );
} finally {
  await browser.close();
}
