import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import sharp from 'sharp';

// Capture consecutive rendered frames. Sparse screenshots can miss the shimmer
// caused by repeatedly bending thousands of already-grown, subpixel blades.
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const branch = process.argv.includes('--branch');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const deviceScaleFactor of [1, 2]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor,
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page
      .locator(branch ? '.branch-terrain.is-ready' : '.hero-terrain.is-ready')
      .waitFor();
    if (branch) {
      const start = await page
        .locator('#capabilities')
        .evaluate((el) => el.parentElement.getBoundingClientRect().top + scrollY);
      await page.evaluate((y) => scrollTo(0, y + 650), start);
    }
    await page.waitForTimeout(3500);
    const session = await page.context().newCDPSession(page);
    const frames = [];
    session.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
      frames.push({ buffer: Buffer.from(data, 'base64'), time: metadata.timestamp });
      session.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await session.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 85,
      maxWidth: 1440,
      maxHeight: 960,
      everyNthFrame: 1,
    });
    // Use the animation clock for identical physical cursor speed at any refresh rate.
    await page.evaluate(
      async (isBranch) =>
        new Promise((resolve) => {
          let started;
          function move(now) {
            started ??= now;
            const seconds = (now - started) / 1000;
            document.querySelector(isBranch ? '#capabilities' : '.hero-section').dispatchEvent(
              new PointerEvent('pointermove', {
                clientX: isBranch
                  ? 450 + Math.sin(seconds * 3.5) * 40
                  : 1300 + Math.sin(seconds * 3.5) * 70,
                clientY: isBranch
                  ? 550 + Math.cos(seconds * 3.5) * 25
                  : 810 + Math.cos(seconds * 3.5) * 45,
                pointerType: 'mouse',
                bubbles: true,
              }),
            );
            if (seconds < 4) requestAnimationFrame(move);
            else resolve();
          }
          requestAnimationFrame(move);
        }),
      branch,
    );
    await session.send('Page.stopScreencast');
    assert.ok(frames.length > 60, 'Capture enough consecutive frames to detect flicker');
    const differences = [];
    let previous;
    let previousTime;
    let previousCoverage;
    const started = frames[0].time;
    for (const frame of frames) {
      const pixels = await sharp(frame.buffer)
        .extract(
          branch
            ? { left: 365, top: 485, width: 180, height: 180 }
            : { left: 1200, top: 700, width: 200, height: 240 },
        )
        .removeAlpha()
        .raw()
        .toBuffer();
      let difference = 0;
      let coverage = 0;
      for (let i = 0; i < pixels.length; i += 3) {
        if (pixels[i + 1] > pixels[i] + 10 && pixels[i + 1] > pixels[i + 2] + 20) coverage++;
        if (previous) difference += Math.abs(pixels[i + 1] - previous[i + 1]);
      }
      if (branch && frame.time - started > 1.2)
        assert.ok(coverage > 1000, 'Stability measurement includes visibly grown moss');
      if (previous && frame.time - started > 1.2) {
        assert.ok(
          coverage > previousCoverage * 0.85,
          'No abrupt disappearance of standing grass',
        );
        // Normalize to a 60Hz interval if screencasting skips a frame.
        const elapsed = Math.max(1 / 60, frame.time - previousTime);
        differences.push(difference / (pixels.length / 3) / (elapsed * 60));
      }
      previous = pixels;
      previousTime = frame.time;
      previousCoverage = coverage;
    }
    differences.sort((a, b) => a - b);
    const median = differences[Math.floor(differences.length * 0.5)];
    const p95 = differences[Math.floor(differences.length * 0.95)];
    console.log(
      `DPR ${deviceScaleFactor}: ${frames.length} frames, shimmer median ${median.toFixed(2)}, p95 ${p95.toFixed(2)}`,
    );
    // The reproduced defect measured median 9.03 / p95 9.95 at DPR 2.
    assert.ok(
      median < 5 && p95 < 6,
      'Established grass must remain visually stable during continuous hover',
    );
    await page.close();
  }
  console.log('Passed: continuous hover stays stable at standard and retina resolution.');
} finally {
  await browser.close();
}
