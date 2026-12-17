# Firstpass mobile and desktop retest

Reviewed on 17 December 2026 against GitHub main at `794599b` and the [Vercel preview](https://firstpass-ai-gamma.vercel.app/). The measurements below describe the local production build on the review branch. The public preview was used as a baseline.

## What changed for visitors

| Check                 | Published preview                                           | Local result                                                                                |
| --------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Home at 801 × 390     | The three scene buttons started at y = 660 px               | All three buttons fit between y = 331 and 375 px                                            |
| Platform at 390 × 844 | The visible portion of the Firstpass answer was 0 of 291 px | The answer occupies 340 of 342 available px, with its task and both approaches in one group |
| Home comparison       | All six traditional answers said “Absent”                   | The six source descriptions are visible                                                     |
| Demo menu             | Keyboard focus could land in a covered field                | Opening focuses Platform, Tab reaches Client Stories and Escape returns to the toggle       |
| Client Stories        | Returning from Platform could show the first quote          | Back restored the EMR and Visits links with the corresponding story selected                |

Home now links to the director interview, the integration directory and the security overview. The reception example uses the existing 9:40 waitlist scenario. Each hospital room shows a distinct workflow step. Security details reuse the existing published policy material.

## Browser coverage

The browser checks covered Home, Platform, Client Stories, Security and Demo at 22 CSS viewport sizes each. All 110 layouts fit the viewport horizontally, including the main title and header controls. This was a browser viewport test. It does not establish physical-device or browser-engine coverage.

The ten portrait sizes were 320 × 568, 360 × 640, 360 × 800, 375 × 667, 375 × 812, 390 × 844, 393 × 852, 412 × 915, 414 × 896 and 430 × 932. The same sizes were tested in landscape, plus 800 × 390 and 801 × 390. All ten rotation checks retained Consultation and kept the three room controls visible. Keyboard navigation through the demo menu passed at all ten portrait sizes.

At 390 × 844 with reduced motion, the homepage measured 7,334 px tall against the repository limit of 7,500 px. This measurement excludes the additional scroll distance for animated scenes. Desktop checks covered the 1280 × 720 capability scene, including immediate selection after a resize from 1440 × 1050. The three care cards passed containment checks at 320, 390, 768, 801, 1024 and 1440 px.

## How to reproduce

Use the repository root with Node 22.13 or a compatible newer version and Chrome installed. Run `npm ci`, `npm run typecheck`, `npm run check:content`, `npm run build` and `npm start`. Run browser checks in another terminal on the same machine. The default preview port is 3000. Set `PREVIEW_URL` when using a different local port.

These scripts passed during the review. The smoke and audit scripts and the 110 layout checks ran again on the final build.

- `npm run test:smoke`, `npm run test:audit` and `npm run test:hero`
- `npm run test:comparison`, `npm run test:page-design` and `npm run test:experiences`
- `npm run test:branch-cards`, `npm run test:mobile-reel` and `npm run test:journey-metrics`
- `npm run test:interactions` and `npm run test:demo`

## Before release

The demo form sends the full name in the existing firstName field. Employee counts on a boundary go into the higher range. Display labels and the existing API values are mapped in `content/demo-form.ts`. Verify the name and segmentation in the receiving CRM with an approved test lead before release. Submission checks used mocks. No external lead was sent.

The preview retains noindex. Content checks verify source matching. Security, legal and integration claims still need the product owner's confirmation. Real-device testing, a formal accessibility assessment and production performance measurements remain outside these checks.
