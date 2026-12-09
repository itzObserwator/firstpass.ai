# Firstpass — Synex-inspired light redesign

Firstpass's existing beta content, rebuilt with the nature framing, editorial typography, translucent cards and scroll choreography observed in the supplied Synex recording.

## Start here

Use Node.js 24 (recommended). Dependencies were installed from the latest stable npm tags on December 9, 2026; `package-lock.json` records the resolved versions.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview:

```sh
npm run build
npm start
```

The app exports static files to `out/`. No environment variables or backend services are required. Build and development use Next.js's supported Webpack mode because this workspace restricts Turbopack worker ports.

## Where to edit

| What you want to change                                         | File or folder                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------- |
| Product wording, agent examples, solution text, comparison rows | `content/firstpass.ts`                                          |
| Section order                                                   | `components/landing-page.tsx`                                   |
| A particular section's layout or behavior                       | `components/sections/` — files named after each section         |
| Colors, typography, spacing, responsive breakpoints             | `app/globals.css` — labelled blocks and design tokens           |
| Shared reveal animation                                         | `components/animation/reveal.tsx`                               |
| Smooth scrolling and animation ticker                           | `components/animation/scroll-provider.tsx`                      |
| Product dashboard                                               | `components/visuals/dashboard.tsx`                              |
| Three.js/WebGL graph                                            | `components/visuals/intelligence-network.tsx`                   |
| Icons                                                           | `components/shared/icon.tsx` — Hugeicons registry               |
| Accessible UI primitives                                        | `components/ui/` — shadcn/Radix Button, Tabs, Accordion, Dialog |
| Images and official logo                                        | `public/images/`                                                |
| Title, metadata and search indexing                             | `app/layout.tsx`                                                |

Keep marketing copy in the content file. `npm run check:content` checks it against the captured source. Product claims, testimonials, metrics and pricing must have a source. The commented-out pricing from the old page is deliberately excluded.

## Stack

- Next.js 16.5.1 App Router, React 19.3.1, TypeScript 7.0.2.
- Tailwind CSS 4.3.5 and locally bundled Inter Variable.
- Framer Motion 15.0.2 for reveals and interactive transitions.
- GSAP 3.15.1 + `@gsap/react` 2.1.2 for scroll choreography.
- Three.js 0.187.0, React Three Fiber 9.8.2, Drei 10.7.9.
- Lenis 1.3.30 for smooth wheel scrolling, synchronized with GSAP.
- shadcn CLI 4.24.1 and Radix UI 1.8.4.
- Hugeicons React 1.1.10 and free icon set 4.4.0.
- Playwright for browser checks; Prettier for readable formatting.

Use `npx shadcn add <component>` to add a component. If the generator emits `lucide-react` imports, adapt those to the existing Hugeicons registry; this project uses Hugeicons throughout its interface.

## Checks

```sh
npm run check:content
npm run typecheck
npm run build
npm run format:check
```

With `npm start` running and Google Chrome installed:

```sh
npm run test:smoke
```

Smoke checks cover pinned scroll scenes, all eight agent tabs, keyboard controls, care-model accordions, CTA destinations, desktop/mobile overflow, reduced motion and missing-WebGL fallback. `PREVIEW_URL` can target another origin. QA screenshots are written to `/tmp/firstpass-redesign-*.png`.

## Reference, content and publication

- [Video analysis and design mapping](docs/design-reference.md)
- [Exact source transcript](docs/content-source.txt)
- [Generated artwork prompts](docs/asset-prompts.md)
- The private Sites project is declared in `.openai/hosting.json` and deploys `out/`.
- The page remains `noindex` for private review. Change `app/layout.tsx` when the approved site should be indexed.
- Demo buttons link to the existing Firstpass beta demo section. This redesign does not collect personal data or simulate a submitted request.
- All dark reference treatments have light equivalents. Reduced motion and mobile layouts avoid pinned scrolling; WebGL has a static fallback.

The reference is a short video, so its original font, assets and animation keyframes cannot be recovered exactly. The implementation reconstructs the observed compositions and motion while retaining the original Firstpass content.
