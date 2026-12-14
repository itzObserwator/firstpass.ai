# Hospital corridor hero

The user selected the earlier corridor concept and its generated image again. This change is limited to the landing-page hero. The other landing sections and secondary pages retain their existing artwork and animations.

## Composition and motion

- Original headline, description, dashboard content, metric values and navigation remain intact.
- The same corridor image is rendered as a muted rear plane and two clipped wall planes. The browser downloads one shared 54KB WebP asset.
- On entry, the dashboard rises 58px, moves from 95% to full scale, and settles from a subtle perspective tilt. The walls fade in separately.
- On scroll, the wall planes move outward independently and scale slightly. The rear plane moves toward the viewer while fading, and the dashboard advances to 107.5% scale and rises 42px on desktop. Mobile uses gentler native-scroll movement: 102.5% product scale and an 18px rise. No additional pinned section is introduced.
- Returning to the top restores the initial composition. Reduced motion restores the static image and dashboard; it also responds to changes while the page is mounted. Without JavaScript, the corridor and dashboard remain visible.
- The corridor is decorative concept artwork, not a photograph of a claimed Firstpass customer facility. The dashboard retains its illustrative sample labels. A light mask protects the headline and description; no new product claims are added.

Code: `components/sections/hero.tsx`, `components/visuals/hospital-corridor.tsx`, `app/styles/corridor-hero.css`. The original terrain implementation remains available for the unchanged branch section.

## Asset provenance

Project asset: `public/images/hospital-corridor-v1.webp`, 1672 × 941px. Reused from the original built-in image-generation result at `/Users/sravan/.codex/generated_images/01a2590e-2f01-7982-88ab-00db1cdde1ce/exec-d29dac0d-8ccc-424f-825e-39362743ab06.png`. The original generated PNG is preserved. No new image generation was needed for this restoration. The selected result was encoded to WebP at quality 88 without changing its composition.

Original built-in generation prompt:

> Use case: photorealistic-natural. Asset type: ultra-wide website hero BACKGROUND ONLY, for a premium healthcare SaaS called Firstpass. Create a photorealistic architectural photograph of a bright, modern hospital outpatient corridor, viewed straight down its center with strong, symmetrical one-point perspective. Wide 16:9 landscape composition. Ivory-white sculptural wall planes and pale porcelain floor, slim hospital wall handrails on both sides, frosted glass examination-room doors recessed along the side walls, subtle brushed aluminium door frames, long soft recessed ceiling light strips receding toward a daylight-filled distant end. Clean, calm, welcoming healthcare architecture, naturally believable materials and soft realistic contact shadows, restrained very faint lavender reflections compatible with a violet software brand. Camera at human eye level, 24mm architectural lens, straight verticals. Nearest wall planes frame the left and right outer quarters; the center is bright, spacious and uncluttered to accommodate a separate live software dashboard overlay. Keep the upper central region very light and visually quiet to accommodate separate large headline text. High quality editorial architectural photography, realistic depth and material detail, no CGI illustration look. No people, plants, rocks, grass, furniture in the central corridor, operating-room equipment, emergency lighting, logos, watermarks, text, or rendered interface. This is a single seamless corridor image, not a website screenshot or layout.

## Checks

`npm run test:hero` checks opposing wall transforms, product scale/rise, scroll reversal, native mobile motion, all five standard viewport widths, final metric values, reduced-motion preference changes and the JavaScript-disabled fallback. `test:audit` and `test:smoke` protect the remaining homepage structure and interactions. TypeScript and the static build are also checked. These are focused local checks, not a full accessibility or performance certification.
