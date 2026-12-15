# Mobile homepage design system

The mobile homepage previously mixed 40px journey headings, 34px integration headings, 32px comparison headings and 30px contact headings, with different alignment and gutters. Its capability section used a green metric card plus a nested notification card, and readiness repeated three rounded panels. The closing section repeated demo actions and a sample activity grid before another contact CTA.

At widths up to 800px, `.home-page` now scopes a single mobile system:

- Section headings share a 28–32px responsive scale, 1.16 line height and regular/medium weight. Alignment follows desktop: editorial journey/architecture headings are left aligned; integrations, comparison and closing compositions are centered. Card headings use 22px; body copy uses 16px/1.6 and controls/secondary copy use 14–15px. Hero and dashboard figures retain their distinct roles.
- Content uses consistent 20px side gutters and 56px major-section spacing. Tablet content has a 640px maximum width.
- Journey dashboards have shallower backing plates and compact heights. Their background-to-portrait handoff is retained.
- Capabilities retain the desktop three-part composition: a central portrait and signal ribbon with a compact frosted metric at upper left and a smaller message at lower right, backed by the same abstract wave artwork. The mobile scroll handoff lands directly into this composition instead of a separate portrait section. Controlled tab selection retains one active portrait and remeasures the handoff when the capability changes. Metric/notification cards overlap only the decorative portrait, not each other's text or controls. Reduced motion retains the static completed composition.
- Readiness retains the desktop glass card materials, icon blocks and native disclosures, reflowed into a mobile column.
- Integrations retain the desktop centered heading, source text, provider carousel and capsule dimensions.
- The comparison has readable 14px cells, quieter surfaces and consistent heading/body typography.
- Mobile closing copy retains the desktop inline portrait capsules at a smaller scale, centered copy and a subtle background wash. Duplicate action buttons and the sample activity feed are omitted. The contact area retains one clear demo CTA; the source-backed closing paragraph and footer links remain. Desktop composition is unchanged.

Styles live in `app/styles/mobile-home.css`. No dependencies, 3D assets or additional animation loops were added. The recently added capability tab scroll cues remain available.

Validation: production build/TypeScript; mobile audit; readable typography and overflow across all five routes at 320/390/768/1024/1440px; compact dashboard fit and diagram-to-caption clearance; hospital touch walkthrough/orientation/fallbacks; card-to-portrait handoff/reverse scrolling; footer reveal stability; tab rail controls; integrations handoff/reduced motion; desktop/mobile resource budgets. Browser captures were inspected during the pass. These are emulated browser checks rather than a physical-device or field-performance certification.
