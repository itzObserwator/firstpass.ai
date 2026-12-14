# AI workforce redesign

Visual reference: [RonDesignLab](https://dribbble.com/RonDesignLab), especially the Dynamic 365 dashboard's generous rounded panels, soft gradients, small pill controls, and thin orbital graphics. The implementation uses Firstpass blue and a light glass palette.

The section keeps all eight source agents, descriptions, categories, metrics, sample workflow rows, status labels, notes, and links from `content/firstpass.ts`. The displayed count is derived from the array. The orbital illustration is decorative and is hidden from assistive technology; it does not represent an invented metric or chart.

- `components/sections/agent-workforce.tsx` owns the tab selection and source-data rendering. Radix/shadcn tabs retain keyboard navigation and panel relationships. A Framer Motion selection surface follows the active tab, and panel/row transitions respect reduced motion.
- `app/styles/workforce.css` owns the workspace, rail, blue primary metric, supporting metric tiles, workflow cards, chat, and responsive sizing. It is loaded after the existing global styles.
- `scripts/check-workforce.mjs` checks all eight views at desktop and mobile widths, metric and row parity with source data, outbound links, keyboard navigation, text fitting, reduced motion, overflow, and browser errors.

The communication agent retains its conversation rather than displaying empty metric tiles. Longer metric values use a smaller type size. Illustrative sample labels remain visible.
