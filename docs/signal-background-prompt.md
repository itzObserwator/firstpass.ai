# Still foliage signal background

Mode: built-in imagegen skill / image generation tool. The original generated PNG is preserved in the tool's generated-images directory. The website asset is a WebP encoding of that image, without any crop, recolouring or compositing.

Saved website asset: `public/images/blue-foliage-signal.webp` (44 KB).

Final generation prompt:

> Use case: photorealistic-natural. Asset type: background texture for the existing Firstpass product metric card. Create one portrait image, 2:3 aspect ratio. Extremely defocused close-up foliage in dappled natural sunlight, like looking through soft moss and leaves with a macro lens deliberately out of focus. Soft irregular diagonal bands of sunlit leaves from bottom-left to upper-right, with deep foliage shadows between them. Photographic bokeh and subtle organic detail, not an illustration or smooth gradient. Use the website's existing blue palette: rich indigo and muted cobalt shadows, pale periwinkle and cool lavender sunlight. The composition has a luminous diffuse upper-left, darker upper-right and lower half, with scattered soft diagonal patches of pale light in the middle. Medium-to-strong defocus, believable leaf shadows, no sharp leaf edges, no visible branch, no objects, no text, no UI, no chart, no border. This is just the still background; chart and typography will be drawn in code. Preserve subdued contrast so white text can be readable. Opaque full-bleed image.

The background is static on hover. The title, hatch ribbon, nodes and white value capsule are rendered separately in `components/visuals/journey-surface.tsx`. Hover selects from the existing patient-journey values; leaving restores the original 92% intake completion metric.
