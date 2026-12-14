# Hospital walkthrough: research and modeling decisions

Research date: 11 December 2026. Scope: a more detailed fictional hospital for the existing patient-height hero. Keep reception → consultation → diagnostics, then the existing journey cards. Research informs the scene's visual construction; it does not introduce manufacturer partnerships, product compatibility claims or clinical functionality.

## Reference review

| Primary source | Observation used | Result in the model |
| --- | --- | --- |
| [P+HS Architects — Royal Free Hospital Outpatients](https://www.pandhs.co.uk/projects/royal-free-hospital-outpatients) | Reception placement, corridor sightlines, coordinated finishes and signage make the arrival sequence legible. | Curved service counter, layered brand wall, retained open route, doorway tracks and seals, coordinated room plaques. |
| [Steelcase — Flexible Exam & Evaluation](https://www.steelcase.com/space-planning-ideas/health/exam-rooms/flexible-exam-evaluation-sb8tb9nu) | Exam furniture, a movable display and storage occupy distinct positions in a compact room. | Monitor moved to the side of the conversation area; casework and dispensers placed near the sink; examination furniture has its own zone. |
| [Steelcase — Consultative Care Room](https://www.steelcase.com/spaces/health/exam-virtual-care-spaces-2/consultative-care-room/) | Shared information and face-to-face conversation guide the consultation arrangement. | The patient camera can see the desk, clinical room and display together instead of meeting an oversized monitor directly ahead. |
| [Herman Miller — Waiting Areas](https://www.hermanmiller.com/solutions/healthcare/applications/waiting-areas/) | Waiting settings need clear pathways, varied seating and durable function. | Upholstered chairs retain armrests and open gaps, with visible cross-bracing and nonmarking glides; circulation stays open. |
| [Midmark — 626 Examination Chair](https://www.midmark.com/medical/products/barrier-free-examination-chairs/detail/midmark-626-barrier-free-examination-chair) | Product photography distinguishes the pedestal, reclining support surfaces, rails and accessory hardware. | A generic powered examination couch with a telescoping pedestal, layered upholstery, side rails, pivot covers and a foot control. It is not a reproduction of the product. |
| [Midmark — 626 User Guide](https://technicallibrary.midmark.com/PDF/003-10026-99.pdf) | Technical illustrations reveal joins, support structure and upholstery separation that disappear in simple box models. | Separate cushions, head support, undertray, base and service/control elements instead of one rectangular bed. |
| [Siemens Healthineers — SOMATOM go.Top](https://www.siemens-healthineers.com/computed-tomography/somatom/somatom-go-platform/somatom-go-top) | Equipment imagery shows a shaped annular housing, recessed bore, local controls, patient positioning camera and a mechanically supported table. | Generic lathed gantry with shell depth, inner bore, perimeter reveal, tablets, tactile controls, camera, grilles, fixings, sliding carriage, guides and a head cradle. No manufacturer name, device claims or proprietary UI appears in the scene. |
| [Poly Haven — White Oak Veneer](https://polyhaven.com/a/white_oak_veneer), [asset license](https://polyhaven.com/license) | Fine clean grain and pores supply a more convincing cabinetry finish than a uniform color or synthetic stripe pattern. | Locally packed 1K albedo, OpenGL normal and roughness maps, credited below. |

The Siemens equipment image and Steelcase room image were also inspected visually as references. They were downloaded to a temporary research folder only and are not distributed in the site. The existing architectural video remains the reference for camera language, not for clinical equipment or branding.

## What was rebuilt

### Architecture and reception

The old single ceiling slab/coarse rails are replaced by a suspended tile system, close joints, recessed lenses, shadow coves and service grilles. Wrapped columns, impact panels, small reveals, threshold inlays, sliding-door tracks, kickplates and seals give the envelope construction depth.

The reception counter has an explicitly modeled curved footprint and eased edges, a separate solid-surface cap, recessed plinth, millwork inlays and a lower service ledge. Behind it are an acoustic-batten wall, raised brand lettering, storage and a printer. A tablet and small terminal have separate housings and illustrative screen layers. Waiting chairs retain visible seams and now have finer edge radii, lower rails and glides.

### Consultation

The shared monitor moves to the side. Joinery gains backsplash, upper cupboards, door gaps and pulls. Dispensers, a pedal bin and cable management support the setting. The new examination couch has a shaped pedestal, multiple support surfaces, rails, hinge covers and a foot control. An articulated lamp adds pivot joints and a lens. Existing folded curtains, suspension rings, trolley trays and waveform display remain.

### Diagnostics

The old rounded box/cutout is replaced by a lathed annular shell with a continuous internal bore, an outer reveal and restrained accent light. Controls have housings, screen glass, rows and buttons. The table has separate floor base, lift column/bellows, sliding carriage, guides, carbon-fibre shell, thin upholstery and positioning supports. A mobile injector prop has a wheeled base, arm, barrel holders and tubing. Storage, an accent wall and an observation pane establish room context.

The patient route stays at 1.65 m. Detail is concentrated near this route, including the backs and undersides visible while turning. Small controls and screens are illustrative scenery, not operational medical software.

## Materials and lighting

Finish families distinguish medical polymer, solid surface, oak, upholstery, paint, metal, glazing, ceiling panels, shadow gaps and table shell. Packed veneer maps come from **White Oak Veneer**, by **Jenelle van Heerden / Poly Haven**, CC0 1.0. Files are retained in `assets/materials/hospital/`. There are no runtime Poly Haven API or CDN requests.

Weathered cabinetry and strongly colored terrazzo were reviewed and rejected: they did not suit the clean neutral hospital palette. Those candidate maps are not included in the application. Remaining material maps are locally generated. The floor reflection is quieter and less metallic; cooler ambient bounce and local room fills help distinguish the ceiling and equipment without adding a continuously animated light rig.

## Deliverables and verification

- `assets/blender/build_hospital_detailed.py` + `hospital_detail_geometry.py`: reproducible Blender authoring/export.
- `assets/blender/firstpass-hospital-detailed.blend`: editable source, separate named components, lights, packed maps and camera action.
- `assets/blender/hospital-detailed-manifest.json`: actual component, triangle, material-batch and size measurements.
- `public/models/firstpass-hospital-v2.glb`: active compressed model.
- `docs/patient-walkthrough.md`: implementation and regeneration commands.

Desktop visuals are reviewed at reception, OPD and diagnostics, plus the turns connecting them. Validation covers GLB provenance and budgets, camera travel and reverse scroll, the direct journey-card handoff, mobile/static fallbacks, keyboard controls, layout guardrails, TypeScript and the production build. These checks describe the web visualization; they do not validate a building, medical device or clinical workflow.
