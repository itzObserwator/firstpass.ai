# Live Firstpass content coverage

> Historical rollout record. The current main-site-only redesign, nine-page sitemap, source selection and validation supersede this document; see [Essential pages redesign](essential-pages-redesign.md).

Captured 10 December 2026 from both `https://firstpass.ai/` and `https://firstpass.ai/beta/`. The two public sites have different content. The capture covers all 26 discovered Firstpass page URLs, four journey stages, four Firstpass Four personas and five testimonial slides. No live forms were submitted.

## Placement

| Source                                  | New destination                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Beta homepage                           | Concise homepage plus deeper Platform, Agents, Solutions, Integrations, Why Firstpass and About content                                  |
| Beta About                              | `/about`: introduction, belief, mission, vision, lifecycle, differentiators, values and leadership message                               |
| Eight beta agent pages                  | `/ai-agents/*`: capabilities, autonomous workflows, outcomes, comparisons, placement, related agents and expandable illustrative screens |
| Beta pricing                            | `/pricing`: Starter, Growth, Enterprise, add-on agents, ROI areas and implementation                                                     |
| Production homepage                     | `/platform-overview`: four journey stages, engagement layer, platform modules, all four personas and illustrative console                |
| Production platform                     | `/platform`                                                                                                                              |
| Production architecture and six modules | `/platform-architecture` and six child pages                                                                                             |
| Production resources                    | `/resources`: all ten published summaries and their canonical Vectramind article links                                                   |
| Production testimonials                 | `/testimonials`: five distinct quotes, original attributions and reported figures, plus source/report links                              |
| Production demo                         | `/demo`: supporting content and a working handoff to the actual published form at `https://firstpass.ai/#/request-demo`                  |
| Production policies                     | `/privacy-policy`, `/terms-of-service`, `/hipaa-compliance`: published text and original policy links                                    |

The new build has 42 secondary routes. The approved homepage sequence, nature imagery, journey cards and footer animation remain intact. Additional navigation sits in the footer and contextual page links rather than expanding the desktop header.

## Evidence and verification

- `content/live/source.json`: immutable capture evidence: semantic text, table cells, form-field metadata, interactive variants and original links, with retrieval timestamps.
- `content/live/pages.json`: renderable per-route sections. Server-rendered content is not bundled into the shared client header. Rich article cards, plan cards, comparisons and native expandable illustrative screens render source text as React text nodes, never captured HTML.
- `content/live/coverage.json`: every source unit has a destination or a specific exclusion reason. Shared navigation/conversion controls, decorative glyphs/avatar initials and unhydrated zero-valued animated counters are excluded. Meaningful descriptions, capabilities, plan amounts, policy clauses and quoted testimonials are retained.
- `scripts/build-live-content.py`: rebuilds sections, route metadata and coverage from the checked-in snapshot, without contacting the source.
- `npm run check:content`: original and new page-copy provenance against captured sources. This is not independent factual validation.
- `npm run test:coverage`: checks every captured semantic unit is accounted for, then checks every included unit actually appears in its assigned rendered page, all ten article links, five distinct testimonials, semantic comparison headers, native disclosure access with JavaScript disabled and representative 320/390/768/1024px layouts.

The canonical blog articles remain on Vectramind; their complete Firstpass resource summaries and links are retained. The live demo form remains on its original service: its fields are recorded in the capture, but we do not create a fake local lead submission flow. Common navigation and conversion wording is represented by functional controls rather than repeated prose.

## Claim handling

Published pricing, customer figures and HIPAA wording are transcribed as source content. They are not reclassified as independently verified outcomes or certifications. Testimonials retain their actual attribution, including generic Manager/Director roles where the original does not name a customer. Illustrative patient/agent screens remain explicitly labelled and expandable. Policy entities, dates, qualifications and liability clauses are preserved; no substitute legal language is invented.

Before public launch, obtain owner approval for current pricing, testimonial use, product/security claims and policy applicability. Preview remains noindex. The source sites can change after this dated snapshot; these checks do not monitor future changes.

## Validation result

The exported production build passed source-to-rendered coverage for **1,997 included units across 29 content destinations**. All **138 excluded units** have explicit shared-control, breadcrumb or decorative/counter reasons. The check also passed ten canonical article links, five unique testimonial quotes, semantic comparison headers, native disclosure access without JavaScript, and nine representative content-page types at 320, 390, 768 and 1024px.

The 42-route page/navigation/motion regression, homepage audit, footer reveal regression, content provenance, TypeScript and static export also passed. The homepage audit measured 6,830px default document height at 390 × 844, retaining the compact landing-page budget. These are local checks, not independent accessibility, performance or claim certification.
