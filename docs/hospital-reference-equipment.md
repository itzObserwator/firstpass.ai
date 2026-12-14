# V4: user-reference equipment, with no humans

Implemented 14 December 2026. The user supplied the CT photograph already reviewed during the research and asked for models like it, without humans. V4 retains the complete V3 hospital and recreates the scanner assembly in more detail against that reference. The hospital, scanner couch and equipment screens contain no people, body silhouettes, mannequins or photographic patient cutouts. The screen diagrams show only the equipment ring and table.

## Reference translated into geometry

The front housing is a 192-segment revolved solid with 21 radial profile sections: it curves from the outer casing into a deep recessed throat, rather than being a flat doughnut. An independent bore cartridge, service joins, diffuser and fine amber perimeter light establish depth. The broad housing has an asymmetric lofted service cover on the right, a separate left cheek, bottom service plinth, small access hatches, screws and cooling grilles.

Both control consoles have recessed mounts and standoffs, white rounded bezels, inset screen glass, a small camera, navigation icons, equipment diagrams, control cards and a status action. Each console is built as geometry, not pasted from the photograph. Physical controls include concentric jog wheels, embossed markings, secondary keys and stop controls. The optical module above the bore has a bezel and lens, with a finely perforated intercom grille on either side. Small Firstpass/asset labels replace the manufacturer's identification.

The injector is mounted on an overhead post and articulated arm, with pivot housings, a drop arm, separate head/back cover, touch display, dual syringe cradles, barrels, plungers, lock collars, nozzles, delivery tubes and a coiled control lead. Its head sits to the right of the scanner tablet so the assemblies remain visible individually from the hero camera.

The couch is empty. It has a shaped white undertray, thin carbon cantilever, pale positioning pad, edge binding, removable head cradle, side pads, empty straps/clips, telescoping support, guide bars, linear carriages, access panel and two-pedal foot switch. The 86cm bore and 2.52m gantry retain the research-led scale; this is original visual geometry, not a CAD replica or functioning medical device.

## Active artifacts

| Artifact                                                 | Purpose                                                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `assets/blender/build_hospital_detailed.py`              | Shared reproducible build/export. Use `-- --equipment-reference` for V4.                                  |
| `assets/blender/hospital_reference_equipment.py`         | Reference-led scanner geometry, executed after the V3 hospital pass.                                      |
| `assets/blender/firstpass-hospital-reference.blend`      | Editable complete hospital with separate named components, packed maps, lights and patient camera action. |
| `public/models/firstpass-hospital-v4.glb`                | Active web model: 2,679 components batched into 33 meshes, 550,544 triangles, 8,364,092 bytes (8.36 MB).  |
| `assets/blender/hospital-reference-manifest.json`        | Actual export counts, equipment scale and empty-table/character-name checks.                              |
| `public/images/patient-{reception,opd,diagnostics}.webp` | Current canvas captures used for mobile, reduced-motion and rendering fallbacks.                          |

The material budget is 33 batches, with one extra material for the amber light. The compressed model remains below the 9MB V3/V4 budget. All twelve texture maps and geometry are embedded; the decoder is self-hosted. Previous models and Blender files remain available.

## Regenerate and verify

```sh
/Users/sravan/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python assets/blender/build_hospital_detailed.py -- --equipment-reference
npm run test:hospital-asset
npm run capture:hospital
npm run test:hero
npm run test:audit
npm run build
```

The capture and browser checks require the local preview (`npm run dev`). A fresh browser context loads the versioned V4 asset, avoiding the previous model's URL cache. The source builds in a new background scene and preserves the user's open Blender scene.

Visual review covers the empty couch, screen graphics, surface normals, injector/tablet separation and the three stops under the existing hero text. Asset checks cover exporter provenance, scene scope, material/size budgets, embedded textures, local decoder, scale metadata and absence of named human/character meshes. Browser checks cover actual model loading, camera travel/reverse scroll, touch/keyboard controls, static/no-JavaScript fallbacks and site layout. A character-name check alone is not image recognition; the no-human result is also checked visually and follows from the procedural source containing equipment and architecture only.

Earlier architecture and clinical research: [V3 research](hospital-research-v3.md). Current scene integration and rendering: [patient walkthrough](patient-walkthrough.md).
