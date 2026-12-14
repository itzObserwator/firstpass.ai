import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const url = 'https://firstpass.ai/#/testimonials';
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  assert.equal(response.status(), 200);
  const source = await page.evaluate(() => {
    const norm = (s) => s.replace(/\s+/g, ' ').trim();
    const root = document.querySelector('main');
    return {
      id: 'testimonials',
      blocks: [...root.querySelectorAll('h1,h2,h3,p')].map((el) => ({
        tag: el.tagName,
        text: norm(el.textContent),
      })),
      links: [...document.querySelectorAll('a[href]')].map((el) => ({
        text: norm(el.textContent),
        url: el.href,
      })),
    };
  });
  const variants = [];
  for (let i = 0; i < 5; i++) {
    await page
      .getByRole('button', { name: `Go to testimonial ${i + 1}`, exact: true })
      .click();
    await page.waitForTimeout(1400);
    variants.push(
      await page.evaluate(() => {
        const norm = (s) => s.replace(/\s+/g, ' ').trim();
        const quote = document.querySelector('blockquote');
        const after = [];
        for (let el = quote.nextElementSibling; el; el = el.nextElementSibling)
          after.push(...[...el.querySelectorAll('p')].map((p) => norm(p.textContent)));
        return { quote: norm(quote.textContent), after };
      }),
    );
  }
  assert.equal(new Set(variants.map((v) => v.quote)).size, 5);
  await writeFile(
    new URL('../content/live/testimonials-current-source.json', import.meta.url),
    JSON.stringify(
      { ...source, url, capturedAt: new Date().toISOString(), variants },
      null,
      2,
    ) + '\n',
  );
  console.log(
    'Captured five distinct live testimonials with original attribution and report links.',
  );
} finally {
  await browser.close();
}
