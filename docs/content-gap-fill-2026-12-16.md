# Platform and Client Stories content gaps

The 16 December request authorizes the listed live-to-local gaps to be filled on `/platform` and `/client-stories`, while preserving the homepage design. Both live sources were read again in Chrome because the text-only web fetch did not expose their JavaScript content. No homepage component, homepage stylesheet, homepage copy, navigation structure or 3D asset was changed in this pass.

## What is now covered

| Requested area                          | Location and treatment                                                                                                                                                                                                                                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product scope / missing introduction    | Platform → full care-continuum introduction, using the published main-site scope and existing beta description.                                                                                                                                                                                                       |
| Comparison accuracy                     | Platform → existing full beta comparison retained and open by default, including the specific traditional-workflow descriptions. Homepage comparison untouched.                                                                                                                                                       |
| Six-module architecture and shared data | Platform → six-module overview and the published unified-data-fabric explanation. Each module has opt-in detail.                                                                                                                                                                                                      |
| Four audience perspectives              | Platform → Patients, People / Caregivers, Providers / Hospitals, Performance, with their original explanations. Decorative outcome counters omitted.                                                                                                                                                                  |
| Journey intelligence                    | Module detail → event ingestion, journey stitching, predictive risk engine and temporal context. No sample patient events.                                                                                                                                                                                            |
| Patient experience                      | Module detail → sentiment engine, longitudinal Patient Experience Score, segmentation/personalization and feedback processing. No new outcome statistics.                                                                                                                                                             |
| Workflow automation                     | Module detail → all five published trigger/action/channel/timing steps. Tables reflow into labeled steps on mobile.                                                                                                                                                                                                   |
| Analytics                               | Module detail → operations dashboard, journey/engagement trends, alert priorities and care-gap reporting. Preview dashboard counts omitted.                                                                                                                                                                           |
| Integrations                            | Platform → ingestion, normalization, intelligence, action/write-back; all 24 published connector names across four categories in an expandable directory.                                                                                                                                                             |
| Communication channels                  | Platform → published RCS, SMS, Email, WhatsApp, Push, iMessage, Telegram, AI Voice Agent and In-Portal references. Existing beta AI Chat Assistance remains in agent capabilities.                                                                                                                                    |
| Eight beta agents                       | Existing agent selector → 41 capabilities, 27 workflow steps including published exceptions/human handoffs, and three related-agent links per agent. Related links select and open the corresponding local agent.                                                                                                     |
| Agent terminology                       | Platform → distinction between six technical modules and eight operational agents, with links to both source views. No invented one-to-one mapping. Main-site six-agent roles also remain in the AI Agents module detail.                                                                                             |
| Security / BAA explanation              | Platform → four published safeguard summaries, seven technical safeguards and both BAA paragraphs, with the live HIPAA policy link. No certification badges added.                                                                                                                                                    |
| Client Stories                          | All five current published statements retained verbatim. One founder perspective is clearly distinguished from four client-role comments. Role-only KLAS attribution and report link preserved; contextual links lead to relevant Platform details. No invented named clients, case studies, metrics or endorsements. |

## Source and selection evidence

- [Published architecture](https://firstpass.ai/#/platform-architecture) and its six module pages.
- [Main Platform](https://firstpass.ai/#/platform), [main homepage](https://firstpass.ai/#/) and all four audience states.
- [Beta agents](https://firstpass.ai/beta/#agents), including all eight detail pages.
- [Published HIPAA policy](https://firstpass.ai/#/hipaa-compliance).
- [Published testimonials](https://firstpass.ai/#/testimonials), all five selectable statements and original attributions.

`content/live/platform-depth-source.json` records URLs, capture times, semantic text blocks, audience states and current testimonial variants. Channel labels in bare layout elements are also verified against the captured rendered text. `content/platform-depth.json` selects 320 exact text references, including bounded substrings for related-agent names. `scripts/build-platform-depth.py` rebuilds the selection from those captures. The UI imports only selected content, not the complete capture.

Source provenance demonstrates what is published; it is not independent evidence of performance, interoperability, certification or compliance. Existing owner-verification and launch-review items remain in the audit follow-through. The source's privacy/legal entity differences were not rewritten. The main-site and beta nomenclatures were not collapsed into a fabricated mapping.

## Verification

- Production build and TypeScript.
- `test:content-gaps`: every selected reference matches the capture and renders on Platform; all modules/agents/workflows/connectors, working related links, preserved current quotes, founder/client distinction, mobile disclosures, no-JavaScript access and no homepage additions.
- `test:experiences`: existing scroll/keyboard/tab behavior and shared footer on both pages; no 3D requests.
- `test:page-design`: four supporting pages at 320/390/768/1024/1440px, expanded disclosures, overflow and no-JavaScript fallback. Its old footer selector was corrected to include the existing Demo wave; Demo itself was not changed.
- `test:readability`: text scale and overflow on all five routes at five widths.
- `test:audit`: navigation, destinations, mobile selection, static fallbacks and unchanged compact homepage measurements.

These are local browser-emulation checks, not deployed performance or accessibility certification. No real lead form was submitted. No commit or push was requested for this pass.
