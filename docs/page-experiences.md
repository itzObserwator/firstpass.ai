# Platform and Client Stories visual experiences

The user's latest request adds visual elements and scroll-based animation to both pages while retaining the short header, source wording and landing-only 3D boundary. This phase adds one explicitly requested local page, `/client-stories`; the header remains Platform, Client Stories and the demo button. Demo and Security remain the other two supporting pages. Resources and legal information remain external footer destinations.

## Platform

The hero uses the landing page’s complete valley-shaped abstract-wave field and three dark translucent journey plates. Their blue, dark lavender and grey-purple glass finishes directly match the homepage journey panels. Source stage/feature names sit below the brand mark; the plates drift with desktop scroll. The five-node SVG diagram now belongs to the capability chapter, avoiding a repeated hero/section diagram. No invented patient data, product counters or customer results are introduced.

A native sticky diagram follows five capability chapters on desktop. Crossing a chapter changes the active path, node, icon and progress indicator in both scroll directions. Phones/tablets use one chapter at a time with keyboard-operable tabs. The original five source headings and descriptions remain in the server-rendered document.

The patient journey uses three connected dark glass cards matching the homepage’s blue/ink/lavender finishes, SVG lines and nine source feature/description pairs. It switches to selectable stages on mobile. The fragmentation/waiting-room explanation remains in a native disclosure. The eight-agent selector lights the corresponding icon in a flat orbit graphic and exposes the original agent description. Readiness/integration groups appear as three glass cards connected to the brand hub. Care models, benefits, comparison and future paragraphs remain opt-in detail.

## Client Stories

`/client-stories` replaces the previous external header destination. Its hero uses the same full-width abstract-wave field as the landing comparison, a raised lavender quote panel matching the comparison highlight, and two small source-role glass labels. Desktop has five quote panels and a sticky story spine, whose position indicator follows scroll; selecting a story seeks to it. Mobile displays one full quotation at a time with five accessible selector buttons. Quotes are never rewritten, truncated or converted into new outcome claims. The original first sentence is visually emphasized, with the complete remaining text directly below it.

The five statements and attribution lines come from a fresh browser capture of `https://firstpass.ai/#/testimonials` in `content/live/testimonials-current-source.json`. `scripts/capture-testimonials-source.mjs` reproduces all five carousel states. The first is the Vectramind founder/CEO statement, not a fabricated named customer endorsement; its published role is visible above and below the quote. Four other entries retain the unnamed Manager/Director roles and KLAS interview attribution. No invented hospital names, customer logos, portraits or numerical outcomes are introduced. The authentic KLAS report destination is preserved.

Product wording continues to use the user's selected beta snapshot. `scripts/build-essential-content.py` builds all four supporting pages from those two sources. There are 165 selected source references across these pages; title/description matching is checked separately. Source matching establishes transcription, not independent validity of published claims.

## Motion and fallbacks

`components/pages/experience-motion.tsx` scopes GSAP intro/reveal, SVG path drawing, hero parallax and quote transforms to the two visual pages. It cleans up triggers and observers and refreshes geometry after native disclosure/size changes. `experience-visuals.tsx` owns the selectable panels and scroll-to-active behavior. `page-experiences.css` provides layout and illustrations using the actual landing palette (#e7e9ef grey, #d9d5ff lavender, muted #858197 text), the same Inter display scale/spacing and its restrained card radii. Breadcrumbs are omitted on the two visual pages. No Three.js scene or model is imported. Both pages reuse the actual `ContactFooter` component and `BrandFooter` rather than a separate closing composition, so text reveal, full-width waves and the timed bottom entrance remain shared with the landing page.

Desktop uses native CSS sticky positioning instead of added scroll pins. Touch layouts use ordinary scrolling and compact panels. Reduced motion removes transforms, blur entrances and animated transitions while preserving selection and all content. Without JavaScript, all capability, journey, agent and quote panels remain readable and enhancement-only tabs are hidden. SVG decoration is aria-hidden; source content remains semantic headings, feature lists, blockquotes and citations. Tab controls expose aria-selected/controls and support arrows, Home and End.

## Verification

- `test:experiences`: actual hero movement, forward/reverse chapter and quote selection, revealed integration cards, agent keyboard selection; every capability/journey/agent/story panel at 320/390/768px; reduced motion and no-JavaScript readability; five unique quotes; the shared landing footer/wave reveal on both pages; no 3D requests or runtime errors.
- `test:pages`: four retained pages, 39 historical retired routes, shared two-link navigation, source-backed report/demo URLs, valid fragments and assets, keyboard disclosures and no model requests.
- `test:coverage`: 165 exact source references rendered, complete selected beta product content and all five fresh quotes/attributions.
- `test:page-design`: four pages at 320/390/768/1024/1440px without document overflow; clear Inter headings, expanded details and static fallbacks.
- `test:audit`, `test:footer`: unchanged landing-page mobile interaction budgets and animated footer behavior.
- `check:content`, `typecheck`, `build`: provenance, typing and static export.

These are targeted local checks, not a full accessibility certification, performance assessment or independent verification of testimonial claims.
