# Firstpass filament wave

The latest reference is the user's `0_Green_Screen_Chroma_Key_1280x720.mp4`: 1280 × 720, 24 fps, 5.88 seconds. A one-second contact sheet and a full-resolution frame at 2.5 seconds were reviewed. The visual has many fine parallel strands arranged in overlapping wave sheets. The sheets expand into fans, compress into narrow crossings and drift smoothly through one another, with soft luminous edges.

This replaces the previous solid logo ribbons with **72 fine strands in three interwoven fields**. The gentle paired-curve language and Firstpass palette remain, while the supplied video's strand density, expanding envelopes and continuous flow guide the new animation. Its grey background is not added to the website; the recreated artwork is transparent over the existing page.

## Behavior

The field rises diagonally from bottom left to top right behind the existing metric surface and floating cards. The GPU curves and pointer sampling share the same diagonal offset. It flows slowly while visible. A pointer over the field reveals the logo blue (`#5145ED`) locally, fading on exit. The chart and cards retain their independent interactions. Offscreen and hidden-tab rendering pauses. Mobile, reduced motion, loading and rendering failures use a static render of the same field; the existing accessible capability tabs remain available.

## Files

- `components/visuals/logo-wave-geometry.ts`: instanced strand geometry, analytic curve sampling and vertex/fragment shaders. Each strand's envelope and carrier vary over time; shader edges provide a fine core and soft fringe. No downloaded model or video is embedded.
- `components/visuals/logo-wave-model.tsx`: local clock, visibility observer, pointer proximity, uniform updates and demand-rendered canvas. All 72 strands use one instanced mesh.
- `components/visuals/logo-wave.tsx`: static shell, conditional desktop renderer and error boundary.
- `components/sections/platform-reel.tsx`: existing artwork slot and unchanged capability content.
- `public/images/logo-wave.webp`: transparent static capture of the actual field.

The renderer mounts only above 800px, with a fine pointer and without reduced motion. It requests animation frames only while the field is visible or a remaining reveal is fading. There is no new scroll section or pin. Old DNA and solid-ribbon assets remain unused source history.

## Verification

With the preview running:

```sh
CAPTURE_WAVE=1 npm run test:logo-wave
npm run test:audit
npm run typecheck
npm run build
```

The capture flag refreshes the static artwork. The wave check verifies continuous visible motion, rendered reveal change, exit recovery, stable bounds, offscreen pause, reduced motion and mobile without WebGL/model downloads. Legacy `test:branch` and `test:dna` commands alias the active artwork test.
