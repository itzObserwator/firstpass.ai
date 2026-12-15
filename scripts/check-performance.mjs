import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';

// Production resource/behavior budgets; timings are evidence, not flaky pass thresholds.
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 3 : 1,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: mobile ? 4 : 1 });
    await page.addInitScript(() => {
      window.loadingMetrics = { lcp: 0, cls: 0, longTasks: [] };
      new PerformanceObserver((list) =>
        list.getEntries().forEach((entry) => {
          window.loadingMetrics.lcp = entry.startTime;
        }),
      ).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) =>
        list.getEntries().forEach((entry) => {
          if (!entry.hadRecentInput) window.loadingMetrics.cls += entry.value;
        }),
      ).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) =>
        list.getEntries().forEach((entry) => {
          window.loadingMetrics.longTasks.push(entry.duration);
        }),
      ).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(base, { waitUntil: 'load' });
    await expect(page.locator('.hospital-model')).toHaveAttribute('data-model-mode', 'model', {
      timeout: 60000,
    });
    await page.waitForTimeout(1200);
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.locator('.logo-wave canvas')).toHaveCount(0);
    const result = await page.evaluate(() => ({
      ...window.loadingMetrics,
      resources: performance.getEntriesByType('resource').map((entry) => ({
        name: entry.name.replace(location.origin, ''),
        encodedBytes: entry.encodedBodySize,
        decodedBytes: entry.decodedBodySize,
      })),
    }));
    const model = result.resources.find((entry) =>
      entry.name.endsWith('firstpass-hospital-v4.glb'),
    );
    assert.ok(
      model && model.decodedBytes < 5_000_000,
      'Detailed hospital must load within its texture budget',
    );
    const totalBytes = result.resources.reduce(
      (total, entry) => total + entry.encodedBytes,
      0,
    );
    assert.ok(totalBytes < 5_800_000, `Initial resources exceed 5.8 MB: ${totalBytes}`);
    assert.ok(
      !result.resources.some((entry) => entry.name.endsWith('logo-wave.webp')),
      'Below-fold wave image should be lazy',
    );
    assert.ok(result.cls < 0.05, `Unexpected initial layout shift: ${result.cls}`);
    assert.deepEqual(errors, []);
    results.push({ device: mobile ? 'mobile' : 'desktop', ...result, totalBytes });
    if (!mobile) {
      await page.locator('#capabilities').scrollIntoViewIfNeeded();
      await expect(page.locator('.logo-wave')).toHaveClass(/is-ready/, { timeout: 60000 });
    }
    await context.close();
  }
  await writeFile('/tmp/firstpass-performance-check.json', JSON.stringify(results, null, 2));
  console.log(
    'Passed desktop/mobile resource budgets, stable hero layout, real hospital rendering, and deferred wave startup. Measurements: /tmp/firstpass-performance-check.json',
  );
} finally {
  await browser.close();
}
