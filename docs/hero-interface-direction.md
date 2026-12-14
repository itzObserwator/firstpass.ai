# Hero aligned with the existing Firstpass landing page

Reviewed 11 December 2026. User direction: analyse the rest of the landing page first, then redesign the hero from that existing system while keeping the full 3D scene. The rest of the page is unchanged.

## Existing system reviewed

Read the actual page composition and active section styles, and inspected rendered screenshots of the journey cards, capabilities, integrations and closing area. Also reviewed the connected-system and comparison components and styles. Unrendered historical components were not treated as the active design system.

| Active area            | Existing visual language                                                                                   | Hero application                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Journey introduction   | Inter, regular weight, compact line height, tight tracking, outlined uppercase eyebrow, off-white field.   | Matching outlined label and regular Inter headline, with a shared 104px desktop content gutter.                               |
| Journey cards          | Blue, violet and grey translucent materials; pale borders; soft highlights rather than hard dark outlines. | One translucent journey selector, pale edge and inset highlight. No extra headline or activity cards.                         |
| Capability reel        | Generous open space, muted lavender descriptions, glass surfaces, numbered panels.                         | Quiet supporting description and numbered controls with restrained active blue.                                               |
| Connected architecture | Two-tone heading with a muted first line, regular weight, delicate lines and open space.                   | Muted lavender-grey “The Patient Experience” above dark “Operating System.”                                                   |
| Integrations           | Centred two-line message, small outlined label, brief copy, isolated visual.                               | Centred headline and explanation over the hospital's upper architectural area.                                                |
| Comparison             | Centred compact heading, fine borders, light blue/lavender emphasis.                                       | Fine selector outline and pale active treatment, without adding a new comparison-style card.                                  |
| Closing                | Two-tone Inter heading, pale neutral gradients, quiet supporting copy and capsule treatments.              | Off-white/lavender scrims, rounded selector and restrained typography instead of imported serif or dark cinematic treatments. |

## Final composition

The hospital stays full screen, including on compact static views. The opening text is centred above the main clinical focal area. Its label, two-tone headline and explanation form one group. A compact glass selector sits at bottom centre on desktop, with a discreet status to the left and scroll cue to the right. Smaller widths use the existing keyboard-operable journey tabs in a horizontal row.

The introduction fades out and the chapter replaces it in the same centred region as scrolling advances the existing reception → OPD → diagnostics camera path. Reverse scrolling restores the opening. Reduced motion and compact views show the introduction and chapter at distinct vertical positions. The no-JavaScript fallback retains core content. The existing navbar remains the only demo CTA in this hero.

The hero stylesheet and component provide the composition and static fallback. No external design assets, additional cards, metrics, claims, product copy or model alterations are introduced.

Resumed 14 December 2026: verified the existing composition, hid the desktop chapter before the scroll animation initializes to prevent overlapping headings, and positioned the no-JavaScript chapter below the introduction. Added the test suite's loopback host (`127.0.0.1`) to Next.js development origins so local client initialization and hot reload work there as well as on `localhost`.

## Validation

`test:hero` covers camera route, reverse scroll, direct journey handoff, responsive widths, compact keyboard/touch controls, text separation and static/no-JavaScript fallbacks. `test:audit` covers page structure, compact layout budgets and navigation. Production build includes TypeScript checking. Desktop and mobile screenshots are reviewed visually. These are targeted checks, not a complete accessibility or performance certification.
