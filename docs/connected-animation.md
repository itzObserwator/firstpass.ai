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
