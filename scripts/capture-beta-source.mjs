import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto('https://firstpass.ai/beta/#top', {
  waitUntil: 'networkidle',
  timeout: 60000,
});
const data = await page.evaluate(() => {
  const norm = (s) => s?.replace(/\s+/g, ' ').trim() || '';
  const root = document.querySelector('main') || document.body;
  const clone = root.cloneNode(true);
  clone
    .querySelectorAll('header,footer,nav,script,style,svg,canvas,form')
    .forEach((e) => e.remove());
  const blocks = [];
  function visit(el) {
    const text = norm(el.textContent);
    if (!text) return;
    if (
      ['H1', 'H2', 'H3', 'H4', 'P', 'LI', 'BLOCKQUOTE', 'TH', 'TD', 'DT', 'DD'].includes(
        el.tagName,
      )
    ) {
      blocks.push({ tag: el.tagName, text });
      return;
    }
    if (
      !el.children.length ||
      [...el.children].every((c) =>
        ['SPAN', 'STRONG', 'B', 'EM', 'I', 'SMALL', 'BR', 'SUP', 'A'].includes(c.tagName),
      )
    ) {
      blocks.push({ tag: 'TEXT', text });
      return;
    }
    for (const node of el.childNodes) {
      if (node.nodeType === 1) visit(node);
      else if (node.nodeType === 3 && norm(node.textContent))
        blocks.push({ tag: 'TEXT', text: norm(node.textContent) });
    }
  }
  visit(clone);
  const append = (tag, text) => {
    const index = blocks.length;
    blocks.push({ tag, text: norm(text) });
    return index;
  };
  const hero = document.querySelector('h1');
  const heroTitleIndex = append('H1', hero.textContent);
  const heroDescriptionIndex = append('P', hero.parentElement.querySelector('p').textContent);
  const agents = [...document.querySelectorAll('#agents .show-item')].map((el) => ({
    titleIndex: append('H3', el.querySelector('b').textContent),
    categoryIndex: append('TEXT', el.querySelector('small').textContent),
    descriptionIndex: append('P', el.querySelector('.si-body').textContent),
  }));
  const journey = [...document.querySelectorAll('.journey .stage')].map((el) => ({
    titleIndex: append('H3', el.querySelector('.stage-h b').textContent),
    features: [...el.querySelectorAll('.row > span:first-child')].map((row) => ({
      titleIndex: append(
        'TEXT',
        [...row.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent)
          .join(''),
      ),
      descriptionIndex: append('P', row.querySelector('small').textContent),
    })),
  }));
  const copyrightIndex = append(
    'TEXT',
    [...document.querySelectorAll('footer span')].find((el) => el.textContent.includes('©'))
      .textContent,
  );
  return {
    heroTitleIndex,
    heroDescriptionIndex,
    agents,
    journey,
    copyrightIndex,
    title: document.title,
    url: location.href,
    blocks,
    links: [...document.querySelectorAll('a[href]')].map((e) => ({
      text: norm(e.textContent),
      url: e.href,
    })),
    sections: [...document.querySelectorAll('section')].map((s) => ({
      id: s.id,
      headings: [...s.querySelectorAll('h1,h2,h3')].map((h) => norm(h.textContent)),
    })),
    footer: document.querySelector('footer')?.innerText,
    text: root.innerText,
  };
});
await writeFile(
  new URL('../content/live/beta-current-source.json', import.meta.url),
  JSON.stringify({ capturedAt: new Date().toISOString(), ...data }, null, 2) + '\n',
);
console.log(
  `Captured ${data.blocks.length} source blocks, ${data.agents.length} agents and ${data.journey.length} journey stages from ${data.url}`,
);
await browser.close();
