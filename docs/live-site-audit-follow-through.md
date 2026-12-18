# Live-site audit follow-through

Current supporting-page architecture: four local supporting pages (Platform, Client Stories, Demo, Security), two main navigation links (Platform and local Client Stories), and a demo button. The user’s latest source selection is the beta site; it supersedes the previous main-only choice. Agents and integrations remain consolidated into Platform; its first four sections now use interactive visuals, with secondary material in native disclosures. Resources and legal policies link to their published live pages. Client Stories reproduces five source-attributed published statements in a local scroll experience. Supporting pages contain no 3D assets. See [Essential pages redesign](essential-pages-redesign.md). Existing release evidence requirements below remain unresolved by transcription/layout checks.

Source: [FirstPass AI Website Audit Report](/Users/sravan/Downloads/FirstPass_AI_Website_Audit_Report.pdf), eight pages, dated 8 December 2026. Reviewed against the local redesign on 10 December 2026. The PDF reviews the live beta, not this build.

The report explicitly states on page 8 that it contains no new technical testing: viewport testing, Lighthouse results, accessibility measurements, analytics and conversion data were not independently verified. Its sitemap is a recommendation, not confirmed product scope (page 5). We use it as evidence and a review checklist; it does not override the user's approved video-based homepage or authorize invented product claims.

## Findings mapped to this build

| Audit finding                                      | Current assessment                                                                                                                  | Action/status                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Long mobile journey, stacked demonstrations (p2)   | Repeated: three journey cards and five branch capability panels stacked on phones                                                   | Fixed with accessible, keyboard-operable mobile tabs. All panels remain available; desktop cards and scroll scene are preserved.                                                                                                                                                                                                                                                           |
| Too much content on one page (p2–3)                | Partly addressed: five extra sections were already removed, and the three cards simplified                                          | Preserve that section sequence. Mobile controls further reduce the default scroll. The user subsequently requested the multipage rollout; 28 source-backed secondary routes are now implemented. See docs/site-pages.md.                                                                                                                                                                   |
| Weak enterprise healthcare identity (p3)           | Workflow labels, patient access/check-in/NPS and clinical integrations identify the product, while nature remains visually dominant | Improved readable product/supporting text. Keep artwork as framing. Authentic customer/clinical photography requires an approved asset; do not fabricate patients or endorsements.                                                                                                                                                                                                         |
| Category headline needs buyer/outcome context (p3) | Hero has the original category headline, explanatory healthcare automation copy, persistent demo CTA and product UI                 | Improved description contrast. Retain approved wording until a positioning rewrite is explicitly scoped; the audit's example headline is not automatically adopted.                                                                                                                                                                                                                        |
| Repetition/hierarchy (p3)                          | Removed standalone fragmentation/story/agent/solutions/impact sections; metric-card task lists were removed                         | Guard against reintroducing these as overlapping homepage sections.                                                                                                                                                                                                                                                                                                                        |
| Trust/security/integration evidence (p4)           | Existing security and EHR copy comes from the old beta; no certification proof was supplied                                         | Added Security to primary navigation and Integrations to footer navigation. No certification badges, testimonials or outcome claims were invented. Provider support and security assurances still need owner verification before release.                                                                                                                                                  |
| Contextual conversion paths (p4)                   | Existing demo buttons use the original beta demo URL; footer has original About destination                                         | Added an integration-context link to the existing solutions-expert contact area. Local anchor destinations are tested. The external demo service is not certified by these local checks.                                                                                                                                                                                                   |
| Accessibility and performance validation (p7–8)    | Previous checks focused heavily on animation                                                                                        | Added audit regression for compact mobile length, all panel choices, keyboard interaction, 44px section controls, reduced-motion/static artwork, landmarks, overflow and destinations. A JavaScript-disabled fallback exposes all panels and core story rather than leaving inert tabs or invisible entrance text. Targeted checks are not a complete WCAG audit or Lighthouse assessment. |

## Measured local mobile result

Same Chrome configuration before/after: 390 × 844 CSS pixels, touch/mobile emulation, reduced motion, locally served app and fonts loaded. Baseline is saved in `docs/audit-mobile-baseline.json`. The latest result is written by `test:audit` to `/tmp/firstpass-audit-mobile-after.json`.

| Measurement                             |   Before |   After |
| --------------------------------------- | -------: | ------: |
| Default document height                 | 10,617px | 6,785px |
| Journey section                         |  2,153px |   947px |
| Capability section                      |  3,604px |   781px |
| WebGL canvases on reduced-motion mobile |        0 |       0 |

The initial mobile document is approximately 36% shorter. These are local layout measurements, not loading-speed, engagement or conversion results. The regression uses generous ceilings: document <7,500px, journey/capability each <1,000px at this reference viewport. Panel expansion and viewport changes may alter height.

## Checks now required

- `npm run check:content`: verifies original-copy provenance only. It cannot validate facts.
- `npm run test:audit`: mobile panel availability/keyboard navigation/touch targets; page-length ceilings; local destinations; contextual CTA; one main/H1; reduced-motion mobile and JavaScript-disabled fallback; desktop cards and pinning.
- `npm run test:smoke`: remaining section order, fragment destinations, branch scene, comparison, source CTA, responsive navigation and fallback.
- `npm run test:journey-metrics`, `npm run test:journey`, `npm run test:footer`: targeted metric/animation regressions.
- `npm run typecheck` and `npm run build`: compilation/static export.

Maintain preview noindex. Do not infer production readiness from passing these checks.

## Open architecture and release items

14 December 2026: the user explicitly requested removal of the visible comparison “Illustrative sample” footnote. That decorative footer label is removed; the table's screen-reader caption remains. Other illustrative metric and feed labels remain visible. The comparison's substantiation review remains open.

1. **Multipage information architecture:** the user subsequently authorized this phase; the build now includes 28 secondary pages with working shared navigation and overview/detail relationships (see `docs/site-pages.md`). Implemented Platform → five capability pages, AI Agents → eight agent pages, Solutions → six care-model pages, plus Integrations, Security, About, Contact, Demo and Why Firstpass. The existing source content is reused; no extra homepage sections were restored. Resources only when real articles, case studies or FAQs exist. The source-backed Platform/Agents/Solutions/Integrations/Security/About/Contact/Demo/Why pages are implemented. Resources and unverified policy or proof pages remain outside the published content inventory.
2. **Claims/evidence:** obtain supported EHR/version/deployment information, security/privacy review, approved policy URLs, and evidence behind operational reliability statements. No HIPAA/SOC/ISO certification or audited compliance is claimed here. The generic comparison now explicitly says Illustrative sample; its blanket Absent entries still need editorial/substantiation review before publishing as a market comparison.
3. **Customer proof:** logos, named testimonials, measured outcomes and case studies require explicit source/usage permission. Dashboard examples and NPS values remain illustrative.
4. **Conversion service:** validate the actual live demo destination, form submission, confirmation and routing with the service owner. No fake local lead form or invented contact address was added.
5. **Independent launch QA:** production build on target hosting; representative low-end touch devices and browsers; screen reader/focus/contrast review including translucent surfaces; field/lab performance and Core Web Vitals; privacy-reviewed analytics and baseline conversion data. None of these are asserted as complete.

## Live-source expansion — 10 December 2026

The user authorized complete live-site content coverage. A subsequent crawl found genuine published pricing, resource summaries, testimonials and policy pages on the production site and additional About/agent details on beta. These are now retained in dedicated routes, with provenance, source links and explicit coverage dispositions; see [live-content-coverage.md](live-content-coverage.md). This supersedes the earlier statement that these categories were outside the inventory. The published security and outcome wording is source evidence, not independent verification; owner approval and launch QA remain open. Demo requests now hand off to the actual production form at `https://firstpass.ai/#/request-demo`, rather than the self-referencing beta CTA anchor.

## Current typography pass

The site-wide [readability update](typography-readability.md) increases body copy to 16px, controls/labels to 14px and strengthens text contrast. The current 390 × 844 mobile audit measured document 7,352px, journey 943px and capabilities 863px with zero reduced-motion mobile WebGL canvases. These supersede the earlier after-values for the current layout; the original baseline remains unchanged. The existing 7,500px check still passes. `test:readability` adds direct typography/contrast checks across all five active pages and five viewport widths. This is targeted local verification rather than accessibility certification.

## Mobile hospital walkthrough

Normal-motion touch devices now use the actual hospital model with native scroll-driven camera travel and responsive room controls. The hero is intentionally longer to accommodate that requested walkthrough; the compact journey/capability panels remain unchanged. The page-length audit above uses reduced motion and continues to check the compact static variant. `test:hero` separately checks normal touch scrolling in both directions, room controls, viewport rotation and static fallbacks. These are browser-emulation checks; physical-device performance remains part of launch QA.

## Mobile journey background transition

The normal-motion mobile journey now retains the desktop background-to-human-card transition before the compact capabilities tabs. The selected panel remains the only visible journey panel; its metrics scroll away while the background travels, crossfades to the existing portrait and lands in a mobile destination. Reverse scroll retraces it. The destination adds up to 472px only for this animated variant, without adding a pin. Reduced motion and no-JavaScript omit it, preserving the compact audit budget. The targeted journey regression checks actual intermediate geometry, crossfade and native touch reversal at 320/390/768px.

## Performance follow-through, 15 December 2026

The supplied desktop Lighthouse PDF has now been followed by comparable local desktop/mobile production audits and targeted loading regressions. See [measurements, implementation and remaining limits](performance-2026-12-15.md). Runtime hospital geometry is unchanged; textures, shader startup, below-fold wave loading, fallback images and unused styles were optimized. The mobile scene remains enabled. These lab results do not replace deployed or physical-device launch checks, and preview indexing remains disabled.

## Direct demo form, 15 December 2026

The user requested a local light-mode form and direct demo navigation. `/demo` now renders the form immediately, and all demo CTAs point there. A same-origin Next.js POST route forwards the verified live form's payload to its existing PHP handler, replacing the previous external dark-page handoff. The app now requires the Next.js runtime; marketing pages remain prerendered. See [design, submission contract and verification limits](demo-form-light-redesign.md). This supersedes the earlier external-demo handoff and static-export instructions.

## Sample-label presentation, 15 December 2026

The user explicitly requested removal of the visible “Illustrative sample” labels throughout the website. These notes now use the existing screen-reader-only utility across the journey cards, capability cards, chart, activity feed and remaining preview components. Visible label spacing is removed; the notes remain in the accessibility tree where their parent is accessible. Source snapshots remain intact. This supersedes earlier instructions to keep these notes visible; illustrative numbers remain examples, not verified customer outcomes. The distinct hero wording “Illustrative patient journey” was not part of this label request.

## Remaining illustrative wording, 15 December 2026

The user's expanded request removes all remaining illustrative labels, including the hero's “Illustrative patient journey” and the previously screen-reader-only sample notes. Preview widgets retain descriptive accessible group names, and the comparison retains a descriptive table caption, without that wording. Source snapshots remain unchanged, and placeholder metrics are still previews rather than verified customer outcomes. This supersedes the narrower sample-label presentation request above.

## Updated mobile performance report, 15 December 2026

The subsequent mobile PDF has been reproduced and addressed with tab accessibility repairs, proportionate mobile artwork, smaller scene bundles and less blocking startup work. See [the mobile measurements and verification](mobile-audit-followup-2026-12-15.md). The actual hospital and scroll-driven mobile animations remain enabled. Preview indexing remains disabled; deployed and physical-device checks remain open.

## Interaction polish

Shared controls, disclosures and demo states now have finite feedback animations, with lightweight entrances for Demo and Security. See [interaction behavior and verification](micro-interactions.md). Reduced motion, keyboard focus, static content and existing mobile scroll sequences are preserved. No additional animation engine or 3D scene was introduced.

## Requested mobile scroll chapter — 16 December 2026

The user explicitly requested the desktop capability scroll sequence on mobile, replacing the separate capability pills/copy block with content inside the portrait-card scene. Normal-motion mobile therefore now uses one pinned, scroll-driven five-step chapter, with previous/next buttons for keyboard navigation. This is a deliberate exception to the earlier tab-only normal-motion layout and short normal-motion document goal. Reduced motion retains selectable compact panels; no-JavaScript content remains readable. The reduced-motion audit budgets still apply. See [mobile implementation and checks](mobile-home-design.md#mobile-scroll-reel--16-december-2026).

## Typography and buyer journey review — 17 December 2026

The homepage keeps the hospital walkthrough. **Explore workflows** jumps to the patient journey. The Platform page has six direct section links. The integration animation can be paused to read all eight names. Reduced motion and JavaScript-disabled pages display the names immediately. The comparison introduction uses 16px Inter. Its desktop text and background colours give a contrast ratio of 9.15 to 1, up from 3.01 to 1.

To reproduce the local checks, build with `npm run build` and run `npm run preview:local`. Use Chrome and run the following in a second terminal.

- `npm run test:buyer` covers the audit, 22 mobile screen sizes across seven routes and form states, touch gestures, keyboard selection, focus after resize, demo validation and simulated delivery.
- `npm run test:detail` covers the five pages at 13 widths, Inter loading, overlap, section jumps, animation, motion preferences, static fallbacks and resource budgets. The two layout matrices share some screen sizes.
- `npm run test:tab-rail` checks touch and keyboard access to horizontally scrolling capability tabs. `npm run test:pages` checks current and retired routes.

Before launch, test the deployed preview on physical iOS and Android devices, check it with a screen reader and verify that an authorized test lead reaches the intended sales destination. The local tests mock submission. The preview remains excluded from indexing.

## Platform agent library — 17 December 2026

The Platform page links to the eight-agent selector at `/platform#agents`. Each example condenses the workflow in `content/platform-depth.json`. The full capabilities, workflow, related agents and published source remain available under **Capabilities and workflow**. Individual links such as `/platform#agent-comms` open that agent directly. On the demo form, the selected agent supplies an editable note under the existing AI Agents topic. Unknown or repeated agent parameters supply no note.

Run `npm run test:agents` against the local production build to check all eight agents across twelve widths, keyboard movement, touch, Back and Forward, direct entry, reloads and the demo link. Run `npm run test:buyer` for the expanded workflow content, form fields and simulated submission tests. No test lead is sent to the sales team.

## Phone scrolling and interaction — 19 December 2026

The mobile treatment here supersedes the earlier scroll-driven phone chapters. The first screen starts with the hospital image and room controls. Visitors can choose 3D explicitly when motion is enabled. Swiping proceeds directly into the care stages and five selectable workflows. Each selection should work without a scroll jump. The Platform cover shows one example per stage, and all eight agents retain their own links.

With the production build running locally, use Chrome and the project version of Playwright.

- Run `npm run test:phone-qa` for the local regression suite. It includes the reduced-motion matrix (24 layouts across seven routes and form states), normal-motion touch gestures, navigation, demo validation, performance budgets and desktop checks. Keep this full suite local.
- Install the project-local WebKit runtime with `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install webkit`. Run `npm run test:phone-engines` for the WebKit iPhone 16 Pro Max profiles in portrait and landscape, WebKit iPhone SE, Chrome Galaxy S24 and a custom 412 × 780 Chrome viewport. The custom size approximates a large Android screen. There is no exact S26 Ultra profile in this matrix.
- To check a public preview, set `PREVIEW_URL` to its origin without a trailing slash and run `npm run test:phone` and `npm run test:phone-engines`. Read the screenshots and results in `/tmp/fp-phone-after.json` and `/tmp/fp-engines.json`. Compare the opening, first swipe, mid-section stops, reverse swipe, all workflow choices, agent details, menu and prefilled demo. These checks do not submit a lead.

Browser emulation cannot establish frame pacing on the actual devices. Before client release, repeat fast and slow swipes in Safari on iPhone and Chrome or Samsung Internet on Galaxy. Check the changing browser bars, rotation, the optional 3D view, keyboard and form focus. Recheck on cellular data and with reduced motion. The earlier launch checks for screen readers and end-to-end lead delivery remain open.
