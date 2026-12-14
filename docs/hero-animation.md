> Current landing hero: [patient-perspective hospital walkthrough](patient-walkthrough.md). The plus and rock/grass notes are prior iterations; unchanged nature artwork remains in later sections.

# Hero revision: video timing and blue palette

The first seven seconds of the supplied recording were inspected at three frames per second, cropping out desktop wallpaper and browser chrome.

## Observed sequence

The dashboard and rocks establish the composition first. A small label appears, followed by two separately blurred headline lines. The first line is lighter. The description appears afterward. A dominant metric counts up; three smaller metrics and a full-width vertical bar chart animate beneath it. Moss spreads across the right-hand rock. At about five seconds the hero scrolls away normally; the recording does not show a pinned hero.

## Animation ownership

| Part               | File                                                          | Reconstructed timing                                                                       |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Label              | `components/sections/hero.tsx`                                | 0.12s delay; 0.65s fade                                                                    |
| Headline lines     | `components/sections/hero.tsx`                                | 0.30s / 0.42s delays; 1.15s masked blur and upward reveal                                  |
| Description        | `components/sections/hero.tsx`                                | 1.0s delay; 1.2s blur/fade                                                                 |
| Dashboard entrance | `components/sections/hero.tsx`                                | 0.12s delay; 1.5s rise/focus                                                               |
| Source counters    | `components/visuals/dashboard.tsx`                            | Staggered 2.9s count to exact source values                                                |
| Bar chart          | `components/visuals/dashboard.tsx`                            | 0.65s delay; staggered 1.65s growth                                                        |
| Grass reveal       | `components/visuals/hero-terrain.tsx` + `lib/growth-trail.ts` | Rock hover; expanding cursor trail with approximately 0.5s visible recession after leaving |
| Camera depth       | `components/visuals/hero-terrain.tsx`                         | Small damped pointer shift                                                                 |
| Scroll exit        | `components/sections/hero.tsx`                                | Separate text, product and terrain layers; no hero pin                                     |

The hero now grows natural green grass on hover. Up to 68,000 instanced curved blades are rooted only in the opaque rock surface. Their height, lean and shading respond to the cursor's growth mask; the blades emerge progressively, bend gently, and recede as the trail fades. Grass uses deep green roots, olive midtones and lighter yellow-green tips, following the recording's vegetation. The undergrowth layer retains photographed surface detail.

An alpha-tested raycast prevents growth over the dashboard or transparent image area. Both rocks respond. Rendering runs while the pointer or fading trail is active and stops afterward. Touch devices, reduced motion and missing WebGL use the original natural-green rock artwork.

Brush size and fading live in `lib/growth-trail.ts`. Blade distribution and grass shaders live in `components/visuals/grass-geometry.ts`. The surface shader and pointer interaction live in `components/visuals/hero-terrain.tsx`.

The Firstpass wording is retained, now broken into “The Patient” and “Experience Operating System™” to match the reference's shorter pale first line and longer dark second line. The extra hero button row was removed; the navigation and later sections retain the original calls to action.

## Blue system

The supplied blue is represented by `#5145ED` (`rgb(81, 69, 237)`), defined as `--brand-blue` in `app/globals.css`. Buttons, charts, statuses, gradients, network nodes and the other decorative artwork use blue and cool neutral variants. The hero vegetation uses the natural greens requested in the latest revision. Light mode is preserved.

- Hero layout: `app/styles/hero.css`.
- Other blue artwork: `public/images/blue-rocks.webp`, `public/images/blue-branch.webp`.
- Hero rock and grass fallback: `public/images/moss-rocks.webp`.
- Image generation edit prompts: `docs/blue-asset-prompts.md`.
- Colour migration: `docs/blue-palette-map.json`.

Original animation keyframes, fonts and 3D models are unavailable. The implementation reconstructs the visible composition and motion.

## Close-up revision

The first five seconds were re-examined at six frames per second, cropping tightly to the right-hand rock. The visible vegetation is a dense, low cushion with taller wisps and small violet flowers. It follows the pointer closely and recedes quickly, rather than remaining as a long trail.

![Video close-ups at six frames per second](./grass-reference-closeup.jpg)

The current implementation increases blade density, adds longer wisps and 520 possible violet flower plants, restricts roots toward lit shelves and existing vegetation, and shares a coherent irregular growth boundary across grass, flowers and the ground surface. The mask decays at 5.2 per second, giving approximately 0.4–0.6 seconds of visible recession. The 1.25-second render tail guarantees the mask is fully cleared.

Flower geometry and shaders are in `components/visuals/wildflowers.ts`; the common organic edge mask is in `components/visuals/growth-mask.ts`. Shapes, colours and timing are reconstructed from the footage. The original 3D models and source animation code are not available, so a source-identical reproduction cannot be verified.

## Travelling wave revision

The 1.9–3.1 second portion of the recording was inspected at ten frames per second to focus on the rising leading edge.

![Reference wave progression](./grass-wave-reference.jpg)

The reveal now has a separate travelling wave field in `lib/growth-wave.ts`. Hover launches a front from the cursor at 430 CSS pixels per second, so it crosses the visible tuft in approximately a quarter second. A 23px soft crest raises the blade tips, bends them outward, and lifts the flowers. Roots remain attached to the stone. Grass stands behind the front, then settles as the crest passes. Cursor movement emits fresh fronts at controlled intervals; a stationary hover does not pulse indefinitely. The existing fast fade handles pointer exit.

The field is evaluated at low resolution on the CPU and uploaded as a data texture. Its channels carry arrival, crest and bend direction; all vegetation and the ground reveal sample the same field. The crest lifts emerging blades by up to 38% and flower stalks more gently. Its influence fades as each blade reaches full growth, so later fronts do not repeatedly stretch established vegetation.

`npm run test:wave` verifies outward propagation, arrival behind the front, settling and re-entry. `npm run test:hero` checks the live WebGL wave alongside visible grass/flower rendering, movement, fading, reduced motion and responsive layouts.

## Hover continuity revision

The December 9 screen recording was compared with the inspiration in close-up frame sequences. The implementation could shrink an entire existing patch when movement replaced an older wave, or when the pointer briefly crossed a transparent edge. The reference keeps existing vegetation standing while the next crest passes through it.

- Wave arrival now accumulates locally for the duration of the visible interaction. Replacing a pulse or re-entering an edge cannot reset standing grass. Only a completely faded cursor footprint starts a fresh field.
- Up to eight fronts overlap. Their bend vectors blend together and use a frame-rate independent temporal filter, avoiding abrupt direction switches.
- The brush follows a damped cursor position with a roughly 45ms response. Interpolated brush steps share one deposition budget, so moving faster does not suddenly increase opacity.
- Alpha hit testing uses separate entry and exit thresholds to reduce toggling at antialiased rock boundaries.
- The wider 120–180px spread, natural green grass, violet flowers, travelling crest and fast recession remain.

The wave regression simulates continuous movement, pulse replacement and repeated edge re-entry, asserting that established arrival never falls. The browser regression measures visible vegetation throughout a small cursor sweep after settling, catching sudden patch collapse. It also verifies exit fading and reduced motion.

## Consecutive-frame shimmer correction

The remaining flicker was reproduced with continuous cursor movement and consecutive Chrome screencast frames. Repeated wave fronts still stretched and bent fully grown blades, with an 85% height modulation and changing tip shading. Dense subpixel ribbons also overlapped without writing depth. Sparse screenshots and overall green coverage did not detect that shimmer.

The wave now acts strongly only on emerging vegetation. Established grass retains its height and shading while the leading edge rises. Grass ribbons have a 0.007-world-unit minimum width; grass and flowers write depth, use MSAA alpha-to-coverage, and render in a single double-sided pass. The canvas supports device pixel ratios up to 2.

`npm run test:hover-stability` captures consecutive frames during a four-second circular pointer sweep at DPR 1 and 2. It checks frame-to-frame vegetation coverage and temporal pixel differences after the initial reveal. In the reproduced DPR 2 capture, median green-channel difference fell from 9.03 to 2.99 on a 0–255 scale. The test also verifies standard-resolution rendering. Screenshot and screencast artifacts stay in `/tmp`.
