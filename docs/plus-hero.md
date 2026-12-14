# Soft plus artwork — current hero

Reference: `/Users/sravan/Downloads/original-5d85bfc25454066460f29d7b119feacb.mp4`, 1600 × 1200, 15.733 seconds. The earlier still did not establish animation; this clip is the movement reference.

## Observed opening

The actual webpage occupies x≈80–1520, y≈190–1010 inside the recording; the grey surround is presentation framing. At 0 seconds the sharp white crosses sit at the lower left/right sides, coloured objects behind and smaller defocused silhouettes farther back. Between 0 and 0.5 seconds the left foreground cross turns towards upright; the right cross turns less. At approximately 0.6 seconds normal page scrolling begins. By 1.25 seconds only the bottoms of the white crosses remain at the top edge. The reference does not pin this hero or sweep the crosses down/out. The second content panel appears around 1.5–2 seconds.

## Implementation

Keep the existing Firstpass headline, dashboard, colours and section layout. Each side contains separate white foreground, violet middle, blurred white rear and blurred violet far elements. White/violet image assets are independently movable; the former joined-cluster image is no longer rendered. Initial positions are proportions of the hero, rather than the video’s grey frame. The live dashboard remains above the artwork so metrics stay readable.

Scroll rotates the left foreground by −28° and the right by +8°, with a slight increase in foreground scale. Foreground offsets move up slightly; rear/far offsets lag normal page scroll by 44/65px. There is no added horizontal exit. Reverse scrolling restores the composition. The original dashboard advance is retained. Motion is an adaptation to the preserved Firstpass layout, not a claim of pixel-identical video playback or measured original scroll distances.

Touch, reduced-motion, disabled-WebGL and no-JavaScript views retain the native image layers. Reduced motion does not apply the scroll transforms. No WebGL is used in this hero.

## Assets and prompts

Built-in image-generation tool, using the actual opening frame as edit reference:

- `public/images/hero-plus-white-v2.webp`: clean cutout of only the lower-right white cross; preserve diagonal rounded silhouette, perspective, soft gray shading, matte ceramic lighting; remove all text/background/other objects; transparent square canvas with margins.
- `public/images/hero-plus-violet-v2.webp`: isolate the orange middle cross in the reference; preserve rounded arms, perspective and sculptural depth; complete occluded portion; change material to Firstpass #5145ED with lavender highlights; transparent square canvas, no other objects.

PNG masters are saved alongside the WebP assets. Optimized images are 850px square. The earlier `hero-soft-pluses-v1` cluster is retained as an unused source variant.

## Checks

`npm run test:hero` verifies loaded independent layers, foreground rotation and upward exit, differential depth, absence of horizontal sweep, scroll reversal, dashboard values, five widths, reduced motion and no-JavaScript fallback. `test:audit`, typecheck and production build cover the existing site constraints.
