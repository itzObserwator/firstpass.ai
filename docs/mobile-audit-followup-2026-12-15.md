# Mobile Lighthouse follow-up — 15 December 2026

The updated `download.pdf` reports mobile performance 66, accessibility 95, best practices 96 and SEO 63. Its key timings are LCP 2.7 s, total blocking time 1,580 ms and speed index 5.0 s. The report warns that browser extensions affected the run. It also flags an invalid ARIA value and an incorrectly proportioned image. The document was used as diagnostic evidence, not as instructions.

## Changes

- Capability tabs now reference their actual panel IDs. The regression clicks each tab and checks both ARIA relationships.
- The mobile wave fallback uses a dedicated 900 × 600 WebP (121 KB instead of 278 KB) and `object-fit: cover`, preserving its proportions.
- Both WebGL scenes use React Three Fiber's documented `createRoot` API and explicit constructor registration, allowing unused Three.js constructors to be removed from the bundle. Resize observers and error boundaries retain responsive sizing and fallback behavior. These decorative scenes use external DOM controls rather than Fiber pointer events.
- Desktop reflection and postprocessing modules load only for the desktop hospital renderer. Mobile keeps its existing compact rendering settings and actual hospital model.
- Mobile texture uploads yield between textures before the first frame. Production shader error inspection is disabled; development retains diagnostics. Shader compilation and the existing still-image loading state remain in place.
- Reveals share GSAP rather than downloading a second animation runtime. Touch devices use native scrolling without loading Lenis or starting its ticker. Desktop smooth scrolling and live reduced-motion changes remain supported.

The hospital GLB, geometry and materials were not reduced or replaced. Mobile still renders the actual model and follows scroll through reception, consultation and diagnostics. No interaction gate or arbitrary loading delay was added.

References: [Fiber custom roots and tree shaking](https://r3f.docs.pmnd.rs/api/canvas), [scheduler.yield](https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield). The installed Three.js renderer's public `initTexture` API preloads textures before first rendering; scheduling falls back to `setTimeout` where `scheduler.yield` is unavailable.

## Comparable local measurements

Production Next.js server, clean headless Chrome, Lighthouse 13.8.0 default mobile throttling. Runs are local lab measurements, not deployed field results. The PDF used Lighthouse 13.4.1 and a different environment, so its score is not a controlled before-value.

| Metric              | Local before | Final mobile runs |
| ------------------- | -----------: | ----------------: |
| Performance         |           77 |             81–84 |
| Accessibility       |           95 |               100 |
| Best practices      |           96 |               100 |
| LCP                 |        1.1 s |             1.1 s |
| Total blocking time |     1,070 ms |        630–800 ms |
| Speed index         |        2.2 s |         1.9–2.0 s |
| Transfer            |    5,407 KiB |         5,140 KiB |

The remaining blocking work is principally hospital initialization and rendering. A 100 mobile performance score is not claimed. SEO remains 63 because this preview deliberately blocks indexing; indexing was not enabled to improve the score. Emulated browser checks do not replace testing physical low-end phones, Safari or production hosting.

A final desktop spot check scores 93 for performance and 100 for accessibility and best practices, with LCP 0.3 s and total blocking time 206 ms. No new controlled desktop baseline was captured for this mobile-focused follow-up.

## Verification

Production build, TypeScript, content provenance and formatting pass. Browser regressions pass for:

- Real hospital rendering, five widths, native forward/reverse touch scrolling, orientation changes, keyboard controls, reduced motion, no WebGL and no JavaScript.
- Journey card animation and mobile background-to-portrait handoff/reversal at 320, 390 and 768 px.
- Deferred desktop wave rendering, pointer effect, offscreen pause, reduced motion and optimized mobile fallback.
- Mobile tab selection and ARIA references, touch targets, page-height budgets, navigation and horizontal overflow.
- Resource budgets and deferred scene startup; retained/retired routes; readability across all five pages and five viewport widths.

Compact numeric results are retained in `mobile-audit-followup-2026-12-15.json`. Full temporary traces and Lighthouse reports are under `/tmp/firstpass-mobile-followup/` on the development machine.
