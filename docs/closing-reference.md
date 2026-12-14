# Closing sequence

Reference: uploaded Synex video, 31–35 seconds. The closing scene is one compact block, with a muted first line, dark second line, two inline landscape capsules, supporting copy and pill buttons. The words resolve from blur before the images expand into the text. The buttons follow; four activity items reveal in sequence beneath a dotted separator.

The former separate future/closing blocks are consolidated into this composition. `closing.title` supplies the main heading; `future.label`, `future.description`, and `future.ending` supply the supporting message. `future.title` labels the region accessibly. Both CTA labels and their original source-site demo link remain intact. The activity uses the first four existing `dashboard.feed` entries and is explicitly labeled illustrative.

Implementation: `components/sections/closing-experience.tsx`, composed by `components/sections/site-footer.tsx`. Styling lives in `app/styles/closing.css`. The photographic capsules reuse the existing generated landscape and foliage assets. No new raster generation is required.

The timed entrance starts when the block crosses 66% of the viewport, so a paused scroll does not strand a half-revealed message. It resets after the block moves back below the viewport. Reduced motion displays the completed content immediately. Headline text has a complete accessible label independent of its decorative split words and imagery.

`node scripts/check-closing.mjs` verifies reveal order, sequential capsule growth, completed source copy, source CTA links, activity entries, replay, reduced motion, and 390px/320px layouts.
