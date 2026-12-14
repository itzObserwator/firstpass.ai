# Patient-perspective hospital hero

The approved sequence is reception → OPD consultation → diagnostics, immediately followed by the existing Complete journey orchestration section. There is no hospital pullback or dashboard reveal afterward. The rest of the homepage is preserved.

The reference recording, `Screen Recording 2026-12-11 at 11.32.11 AM.mov` (4096 × 2304, 37.225 seconds), supplies the continuous architectural walkthrough language. Its gallery setting is replaced by a fictional hospital; this is not a replica of a real clinical facility.

## Research and redesign

See [V3 research and recreation](hospital-research-v3.md) for architecture, furniture and clinical references, and [V4 reference equipment](hospital-reference-equipment.md) for the active scanner refined from the user's supplied photograph, with an empty couch and no humans. The scene includes bowed open-back reception millwork, lofted seating, an acoustic ceiling island, deeper window bays, clinical equipment and refined CT proportions, with quieter finishes and local shadow lighting. Earlier source/models remain available as history.

## Blender source and web export

The current hospital is authored in **Blender 4.5.17 LTS**, using procedural geometry. The website loads the actual exported GLB; it does not render a parallel JavaScript recreation of the architecture.

- `assets/blender/build_hospital_detailed.py` and the `hospital_{detail_geometry,refined_geometry,reference_equipment}.py` passes: deterministic authoring/export; pass `-- --equipment-reference` to build V4.
- `assets/blender/firstpass-hospital-reference.blend`: editable hospital scene, 2,679 named components, packed material maps, lights and a 241-frame patient camera action.
- `assets/blender/hospital-reference-manifest.json`: source version, component/mesh/triangle counts, equipment scale, no-human metadata and export size.
- `public/models/firstpass-hospital-v4.glb`: 550,544 triangles, 33 material batches, 8,364,092 bytes (8.36 MB). V3/V4 have a 9 MB compressed budget for the additional geometry and higher-resolution terrazzo maps. Geometry, text and twelve PBR maps are embedded; no external texture service is required. V2 remains available at 5.86 MB and V3 at 8.07 MB.
- `public/models/draco/`: self-hosted decoder from the installed Three.js package, distributed under the upstream Apache 2.0 license. No CDN decoder requests are needed.

The editable scene retains bevels, weighted normals, the lathed scanner shell and bore, lofted seating backs, curve-built tubing, folded curtains, mesh signs and individual furniture/equipment parts. The export evaluates these and batches by material, rebuilding weighted normals on quads before glTF triangulation and compression. Only the hospital scene is exported; default Blender objects, authoring lights and camera animation do not enter the GLB.

Hospital details include an oak-slatted reception counter with a stone cap and workstations; upholstered waiting chairs with armrests and seams; OPD signage and glazing; a consultation desk, keyboard keys and task chair; examination couch, trolley, bottles and vitals monitor; folded privacy curtain and suspension rings; a shaped imaging gantry with bore liner, controls, vents, screws and patient table; basins, mixer taps, handrails, outlets, ceiling panels, luminaires, HVAC grilles and window mullions.

Oak uses packed CC0 White Oak Veneer maps from Poly Haven; stone, upholstery and paint use locally generated albedo, normal and roughness textures. The palette remains neutral with Firstpass violet accents. This is a detailed procedural architectural visualization, not a claim of photographic realism, a validated clinical design or actual product control over medical equipment.

## Regenerate

From this application's directory, using the installed Blender:

```sh
/Users/sravan/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python assets/blender/build_hospital_detailed.py -- --equipment-reference
npm run test:hospital-asset
```

On another machine, substitute its Blender executable. The script uses Blender's built-in Python and NumPy. It uses local Arial when available and otherwise Blender's bundled font. It saves the editable `.blend` before preparing the web batches. It builds in a fresh background scene and does not alter an open user scene. See [Blender setup](blender-setup.md) for the optional live MCP connection.

With the preview running, `npm run capture:hospital` refreshes the three 1440 × 960 WebP fallback views directly from the web model's canvas. The capture script uses local Chrome through Playwright. UI is not baked into those images. Run this after changing geometry, lighting or camera poses.

## Walkthrough and rendering

- `components/sections/hero.tsx`: progress, captions, accessible stop controls and progressive enhancement.
- `components/visuals/hospital-blender-asset.tsx`: GLB loading, local Draco path, shadow flags and reuse of the exported floor geometry with a live reflection material.
- `components/visuals/hospital-walk-scene.tsx`: eye-level patient route, existing daylight rig. Coordinates stay at 1.65m height. Forward scroll enters reception, turns into OPD, returns to the corridor and enters diagnostics; reverse scroll retraces the route.
- `components/visuals/hospital-walk-model.tsx`: responsive demand-rendered canvas, Suspense loading and error boundary. The still image remains available during loading or rendering failure.
- `components/visuals/hospital-finish.tsx`: desktop contact/crease shading (GTAO), excluding transparent glazing from its depth pass.
- `app/styles/hospital-walkthrough.css`: CSS-sticky viewport, typography and compact responsive views.
- `public/images/patient-{reception,opd,diagnostics}.webp`: current Blender model captures.

The existing headline recedes as the patient enters. Captions and the illustrative Firstpass activity panel connect the hospital journey to the product. No real patient data, clinical decisions or outcome claims are shown. Desktop travel spans approximately 1.9 screens in a CSS-sticky stage; no extra GSAP pin is introduced. Frames are requested while the camera settles, rather than continuously when idle.

The earlier JavaScript architecture/material/detail files remain as unused source history. They are not imported by the active walkthrough.

## Mobile and static fallback

Normal-motion phones and tablets use the actual GLB with a CSS-sticky, 300svh hero. Native touch scrolling drives the same forward/reverse camera route as desktop; the room tabs scroll to their corresponding stops. Resize and orientation changes recalculate travel from the stage height. The compact renderer uses DPR 1.25, a wider camera field of view, the authored floor instead of a live reflection, a smaller directional shadow map, and no GTAO or spotlight shadow maps.

Reduced motion retains the compact selectable still views and does not request the model or decoder. Without JavaScript, reception and readable copy remain while inactive controls are hidden. Missing WebGL and context errors retain the matching static view. The three journey cards follow the hero directly in every mode.

## Validation

- `npm run test:hospital-asset`: editable Blender header, exporter provenance, single hospital scene, material batch budget, triangle count, embedded maps, compressed size and local decoder files.
- `npm run test:hero`: actual GLB and self-hosted WASM load, three camera stops, reverse travel, activity state, direct diagnostics-to-journey handoff, no extra stages, five widths, actual forward/reverse touch gestures, keyboard stop selection, phone/tablet/landscape resizing, reduced-motion model-download avoidance, and missing-WebGL/no-JavaScript fallbacks.
- `npm run test:audit`, `npm run typecheck`, `npm run build`: surrounding site guardrails and static production export.

These checks do not certify performance on physical low-end devices or accessibility compliance.

The hero’s decorative purple journey sphere and floor tracking line were removed at the user’s request. The scroll camera and room selectors remain; the three fallback images are recaptured without those overlays.
