# Connected platform reference

Reference: uploaded Synex recording, approximately 18–22 seconds. The composition moves from a small muted/black heading into an open four-spoke diagram. A glossy center sits inside four corner brackets, with nodes and small annotations at the spoke ends. The next row places an editorial caption on the left and three compact capability columns on the right.

Firstpass adaptation uses only the existing `trust` and `site` content from `content/firstpass.ts`. Blue replaces the reference green; the background remains light. There is no speculative integration count, capability, or product metric.

- `components/sections/connected-platform.tsx`: heading and sourced capability content. Integrations below the section remain separate.
- `components/visuals/intelligence-network.tsx`: responsive SVG geometry, glossy gradient nodes, four corner brackets, HTML labels, and GSAP entrance. The core appears first, connections draw outward, then nodes and labels reveal. Scroll reversal restores the entrance. Pointer depth is subtle, and the center halo runs only while visible.
- `app/styles/connected.css`: section composition and mobile rules, imported after the existing styles.

Reduced motion displays the full diagram immediately and removes pointer animation. SVG works without WebGL and keeps labels readable as HTML. No stock/generated imagery is needed.

Check: `node scripts/check-connected.mjs` covers entrance, reverse scroll, pointer response, reduced motion, mobile overflow, and browser errors.

## Full-frame correction

Measured against the 19.8-second frame at 1428 × 905: title begins near the top-left of the section; the diagram occupies roughly 420/1000 of its width. The center bracket spans 82 diagram units, surrounding a 26-unit core. The background quadrilateral has three square depth markers, connected to the foreground nodes with dotted links. Foreground endpoints use a faceted AI node, a square EHR node, and two muted spheres. A faint 23px grid supports the diagram. The wireframe drifts slowly while the section is visible.

Annotation offsets use margins, independent of GSAP transforms, so reveal completion cannot move labels onto their nodes. The browser regression explicitly checks label clearance, the depth markers, grid, reverse entry, and fresh mobile layout. The capability caption stays beside the three source-content groups on desktop and above them on mobile.

## Arrival and continuous-motion correction

The arrival now reads the diagram's live viewport position on scroll (65% to 22% of viewport height), easing toward that progress over 0.45 seconds. This avoids cached trigger positions being displaced by upstream pin spacing. Assembly scales up from the center while connections draw and the components and labels appear. SVG dash interpolation disables CSS pixel rounding: normalized 1-to-0 offsets must retain fractional values, otherwise the line snaps instead of drawing.

An explicit perspective projection updates foreground nodes, their HTML annotations, the four depth-plane corners, depth markers, dotted links, and every spoke together. The center symbol also turns. Motion runs without pointer input, pauses offscreen, and is removed for reduced motion. Pointer parallax remains secondary. The entrance reverses with scroll.

Regression checks now verify an intermediate assembly frame (not just initial/final states), visible autonomous component motion, connecting-line updates, and stopped motion under the reduced-motion preference.

## Compact readiness overview

The homepage readiness area now presents three compact glass cards below one sentence-case heading, replacing the large left caption and three fully exposed lists. Each card shows its published title and first feature. Native “View details” disclosures retain the four remaining source features per group. All 15 original statements remain accessible, with only three feature points visible initially. Icons, 16px body copy, keyboard focus and a 48px details control maintain readability. The source architecture animation above is preserved. Native toggles refresh scroll geometry, and disclosures work without JavaScript. Styles are scoped in `app/styles/readiness-cards.css`. `test:audit` and `scripts/check-connected.mjs` cover the affected section.

## Desktop diagram on mobile

The user requested the desktop diagram on mobile, superseding the earlier boxed network. Both sizes now render the same 1000 × 420 SVG, four floating nodes, central orb, depth frame and scroll assembly/perspective animation. Mobile keeps that aspect ratio, uses non-scaling strokes for visible connections and places readable 14px annotations around the artwork. The sourced description sits below the diagram to avoid collisions. Reduced motion shows the complete shared diagram with motion stopped. There is no separate mobile box diagram.

`node scripts/check-connected.mjs` checks the shared SVG viewBox and node count, source labels, visible strokes, text sizes and overflow at 320/390/768px. It also confirms mobile assembly and autonomous depth motion, plus existing desktop and reduced-motion behavior. The mobile capture is `/tmp/firstpass-connected-mobile-clear.png`.

## Mobile capabilities with desktop materials

The mobile capability section retains the desktop's open composition, static sculptural wave backdrop, sage glass metric/action card and smaller workflow notification. The copy stays on the open background above the widgets. The metric aligns left; the narrower notification aligns right, with an 18px vertical gap so no text overlaps. Opaque text, readable 14–16px copy, restrained shadows and upright surfaces keep the layers clear. Five capabilities remain accessible through the single swipeable tab row, using a soft lavender selected state. Source content, demo links and illustrative labels are retained. Desktop geometry and the preceding portrait handoff remain unchanged.

This supersedes the previous all-in-one mobile panel. `app/styles/mobile-capabilities.css` scopes the changes to widths up to 800px. Mobile shows the static wave image; its 3D renderer remains desktop-only. `test:branch-cards` checks source content, widget separation and staggered alignment, CTA touch targets, one-row navigation and overflow at 320/390/768px, plus the desktop composition. `test:audit` covers compact page budgets, keyboard navigation and reduced motion. Captures: `/tmp/firstpass-branch-cards-{320,390,768}.png`.
