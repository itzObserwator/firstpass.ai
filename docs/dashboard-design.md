# Dashboard design

The hero dashboard uses Firstpass's existing `#5145ED` blue with light liquid-glass surfaces. Content and metrics continue to come from `content/firstpass.ts`.

## Reference analysis

The requested [RonDesignLab portfolio](https://dribbble.com/RonDesignLab) was reviewed along with these desktop designs:

- [Dynamic 365](https://dribbble.com/shots/27895876-Dynamic-365-Business-Management-Desktop-App): rounded metric cards, pill controls, fine orbit illustrations, bright accent surfaces and spacious hierarchy.
- [Fishbowl CRM](https://dribbble.com/shots/27883311-Fishbowl-CRM-Inventory-Management-Desktop-App): soft layered surfaces and fine technical graphics.
- [Vexto](https://dribbble.com/shots/27951342-Vexto-Traffic-Management-Platform-Dashboard): floating translucent panels and compact status treatments.

The implementation adapts those visual principles to Firstpass's light theme and existing blue. Reference images were used for analysis only; they are not shipped as website assets.

## Implementation

- `components/visuals/dashboard.tsx`: sidebar, four metrics, journey chart, funnel and activity feed. Existing counter and chart animations remain; metric cards have a short staggered entrance.
- `app/styles/dashboard.css`: scoped `.dashboard-glass` layout, glass materials and responsive rules. The shell combines translucent gradients with backdrop blur; inner panels use white rim highlights, soft inset shadows and saturation. The featured metric uses the brand blue.
- `app/layout.tsx`: imports dashboard styles after hero styles.

At tablet sizes the sidebar becomes an icon rail. On phones the four metrics become a two-column grid and the chart stacks below them. The official Firstpass mark replaces the wordmark in the narrow sidebar. Reduced motion disables the entrance and hover movement.

All four original values (`1,284`, `92%`, `$48.6k`, `71`), change indicators, journey percentages and feed entries are preserved. The chart remains an illustrative visualization, as labelled by the existing sample notice. No new product claims were added.

Validation: type checking, source-content verification, production build, and the existing browser hero checks for exact counters, responsive overflow, grass interaction and live reduced motion.
