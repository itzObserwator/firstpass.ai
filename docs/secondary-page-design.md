# Secondary pages — landing-page design system

> Historical rollout record. The current main-site-only redesign, nine-page sitemap, source selection and validation supersede this document; see [Essential pages redesign](essential-pages-redesign.md).

The earlier multipage rollout preserved content but introduced a separate visual language: split text-and-image heroes, generic gradient-card grids, persistent documentation navigation and small repeated previews. This redesign replaces those patterns across all 42 secondary routes while keeping the live-source inventory.

## Composition

- Centered, regular-weight, tightly spaced display headlines use the homepage's muted lead and dark ending. Eyebrows use its small outlined labels. The body uses the same paper background, quiet rules and generous section spacing.
- Platform reuses the actual homepage dashboard and the original moss-rock foreground. Agent/capability pages use the approved branch, blue foliage and floating glass metrics, populated with the relevant source data. Communication has its real message conversation; Intake has its completion states.
- Care-model pages use three journey panels; on mobile the panels are selectable at a readable size. Architecture pages reuse the homepage's intelligence diagram. About and contact use the original landscape capsule and brand mark.
- Directories begin with three landscape/product compositions, followed by open editorial rows. Source articles use image-and-text rows; testimonials use large attributed quotations. Pricing uses an open comparison with a raised Growth column and mobile plan tabs.
- Agent workflows are native expandable steps. Features and outcomes use open rows rather than repeated rounded boxes. Source-heavy supporting material on overview pages remains in expandable details. Policies use a readable article layout and contents navigation.
- The exact homepage ClosingExperience and ContactFooter components provide the capsule/text reveal and the final timed rock-image entrance. Each appears once. No homepage section or original image was replaced.

## Files

`page-hero.tsx`, `page-scene.tsx`, `page-directory.tsx`, `live-content.tsx`, `content-panels.tsx`, and `product-page.tsx` own the page compositions. `site-pages.css` and `live-content.css` replace the former secondary-page styles. `page-motion.tsx` retains the original word/blur reveal and scroll parallax, adds independent floating-layer entrances, and refreshes scroll geometry when native details or mobile plans change height.

## Content and interaction constraints

All 1,997 previously included source units remain available, including native disclosures and inactive mobile panels. Captured source data is unchanged. The About hero now uses its dedicated live About introduction, rather than the homepage's waiting-room vignette. Reported figures and source policies retain their earlier attribution and verification limits. Sample UI remains explicitly labelled.

Reduced motion skips entrance/parallax animation. With JavaScript disabled, native disclosures work and every plan, care panel and mobile story remains available. Mobile metric cards sit below the main value, rather than overlapping its label.

## Validation

- `test:page-design`: landing typography/composition across 18 representative routes; old split/card template absence; one shared footer; workflow disclosure; conversation preview; pricing and care tabs with keyboard access; unobscured metrics at 320/390/768px; pricing without JavaScript.
- `test:pages`: all 42 routes, route/fragment graph, source titles, actual entrance/parallax/story motion, filters, mobile stories, demo handoff and no-JavaScript fallback.
- `test:coverage`: all captured text units remain accounted for and rendered, canonical resources, distinct testimonials and representative responsive content pages.
- `test:audit`, `test:footer`, typecheck, provenance and static build preserve the landing-page constraints and shared footer behavior.

These checks remain local QA, not a full accessibility audit or independent verification of source claims.
