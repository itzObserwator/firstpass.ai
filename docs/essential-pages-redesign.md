# Simplified buyer journey — 14 December 2026

> Updated by the visual experiences phase: Client Stories is now a fourth local supporting page. Platform retains the same beta copy, with interactive graphics and scroll chapters. See [Page experiences](page-experiences.md) for current composition, source boundaries and checks.

The user asked for fewer pages and accepted a short header: **Platform · Client Stories · Request a Demo**. They then explicitly selected `https://firstpass.ai/beta/#top` as the copy source, superseding their earlier main-site-only selection.

## Active structure

| Destination           | Treatment                                                           |
| --------------------- | ------------------------------------------------------------------- |
| Home                  | Existing landing sequence and Blender hospital preserved            |
| `/platform`           | Beta product copy, five capability summaries and optional detail    |
| `/demo`               | Beta demo/hero copy and a handoff to the actual published demo form |
| `/security`           | Beta Enterprise ready, Open & connected and AI native lists         |
| Client Stories        | Header/footer link to `https://firstpass.ai/#/testimonials`         |
| Resources             | Footer link to `https://firstpass.ai/#/resources`                   |
| Privacy, Terms, HIPAA | Footer links to the existing published main-site policies           |

The header has two navigation links and one demo button. The duplicated See the platform header action is removed. Security and Resources appear only in the footer. There are three local supporting pages, down from nine in the prior phase and 42 in the earlier rollout. The regression inventory verifies 39 former paths return 404; their local page definitions and navigation entries are removed. They are not exported.

The beta page publishes no client testimonials, resource library or legal policy pages. Linking to the verified published originals preserves access without inventing beta content or copying unsupported text into the local site. Demo actions retain `https://firstpass.ai/#/request-demo`; beta's own demo actions point back to its `#demo` section rather than a submission endpoint.

## Preserved copy

`content/live/beta-current-source.json` is the fresh Chrome capture of the user-selected page. It includes semantic blocks, separately extracted hero copy, all eight agent names/descriptions, before/during/after-care feature descriptions and the beta copyright. `scripts/capture-beta-source.mjs` reproduces the capture.

`scripts/build-essential-content.py` generates `content/essential-pages.json` from source block references. Every selected marketing unit has a source/index reference; the source's decorative two-digit care-model prefixes are removed through explicit slice references. Older main/beta snapshots remain historical evidence and are not selected for active supporting-page copy.

Platform preserves five capabilities, three patient-journey stages and their nine features, the fragmentation/waiting-room explanation, eight beta agents, three integration/readiness groups, six care models, six business benefits, the complete six-row comparison and future-of-care paragraphs. The introductory philosophy and demo copy are preserved. The sample patient dashboards, animated counters, fictitious vendor interfaces and decorative numbering are excluded from this editorial page; they are not repackaged as customer results. The existing concise landing composition remains unchanged.

The capabilities are readable immediately. Other material is in collapsed native disclosures, so visitors can choose what to read. Original wording is retained rather than replaced by generated marketing summaries. Security uses only the beta readiness lists and adds no certification badges or invented compliance statements. Legal texts remain on the published originals.

## Visual and interaction implementation

`components/pages/product-page.tsx` and `app/styles/essential-pages.css` retain the landing page's regular-weight Inter, lavender tones, paper backgrounds, glass surfaces and continuous abstract waves. The comparison is a semantic table inside its disclosure, with horizontal scrolling confined to that table on narrow screens. The journey uses text feature lists without sample patient statuses or counters.

All local supporting pages are server rendered, with native disclosures usable without JavaScript. They import no 3D scene components, render no canvas, and request no GLB/GLTF models. Only the landing page uses the hospital. Main/footer destinations live in the small client-safe `content/navigation.ts` file.

## Checks

- `test:pages`: three local pages, 39 retired 404s, exact two-link main navigation, no duplicate header action, valid internal targets, eight agents, three integration groups, six comparison rows, keyboard/mobile navigation, actual demo destination and no 3D model requests/runtime errors.
- `test:coverage`: exact beta source references rendered; complete selected capability, journey, agent, readiness, care-model, business-benefit and comparison text; published external resource/policy links.
- `test:page-design`: all three pages at 320, 390, 768, 1024 and 1440px, including open disclosures; no document overflow, centred Inter headings clear of the header and no-JavaScript disclosure access.
- `test:audit` and `test:footer`: preserve landing controls, reduced-motion behavior, navigation and footer animation.
- `check:content`, `typecheck`, `build`: source provenance and static compilation/export.

These checks establish transcription and local behavior; independent evidence requirements for source claims remain in the audit follow-through.
