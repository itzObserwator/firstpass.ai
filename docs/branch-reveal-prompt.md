# Bare branch and surface grass reveal

Reference: `f3318956be870ef03dcb9b5ce6cd674e.mp4`, branch interaction around 12–16 seconds. The reference shows bare flowing wood, a dense short green cushion spreading around the pointer, then receding. The branch stays stationary.

## Artwork

Tool: built-in image generation, transparent edit of `public/images/moss-branch.webp`.
Original output preserved at `/Users/sravan/.codex/generated_images/01a2590e-2f01-7982-88ab-00db1cdde1ce/exec-79667abd-b248-4396-b4f0-2a15d2ba586b.png`.
Web asset: `public/images/bare-branch-v2.webp` (2172 × 724, alpha preserved, WebP quality 92).

Exact prompt:

> Edit the supplied transparent branch cutout. Remove ALL moss, grass, lichens, green vegetation and coloured edge fringes, replacing only those areas with clean natural weathered wood that continues the existing flowing grain and deep ridges. Preserve the branch's exact overall location, long sweeping S-curve, camera angle, central split, lighting, photorealistic texture, and composition. The branch enters from bottom-left, arches upward through the left third, runs lower through the middle, and rises diagonally out of the upper-right edge. Retain the natural tapering edges and small broken tip beneath the right middle. Preserve the existing 3:1 wide canvas and transparency, without adding margins or shifting/resizing the branch. It must look like bare pale silver-brown driftwood, with rich flowing longitudinal grain, no vegetation anywhere, no grey moss cushions or green specks, no backdrop, no shadow on a backdrop. This is the clean base for a procedural moss/grass reveal, so the wood must be completely bare. No text or interface. Actual transparent alpha background.

## Interaction

`components/visuals/hero-terrain.tsx` renders the fixed photograph and a shadowed, mottled moss undercoat beneath 38,000 leafy moss shoots. A branch-specific fading mask spreads from 140 to 220 CSS pixels. The existing outward growth wave raises the leading edge without repeatedly disturbing established blades.

`components/visuals/grass-geometry.ts` samples only opaque wood. Each shoot has four pairs of lanceolate leaves and a thin stem, with varied heights, rotation, and wood-driven root shading. Branch shoots point outward according to their position between the upper and lower silhouettes. This wraps the cushion around both sides. The hero uses its existing default dimensions and upright orientation.

`lib/growth-trail.ts` accepts an optional footprint/decay profile; its default rock settings are unchanged. The photograph does not translate, tilt, or move with the pointer. Cards retain their separate tilt behavior. Reduced motion uses the clean static image.

Validation: branch hover/recession, visible lower-silhouette growth, fixed artwork bounds, card tilt, metric hover, reduced motion, hero regression, growth-wave continuity, content provenance, and production build.

The branch uses a separate deep olive root / green leaf / pale tip palette. Coherent cushion noise breaks up the base layer; the wood grain remains visible in gaps. No raster asset was changed for this refinement. Run `node scripts/check-hover-stability.mjs --branch` for consecutive-frame branch checks at both DPR 1 and DPR 2.
