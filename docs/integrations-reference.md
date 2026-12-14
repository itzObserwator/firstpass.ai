# Integration arc reference

Reference: uploaded Synex video, especially the 20fps 23.4–24.6s exchange. The center highlight belongs to the carousel items. As the track advances left, the outgoing landscape capsule moves left, contracts, and reveals its provider mark. The incoming right-hand badge moves left, widens, and crossfades into the Firstpass landscape treatment. Two adjacent partially expanded items appear during the handoff. There is no separate fixed capsule or duplicate-image split animation.

`components/sections/integrations.tsx` lays out nine visual items: the eight integration names in `trust.integrations`, plus the Firstpass brand. Position, width, height, image opacity, and mark/brand opacity derive from each item's distance to the center. The handoff takes 0.55 seconds in a 3.2-second cycle, with a symmetric ease and a rest between advances. Elements wrap only at faded outer edges. Motion pauses offscreen and stops for reduced motion; hovering does not stop the exchange.

The eyebrow and clipped headline lines reveal first, followed by the arc and supporting copy. Entrance progress uses live viewport bounds to remain aligned after upstream pinned sections add spacing. The existing Firstpass heading, eight provider names, caption, and description remain unchanged. Provider marks are typographic treatments, not official downloaded logos. No invented integration counts or financial claims are used.

## Landscape artwork

Tool: built-in image generation. Original preserved at `/Users/sravan/.codex/generated_images/01a2590e-2f01-7982-88ab-00db1cdde1ce/exec-5ba943e7-1025-41ca-83df-e863ca88bfe2.png`.
Project asset: `public/images/integration-landscape-v1.webp`, encoded at 1024px wide, quality 88.

Exact prompt:

> Create one photorealistic wide 3:1 nature photograph for a website capsule. A lush miniature forest of a moss-covered twisted stump and weathered roots, tiny fern leaves and climbing stems against a smooth misty blue-gray sky. Composition: a large arching mossy root rises in the middle-right, long weathered wood across the bottom, tiny greenery around the edges. Detailed dark brown bark and deep natural green moss, soft daylight, realistic photography. A full rectangular image with edge-to-edge scenery, no capsule border. It will be cropped at 340 by 90 pixels behind white text, so keep the center mid-dark and the sky mostly in the upper quarter. No text, no logo, no UI, no watermarks.

## Verification

`node scripts/check-integrations.mjs` checks source content, actual movement and contraction of the outgoing item, movement and expansion of the incoming item, two-item crossfade during the exchange, full incoming capsule width, resting positions, entrance reversal, reduced motion, mobile overflow, and browser errors. Mid-exchange and resting screenshots are saved under `/tmp/firstpass-integrations-exchange.png` and `/tmp/firstpass-integrations-desktop.png`.

## Human motion-blur capsule

The expanded Firstpass capsule now uses `public/images/integration-human-blur-v1.webp`: an anonymous walking human with photographic motion trails in Firstpass violet, lavender and periwinkle. The generated background replaces the nature photograph for this capsule only. The white mark and `firstpass ai` remain separate HTML/SVG layers, so the existing text stays crisp throughout the carousel expansion. The provider names, capsule dimensions and motion are unchanged. The image is decorative, not a customer or patient endorsement. The original landscape asset remains available for other existing compositions.

The current capsule uses `integration-human-blur-v2.webp`: a front-facing anonymous white adult portrait with a horizontal eye-level blur band, violet edge lighting and lavender trails. It follows the subsequent portrait reference; the live white Firstpass mark/text remain overlaid separately. The earlier walking-human background is retained as a prior asset.

The mobile center capsule is now 196 × 66px (previously 170 × 58px), with 20px brand text and a 15 × 20px mark. Adjacent badges move farther outward during expansion to keep the larger capsule clear. Desktop dimensions remain 340 × 90px.
