# Firstpass comparison reference

Reference: uploaded Synex video, 26–31 seconds. The composition has a compact centered title, a short supporting paragraph, a continuous field of moss-covered boulders, a floating glass comparison panel, and a taller brand column. The brand column reveals first; the traditional column slides out from behind it after the panel settles.

This implementation honors the site's light-mode and blue palette requirements. All six positive capabilities and traditional descriptions come from `comparison.rows`, and the supporting paragraph is the existing `story.statement` from `content/firstpass.ts`. No finance claims, competitor availability claims, prices, or cost savings were added.

- `components/sections/comparison.tsx`: accessible table, raised column, viewport-based GSAP sequence, live reduced-motion support. The initial blur/upward reveal settles into the panel; rows and checks follow; the traditional column emerges last. Reverse scrolling restores the start. Live viewport measurements avoid stale offsets from preceding pinned sections.
- `app/styles/comparison.css`: light glass, blue brand column, responsive table proportions, complete foreground landscape. The source remains readable over the terrain.
- `scripts/check-comparison.mjs`: partial entry state, delayed traditional reveal, six source rows, raised column, reversal, reduced motion, mobile width and column alignment, full-width terrain, and browser errors.

## Landscape asset

Tool: built-in image generation.
Original retained at `/Users/sravan/.codex/generated_images/01a2590e-2f01-7982-88ab-00db1cdde1ce/exec-54a4b1bb-4517-4ec0-8132-56ff5f444e0a.png`.
Project asset: `public/images/comparison-terrain-v1.webp`, 1536 × 1024, WebP quality 90.

Exact prompt:

> Photorealistic wide landscape website background, 3:2 composition. A continuous foreground field of large rounded weathered boulders densely coated in natural short olive-green moss, close cinematic low camera angle, layered rocks across the entire width including the center, richly detailed rough stone and moss, dark crevices between rocks. Boulders fill the lower 50 percent, with a gently uneven horizon. Upper 50 percent is absolutely plain soft pale cool gray sky (#e6e8ed), no hills, trees or clouds. Soft overcast daylight, premium natural photography, realistic moss, calm neutral light-mode design. Foreground rocks darker at bottom edge with subtle depth. No text, logos, people, UI, border or watermark. This will be the full-width bottom terrain behind a floating product comparison table, so keep the sky spacious and uncluttered, rock heights strongest at outer sides with lower but visible rocks through the center.

The traditional column now displays “Absent” opposite each unified capability; the original traditional descriptions remain in hover titles. Firstpass retains its tick icons. This uses the existing six negative contrasts without inventing positive competitor capabilities.
