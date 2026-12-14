# Fragmentation section

The section continues the dashboard's RonDesignLab-inspired light glass aesthetic with the existing Firstpass blue. All original system names, problems, details and solution labels are preserved from `content/firstpass.ts`.

- `components/sections/fragmentation.tsx`: seven system cards, patient tile, seven-to-one illustration and unified platform panel. The existing pinned scroll story now gathers cards toward the centre of their grid before revealing Firstpass. Scrolling backward restores the cards.
- `app/styles/fragmentation.css`: pearl background, translucent rounded cards, thin highlights, orbit illustrations and responsive grid. Decorative signals have no new numerical claims and are hidden from assistive technology.
- `app/layout.tsx`: loads the scoped section stylesheet after the base styles.

Desktop layouts above 800px wide and 740px high use the pinned transition when motion is allowed. Small screens, short windows and reduced motion show both states in normal document flow. Phones use two columns.

The smoke check verifies the initial state, unified reveal and reversal, along with the site's existing navigation, responsive overflow and reduced-motion checks. Source verification and the production build remain required checks.

## Editorial visual revision

The accepted eight-to-one GSAP timeline is preserved verbatim, including its scroll distance, pinning, scrub, stagger, easing, scale and reveal timing. The visual layer now uses an open editorial heading, a compact glass seven-to-one badge, larger rounded tiles and individual optical illustrations for scheduling, messages, invoices, payments, eligibility, reviews and patient records. The patient tile and unified platform panel use the existing blue with translucent highlights. Decorative artwork replaces the earlier mini bar graphs and introduces no new product claims.

`FragmentArtwork` in the section component owns the seven illustrations. The stylesheet also fits the full composition into shorter pinned viewports.
