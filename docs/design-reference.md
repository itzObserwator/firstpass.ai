# Synex video analysis and Firstpass adaptation

Reference: the user-provided 37.14-second, 1600 × 1200 screen recording. The browser viewport within that recording is the design reference; the surrounding desktop wallpaper and browser chrome are not part of the website.

![Reference frames at roughly three-second intervals](./reference-overview.jpg)

## Observed sequence

| Video time | Visual composition                                                                                  | Motion visible in the recording                                                                 | Firstpass implementation                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 0–5s       | Centered two-line heading; pale first line; darker second line; large dashboard between mossy rocks | Initial soft text reveal; dashboard data animation; natural foreground depth                    | Hero with exact Firstpass headline, original beta dashboard data, generated rock foreground and scroll parallax |
| 6–10s      | Left-aligned editorial heading followed by three equal visual cards                                 | Staggered panel entry; UI cards rise above blurred blue, green and warm image panels            | Before/during/after-care journey cards with original task copy                                                  |
| 11–16s     | A large moss-covered curved branch behind a translucent floating interface                          | Branch travels and changes perspective while the interface and satellite cards remain prominent | GSAP-pinned five-pillar platform reel, branch translation/rotation, floating panels and original beta metrics   |
| 17–20s     | Airy network diagram, fine grid, central hub, outward connections; three capability columns below   | Gentle network movement and scroll entry                                                        | Three.js/WebGL node network, Firstpass hub, three original enterprise/integration/AI groups                     |
| 21–25s     | Centered heading, integration icons on a shallow arc, central nature-filled pill                    | Icons and heading reveal into a stationary arch                                                 | Firstpass EHR names on an arch and a moss-filled central brand pill                                             |
| 26–29s     | Centered comparison statement; glass table; raised highlighted brand column above rocky terrain     | Terrain rises into the table composition                                                        | Exact Firstpass comparison rows, pale sage highlighted column and rock parallax                                 |
| 30–37s     | Oversized closing text, inline nature pills, two small pill buttons, activity strip                 | Blur-to-clear text reveal and final activity entry                                              | Exact Firstpass closing copy, nature pill, source CTA links and original illustrative agent activity            |

## Visual system

- Inter Variable approximates the reference's close-set neutral grotesque. The exact original font cannot be identified from the video alone.
- White, very pale sage, charcoal type, soft gray/green secondary text, fine rules, small uppercase labels and minimal pill buttons.
- Original Firstpass SVG logo and mark extracted from the supplied beta page; no Synex branding or finance copy is included.
- All sections are light. Natural rock and wood photography retains its original darker material tones.
- Cards use translucent light surfaces, mild background blur, subtle borders and restrained shadows.
- Long original Firstpass content is retained in additional readable sections: fragmented systems, company statement/clinic image, eight agent tabs, six care-model accordions, business impact and future statement. This necessarily extends the short reference's section sequence.

## Motion ownership

- `components/animation/scroll-provider.tsx`: one Lenis + GSAP ticker, native touch behavior, cleanup on unmount.
- `components/animation/reveal.tsx`: shared Framer Motion blur/upward reveal.
- `sections/hero.tsx`: scroll-linked foreground and dashboard parallax.
- `sections/fragmentation.tsx`: pinned fragment convergence into a unified panel.
- `sections/platform-reel.tsx`: pinned branch and five capability panels.
- `sections/patient-story.tsx`: scroll-linked word color and clinic-image parallax.
- `sections/agent-workforce.tsx`: accessible shadcn tabs and Framer Motion panel transitions.
- `visuals/intelligence-network.tsx`: small live WebGL network, paused offscreen; SVG fallback when WebGL is unavailable.
- `sections/comparison.tsx`: terrain parallax.

Pinning is disabled below 801px and with reduced motion. Mobile uses ordinary document flow. Reduced motion also disables smooth scrolling and decorative movement. The exact reference easing, keyframes and source assets are unavailable; motion is reconstructed from the visible recording rather than claimed as an exact source reproduction.

## Content provenance

All marketing content comes from `https://firstpass.ai/beta/#top`, captured on December 9, 2026. The editable content lives in `content/firstpass.ts`; the source snapshot lives in `content/source-text.json` and `docs/content-source.txt`. Hidden/commented-out pricing is excluded. Patient names, metrics and feeds are inherited illustrative examples and are labelled accordingly.

`npm run check:content` validates every string in the content file against that snapshot. The source page's original `#demo` destination is retained as an external link; no invented contact endpoint, fake form submission or backend is introduced.

## Assets

- `public/images/firstpass-logo.svg`, `firstpass-mark.svg`: extracted original Firstpass vector artwork.
- `public/images/clinic.jpg`: original beta page's `img/story.jpg`.
- `public/images/moss-rocks.webp`, `moss-branch.webp`: transparent assets generated with the built-in image generation tool, using extracted video frames as visual references. Optimized to WebP with alpha preserved.
- Full generation prompts are saved in `asset-prompts.md`.
