# Complete-journey metric panels

The supplied image uses three related glass panels with different information hierarchies: a compact overview/chart, a prominent performance value, and a total supported by a network visual. Firstpass's journey now uses those three patterns without transferring investment figures or inventing healthcare results.

- Before care: 1,284 appointments filled, 18 slots recovered today and 64 on the waitlist; preparation bars show the source funnel's 100%, 97%, 92%. Heights represent those exact completion percentages, not a historical series.
- During care: 88% checked in, mobile check-in copy, completion rail, and two supporting completion rates: intake (92%) and paid (81%).
- After care: Patient NPS 71, 412 responses and 46% response rate. The heart and connected nodes are decorative, not geographic locations or patient-level records.

The task lists and their detailed descriptions/status pills have been removed to match the reference’s sparse hierarchy. Each panel stays under 35 visible words, and the primary check-in figure is not repeated in the footer. Each panel retains the Illustrative sample label. The source lives in `content/firstpass.ts`; the reusable metrics in `components/visuals/journey-metrics.tsx`; panel styles in `app/styles/journey-cards.css`. No additional image assets or external dependencies.

The existing glass reveal, middle-background handoff and branch signal remain intact. Artwork frames are 480px tall; the compact glass panels start 96px down the backing plate, matching the reference’s lower overlap. Internal spacing keeps metrics and sample labels inside the panel. The handoff regression samples at 10% increments to check continuity across the taller source rectangle.

Verification: `scripts/check-journey-metrics.mjs` checks exact source values, bar heights, concise text budgets, absence of task lists, sample labels, card/row clipping at 1440, 1024, 801, 768, 390 and 320px, and runtime errors. `scripts/check-journey.mjs` verifies the animated reveal/handoff, reverse scroll and reduced-motion behavior.
