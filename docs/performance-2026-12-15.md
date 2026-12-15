# Desktop and mobile performance — 15 December 2026

The supplied `/Users/sravan/Downloads/download.pdf` is a desktop Lighthouse 13.4.1 report for the Vercel preview. It reports performance 87, FCP 0.5 s, LCP 0.7 s, TBT 290 ms, CLS 0.001, and an 8,928 KiB transfer. It explicitly warns that browser extensions affected that run. Its recommendations are reference evidence, not instructions to change content, remove the agreed animations, or enable indexing.

## Implemented

- Repacked the existing Blender export with embedded WebP textures: 8,364,092 → 4,964,148 bytes (41% smaller). All 550,544 triangles, 33 material batches, room geometry, equipment, and camera paths remain. Normal/roughness maps are lossless at their original dimensions; color maps use quality 88. The wood normal remains JPEG because a lossless WebP would be larger. The editable Blender original remains available.
- Prepare hospital shaders with Three.js `compileAsync` before starting the demand render loop. The existing still image stays visible until the actual scene is ready. On a supported browser this uses parallel shader compilation; it avoids the large synchronous first-render shader task. Errors retain the image fallback.
- Replace generic HDR/environment and GLTF loader entry points with a one-time local light capture and the specific GLTF/Draco loaders needed by this asset. No external environment download or decoder was added.
- Load the decorative WebGL wave only when its section comes within 600px of the viewport; retain its image fallback and existing hover/scroll behavior. Its image also uses native lazy loading.
- Resolve mobile hero geometry in CSS before hydration, avoiding a late height/control-position change. Touch devices retain native scroll and the full camera route. Reduced-motion and no-JavaScript fallbacks remain.
- Re-encode hero fallback photographs at the same dimensions: reception 158,796 → 69,820 bytes; consultation 116,446 → 63,446; diagnostics 96,348 → 52,242.
- Stop shipping four unused legacy stylesheets. Preserve the active-navigation rule in the current supporting-page stylesheet. Existing readability and responsive overrides retain their cascade order.

## Comparable local measurements

These are single local production-build Lighthouse 13.8.0 runs in headless Chrome with no extensions, default Lighthouse simulated throttling, desktop preset versus mobile default. Before/after use the same machine, local server, tool and settings. They are not comparisons against the PDF's different setup and are not field Core Web Vitals or real-device certification. WebGL and shader cache behavior can vary between runs.

| Metric                   | Desktop before | Desktop after | Mobile before | Mobile after |
| ------------------------ | -------------: | ------------: | ------------: | -----------: |
| Performance score        |             63 |            97 |            52 |           79 |
| First contentful paint   |          0.6 s |         0.3 s |         1.7 s |        1.1 s |
| Largest contentful paint |          0.6 s |         0.3 s |         4.3 s |        1.1 s |
| Total blocking time      |       4,560 ms |        150 ms |      4,980 ms |       912 ms |
| Cumulative layout shift  |              0 |         0.002 |             0 |        0.002 |
| Transfer                 |      8,890 KiB |     5,434 KiB |     8,916 KiB |    5,434 KiB |

A separate clean Chrome resource probe confirms only one WebGL canvas at initial load; the wave initializes on approach. This probe also reproduced an initial mobile hydration layout shift before the CSS fix, which the simulated Lighthouse trace did not reproduce. The new regression checks layout shift directly in the browser as well as resource budgets and successful model rendering.

The mobile scene still incurs measurable initialization work. These improvements do not make the full 3D experience cost-free on low-powered phones. Recheck the deployed URL on physical iOS/Android devices and a cold mobile connection; localhost does not measure CDN/network conditions. Preview `noindex` remains intentional.

## Reproduce

1. `npm run build`, then `npm run start -- -l 3001`.
2. `PREVIEW_URL=http://127.0.0.1:3001 npm run test:performance` checks resource budgets, real model rendering, stable initial layout, and wave initialization on approach. It writes `/tmp/firstpass-performance-check.json`. CPU emulation is 4× mobile / 1× desktop; timing values are recorded rather than used as flaky pass thresholds.
3. Run Lighthouse separately from other browser tests, with `--only-categories=performance --output=json`, once with `--preset=desktop` and once with the mobile default. Raw audit JSON from this session is in `/tmp/firstpass-performance/lighthouse-{before,after}-{desktop,mobile}.json`.
4. `PREVIEW_URL=http://127.0.0.1:3001 npm run test:hero` and `npm run test:journey` cover actual forward/reverse desktop/mobile camera motion and card handoff; `test:audit`, `test:pages` and `test:readability` cover navigation, fallback modes, supporting pages, and typography.

To regenerate the runtime asset after exporting the Blender source, run `node scripts/optimize-hospital-textures.mjs /path/to/original.glb`. It preserves compressed geometry buffers and updates the runtime manifest. Supply the original unoptimized export; the script rejects an already optimized input to avoid repeated lossy encoding. `npm run test:hospital-asset` enforces a 5 MB budget, embedded textures, geometry counts and source-model invariants.

## Verification completed

Production build, typecheck, content provenance, model invariants, performance budgets, desktop/mobile hospital camera and touch gestures, journey card morph/reversal, audit navigation/fallback checks, all four supporting pages, typography at five widths, footer, deferred wave, and the shared mobile/desktop diagram passed. The wave regression now distinguishes the requested mobile hospital download from the decorative wave; the footer overflow check waits for the scheduled pinned-scene resize refresh before assessing the settled layout.
