# Quiet comparison background

The previous tall boulders competed with the table headers and comparison copy. This edit replaces them with a pale, nearly uniform image and a low desaturated foreground. Text styles remain unchanged.

Current asset: `public/images/comparison-terrain-quiet-v2.webp`, 1536 × 1024, WebP quality 88.
Original generated image preserved at `/Users/sravan/.codex/generated_images/01a2590e-2f01-7982-88ab-00db1cdde1ce/exec-089711f0-8161-4e46-884a-d4084a449720.png`.
Tool: built-in image generation, editing `public/images/comparison-terrain-v1.webp`.

Exact prompt:

> Edit this website background specifically for text legibility. Keep the same 1536x1024 landscape canvas and photorealistic natural moss/stone style, but completely redesign the composition: the upper 85% of the image must be a perfectly smooth, uniform pale cool gray (#e7e9ef), with absolutely no rocks, hills, shadows, mist, contrast, or texture. Remove the large boulders on both sides and through the middle. Confine a few small LOW rounded stones and subtle sparse sage-green moss to ONLY the bottom 15% of the canvas. Make that low foreground light, softly lit, desaturated, and quiet, with gently rolling low shapes, no dark crevices, no large cliffs, and no tall side formations. Important: no terrain may extend above y=870px of the 1024px canvas. The entire central and upper image will sit behind a comparison table and its headers, so it must remain completely calm and blank pale gray. No text, logo, interfaces or borders. This should still feel like premium subtle landscape photography, but with a huge clean gray expanse for readable text and only a delicate low foreground at the bottom edge.

`app/styles/comparison.css` retains the full composition instead of cover-cropping it upward on wide displays. The image fades in only near the bottom of the section. The existing reveal and source content remain intact.
