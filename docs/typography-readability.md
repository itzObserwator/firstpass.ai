# Site-wide typography readability

The user reported that the feature-list typography was difficult to read and requested a fix throughout the website. The live DOM audit found 12px feature lists, 12–13px body copy, 8–11px labels and pale text across the homepage and supporting pages.

`app/styles/readability.css` is loaded last as the shared typography policy. It retains Inter and the Firstpass palette, with these reading roles:

| Role                                                    | Treatment                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------ |
| Main descriptions, features, security/demo lists        | 16px, weight 450, 1.65–1.7 line height, near-normal tracking |
| Navigation, CTA labels, tabs, source attribution        | 14px or larger, weight 450–550, 44px minimum action height   |
| Compact diagram annotations and sample-interface labels | 13px; sample footnotes 12px                                  |
| Primary body ink                                        | `#3e394b`                                                    |
| Supporting ink                                          | `#625b71`                                                    |
| Large muted headings                                    | `#737080`, retaining the two-tone hierarchy                  |

The Trust groups in the user's screenshot now use 16px lists and 19px section headings. Mobile lists use a single column, preventing long capability names from being squeezed into two narrow columns. The architecture illustration has a readable mobile legend instead of 7px floating labels. Main paragraphs in Platform, Client Stories, Demo and Security follow the same scale. Published testimonial attributions and footer links are larger and darker. Decorative mobile cover plates omit their duplicate feature microcopy; the complete feature descriptions remain in the readable journey panels. Logos and ordinal/decorative marks retain their separate display roles.

Narrow layouts keep the existing selectable journey, capability, agent and testimonial panels. Section padding was reduced to make room for the larger text, rather than reducing the reading size or loosening the existing mobile-length check. At the 390 × 844 audit viewport, the resulting document measured 7,352px, journey 943px, capabilities 863px, with zero WebGL canvases in touch/reduced-motion mode. These are layout measurements, not performance or conversion results.

`Reveal` now returns plain visible content when reduced motion is enabled. This prevents content from remaining in the initial faint/blurred state while waiting to enter the viewport. Normal-motion reveals remain intact. Source wording, routes, image assets and hospital model content are unchanged by the typography layer.

## Verification

- `test:readability` measures font sizes, line heights, primary-ink contrast against the light-grey palette, reduced-motion visibility and document overflow across all five routes at 320/390/768/1024/1440px. The contrast assertion is targeted to the primary reading ink; it is not a complete contrast/accessibility audit.
- `test:audit` retains the existing 7,500px mobile-document ceiling, selectable panels, keyboard/touch controls and static fallback.
- `test:experiences`, `test:page-design`, `test:hero` and `test:footer` cover the affected interactive layouts and animations.
- `typecheck` and `build` verify compilation and static export.
