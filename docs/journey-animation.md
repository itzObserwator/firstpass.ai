# Journey cards and background handoff

The supplied Synex video was inspected in cropped frame sequences around 4.5–10.5 seconds and 10–14 seconds. The headings appear first, followed by three background plates and then foreground glass cards rising over them. During the exit, the foreground cards scroll away while the middle background continues into the following branch scene. The branch appears behind that panel before the floating callouts.

![Reference transition, sampled at six frames per second](./journey-transition-reference.jpg)

The implementation reconstructs this sequence using Firstpass's existing wording and values. It keeps the site in light mode and uses the existing blue family with RonDesignLab-inspired rounded glass surfaces, delicate optical linework and soft highlights. No reference website copy is used.

## Files

- `components/sections/patient-journey.tsx`: three stages, original tasks and metrics; staggered heading, background and foreground reveals.
- `components/sections/journey-experience.tsx`: coordinates both sections and carries the middle background between them. It interpolates the origin and destination screen rectangles, then hands off to an identical surface inside the existing pinned reel. Reverse scrolling reverses the handoff.
- `components/visuals/journey-surface.tsx`: shared optical artwork for the origin, travelling surface and destination.
- `components/sections/platform-reel.tsx`: existing five capability panels and branch scene, with staged introduction of copy and floating callouts after the background arrives.
- `app/styles/journey.css`: scoped card design, surfaces, layering and responsive layouts.

The bridge adds no scroll pin. Mobile uses one selectable journey card and one selectable capability panel, avoiding stacked demonstrations. Reduced motion disables reveals and the travelling surface. Media-query cleanup clears transient styles when preferences or screen sizes change.

`npm run test:journey` checks the reveal, intermediate handoff positions, destination takeover, reversal, live reduced motion, responsive widths and clean hydration. `npm run test:smoke` checks the existing site interactions and scroll scenes. The production build and source-content verification remain required checks.

## Firstpass ribbon metric

The settled middle card displays the existing “Intake completed” metric, highlighted at 92%, using the supplied hatched-band visual reference. The ribbon is a schematic signal illustration reconstructed from the reference's uneven upper and lower rails. Its shape does not claim historical data or a statistical range. The default readout is the existing 92% intake metric; hover reads the existing patient-journey completion values. The hatch is decorative, not a statistical confidence interval or invented historical series. The original, travelling and resting surfaces share this exact metric component; the other two background cards retain their optical artwork.

The latest surface revision adapts the supplied image's dappled daylight to blue using blurred SVG light patches. The ribbon now uses edge nodes and a white value capsule. Floating action cards, verification notes and the capability copy panel use matching pearl-glass materials. The accepted scroll timelines and handoff geometry are unchanged.

## Stationary artwork and grass interaction

The middle panel now uses the still photographic background documented in [signal-background-prompt.md](./signal-background-prompt.md). Hover changes the ribbon's selected point, label and white value capsule while leaving the image unchanged. Floating notes sit outside the graph's hover targets.

The branch's earlier scroll translation and rotation have been removed. The original green branch artwork is rendered by the stabilized terrain shader with preserved wood colour and a fixed pointer offset. Up to 36,000 blades grow only in existing vegetation areas, using the same smoothed trail and travelling-wave system as the hero. Branch flowers are disabled. Hover exit recedes to neutral vegetation. Touch, reduced motion and missing WebGL retain the static branch photo.

`hero-terrain.tsx` accepts a `variant` prop; its default rock behavior is unchanged. `createGrassGeometry` accepts optional vegetation-only sampling and a blade count. `npm run test:branch` verifies visible grass growth and recession, chart readouts, stationary background and branch geometry, reduced motion and clean browser rendering.

## Reference metric geometry

The metric now follows the supplied image's unequal-width hatched ribbon, paired edge nodes, brighter central node pair, compact heading and white capsule inset near the ribbon's left dip. The former centreline and central dots were removed. Hover still uses sourced Firstpass labels and values, and the foliage background remains unchanged. No section-transition or branch-rendering changes are part of this refinement.

## Metric reveal timing

The original and travelling background copies keep the metric hidden. Only the destination panel reveals it, with a 0.45-second fade after the background handoff reaches its endpoint. Reverse scrolling hides it before the background travels back. Reduced motion keeps the static destination content available without the fade. The handoff test explicitly checks hidden metrics at intermediate positions and visible content after arrival.

## Linked card hover depth

The 11.5–16.5 second reference sequence was inspected at six frames per second. The tall surface tilts with pointer movement while the small cards float at different depths. The implementation uses `hooks/use-reel-hover.ts` for a damped linked tilt, shallow pointer translation and a brighter glass rim on the directly hovered white card. Leaving the section or scrolling restores the resting pose.

A fixed `.pillar-surface-anchor` owns the handoff measurement rectangle. Individual CSS `rotate` and `translate` properties keep hover depth separate from the approved GSAP scroll/reveal transforms. The photograph has no independent background pan, and the branch remains stationary. Fine pointers on desktop receive the effect; touch and reduced motion keep the static layout. Live preference changes clear all hover properties.

The branch browser check now exercises the action card, both small notes and the copy panel, confirms their pointer response and return, and checks reduced-motion cleanup. Existing background handoff checks still verify the initial, intermediate, arrived and reverse states.

Every card now has an independent hover pose based on its own pointer coordinates, with a 5px lift, rather than relying on the much weaker scene-wide movement. Tilt response is 0.22s and return is 0.35s; the glass highlight uses a 0.18s fade. The browser check moves across both sides of each white card and verifies that its movement reverses direction, which catches regressions to scene-only tracking.

### True perspective on the small cards

The scroll reveal's GSAP transform normalization was writing inline `rotate: none` and `translate: none` on the white cards. That overrode the stylesheet's hover properties even though the pointer variables updated. Hover painting now explicitly restores the independent inline rotation and translation layer, while leaving the reveal's `transform` untouched. The immediate `.pillar-slide` parent also provides perspective, so each small card is projected in 3D. Active cards tilt up to 14° horizontally and 9° vertically with a small forward lift.

The browser check now measures rendered corner positions for every small card. It requires unequal opposite edge lengths under hover, proving actual perspective projection rather than merely changing variables or translating a flat rectangle.

## Mobile card entrance and tab replay

The selected journey card now has its own mobile reveal, triggered when the foreground card reaches the viewport. Its background lifts into place before the glass card rises and fades in. Selecting Before care, During care or After care replays that panel, including the preparation bars, completion rail or feedback network. Only the selected panel is animated; inactive panels retain their normal resting styles. Headlines and source values remain readable without animated counters. Reduced motion and JavaScript-disabled views retain static content. Media-query cleanup clears animation styles on resize or preference changes.

`test:journey` covers mobile tab replay and chart completion at 320/390/768px, touch entry, keyboard selection, live reduced motion and desktop handoff/reversal. The required `test:audit` checks the compact mobile layout and controls.

## Mobile travelling card and portrait handoff

Normal-motion mobile now also supports the full background transition, rather than only the card entrance. The selected panel supplies the origin rectangle and artwork. As its foreground metrics scroll away, a fixed copy of the background travels toward a mobile resting card before the capabilities tabs. During the second half of the travel it crossfades into the same blurred human portrait used by the desktop destination. The resting copy takes over at the measured rectangle; reverse scrolling restores the travelling plate and then the original card. All three journey tabs remain available without stacking panels or adding a scroll pin.

The mobile destination is progressively enhanced and is omitted from reduced-motion and JavaScript-disabled layouts. It adds at most 472px of normal-motion page space; reduced-motion page-length budgets remain unchanged. `test:journey` now checks intermediate on-screen rectangles, foreground scroll departure, portrait crossfade, destination alignment, native forward/reverse touch gestures, return to the original card and reduced-motion cleanup at 320/390/768px. Screenshots: `/tmp/firstpass-mobile-handoff-midpoint.png` and `/tmp/firstpass-mobile-handoff-arrived.png`.

## Mobile card spacing

The mobile metric panels now sit inside one shallow backing frame rather than protruding from a tall overlapping plate. The During care artwork is 360px tall, with a 32px reveal above its inset glass card, reduced chart spacing and a compact two-column secondary metric row. The unused ellipsis and duplicate check icon are hidden on mobile. Before/After care retain their sourced metrics in 450px/400px frames. Category text aligns beside the stage heading when space permits, and wraps on narrow phones. Desktop styling and the existing portrait handoff are retained.

Local geometry inspection at 320/390/768px found all three mobile cards fit in both dimensions; the 390px screenshots are `/tmp/firstpass-mobile-clean-{0,1,2}.png`. Build, `test:journey` and `test:audit` verify the production export and interactions. The broader `test:journey-metrics` also exposed existing desktop card overflow at 1440px, outside this mobile-only stylesheet; it is not reported as passing.
