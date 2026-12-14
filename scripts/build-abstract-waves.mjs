import { writeFile } from 'node:fs/promises';

// Research-led continuous flow surface. This is a single broad field, not
// separate tubes. All curves extend outside the viewport and fade in depth.
// References and design decisions: docs/abstract-wave-research.md.
const W = 1920;
const H = 700;
const n = (value) => Number(value.toFixed(2));
const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
const blend = (a, b, amount) => a.map((v, i) => v + (b[i] - v) * amount);

function surface(u, v, footer) {
  const valley = Math.sin(Math.PI * clamp(u)) ** 2;
  const phase = footer ? 0.45 : -0.2;
  // Tall shoulders sweep down into an open central valley, matching the
  // reference silhouette while retaining the translucent surface treatment.
  const far = -145 + 680 * valley + 28 * Math.sin(2 * Math.PI * u + phase);
  const near = 780 + 40 * Math.sin(2 * Math.PI * u + phase);
  const fold =
    62 * Math.sin(2 * Math.PI * u + v * 2.4 + phase) * Math.sin(Math.PI * v) +
    18 * Math.sin(4 * Math.PI * u - v * 1.8) * Math.sin(Math.PI * v) ** 2;
  const foreground =
    -62 * Math.sin(2 * Math.PI * u - 0.3) * Math.exp(-(((v - 0.79) / 0.17) ** 2));
  return far + (near - far) * v ** 0.86 + fold + foreground;
}
function derivative(u, v, footer) {
  return (surface(u + 0.001, v, footer) - surface(u - 0.001, v, footer)) / 0.002;
}
function curve(v, footer, reverse = false) {
  const us = Array.from({ length: 13 }, (_, i) => -0.12 + (1.24 * i) / 12);
  if (reverse) us.reverse();
  let path = `${reverse ? 'L' : 'M'}${n(us[0] * W)} ${n(surface(us[0], v, footer))}`;
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1];
    const b = us[i];
    const d = (b - a) / 3;
    path += `C${n((a + d) * W)} ${n(surface(a, v, footer) + derivative(a, v, footer) * d)} ${n((b - d) * W)} ${n(surface(b, v, footer) - derivative(b, v, footer) * d)} ${n(b * W)} ${n(surface(b, v, footer))}`;
  }
  return path;
}
function envelope(v) {
  // The surface resolves into the section background, with no rectangular edge.
  return Math.sin(Math.PI * clamp(v / 1.08)) ** 0.75;
}
function color(u, v, footer) {
  const fold = Math.sin(2 * Math.PI * u + 2.4 * v + (footer ? 0.45 : -0.2));
  const depth = Math.exp(-(((v - 0.58) / 0.31) ** 2));
  const illumination = clamp(0.44 + fold * 0.22 + 0.18 * Math.cos(4 * Math.PI * u - v));
  const base = blend([208, 205, 247], [158, 150, 221], depth * 0.55);
  return `rgb(${blend(base, [249, 250, 255], illumination).map(Math.round).join(',')})`;
}
function artwork(footer = false) {
  const strips = 60;
  const gradients = [];
  const patches = [];
  for (let i = 0; i < strips; i++) {
    const a = (i / strips) * 1.08;
    const b = ((i + 1) / strips) * 1.08;
    const v = (a + b) / 2;
    gradients.push(
      `<linearGradient id="surface-${i}" x1="0" y1="0" x2="1920" y2="0" gradientUnits="userSpaceOnUse">${Array.from({ length: 9 }, (_, j) => `<stop offset="${j / 8}" stop-color="${color(j / 8, v, footer)}"/>`).join('')}</linearGradient>`,
    );
    patches.push(
      `<path d="${curve(a, footer)}${curve(b + 0.0005, footer, true)}Z" fill="url(#surface-${i})" opacity="${n(envelope(v) * 0.75)}"/>`,
    );
  }
  const contours = Array.from({ length: 56 }, (_, i) => {
    // Perspective spacing compresses towards the far edge.
    const v = 0.025 + (i / 55) ** 1.4 * 1.01;
    const highlight = i % 8 === 3;
    return `<path d="${curve(v, footer)}" stroke="${highlight ? '#ffffff' : '#8878c8'}" stroke-opacity="${n(envelope(v) * (highlight ? 0.72 : 0.22))}" stroke-width="${highlight ? 1.45 : 0.7}"/>`;
  }).join('\n');
  // A few longitudinal threads reveal that the waves form one connected surface.
  const threads = Array.from({ length: 18 }, (_, i) => {
    const start = -0.1 + (i / 17) * 1.2;
    const points = Array.from({ length: 61 }, (_, j) => {
      const v = 0.025 + (j / 60) * 1.04;
      const u = start + 0.065 * Math.sin(Math.PI * v) * Math.sin(start * 5 + v);
      return `${j ? 'L' : 'M'}${n(u * W)} ${n(surface(u, v, footer))}`;
    }).join('');
    return `<path d="${points}" stroke="#9586cf" stroke-opacity=".085" stroke-width=".7" mask="url(#thread-fade)"/>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" fill="none">
<defs>
${gradients.join('\n')}
<radialGradient id="atmosphere"><stop stop-color="#beb8f0" stop-opacity=".18"/><stop offset="1" stop-color="#beb8f0" stop-opacity="0"/></radialGradient>
<linearGradient id="fade" x1="0" y1="170" x2="0" y2="740" gradientUnits="userSpaceOnUse"><stop stop-color="white" stop-opacity="0"/><stop offset=".35" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<mask id="thread-fade"><path d="M0 0H1920V700H0Z" fill="url(#fade)"/></mask>
<linearGradient id="resolve" x1="0" y1="0" x2="0" y2="700" gradientUnits="userSpaceOnUse"><stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/><stop offset=".76" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<mask id="field-resolve"><path d="M0 0H1920V700H0Z" fill="url(#resolve)"/></mask>
</defs>
<g mask="url(#field-resolve)">
<ellipse cx="1050" cy="510" rx="1050" ry="250" fill="url(#atmosphere)"/>
${patches.join('\n')}
${threads}
${contours}
</g>
</svg>\n`;
}
await Promise.all([
  writeFile('public/images/comparison-abstract-waves.svg', artwork()),
  writeFile('public/images/footer-abstract-waves.svg', artwork(true)),
]);
console.log('Created continuous translucent flow fields for comparison and footer.');
