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

Pages are prerendered by Next.js. The demo form uses the `/api/request-demo` Node route to forward submissions to the existing `https://firstpass.ai/send_mail.php` service; it needs the Next.js runtime (Vercel or `npm run start -- -p 3001`), not a static `out/` host. No API keys or new lead-storage service are required. Build and development use Next.js's supported Webpack mode because this workspace restricts Turbopack worker ports.

## Where to edit

| What you want to change                                         | File or folder                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------- |
| Product wording, agent examples, solution text, comparison rows | `content/firstpass.ts`                                          |
| Section order                                                   | `components/landing-page.tsx`                                   |
| A particular section's layout or behavior                       | `components/sections/` — files named after each section         |
| Colors, typography, spacing, responsive breakpoints             | `app/globals.css` — labelled blocks and design tokens           |
| Hero framing and responsive styles                              | `app/styles/hero.css`                                           |
| Hover-grown grass and static fallback                           | `components/visuals/hero-terrain.tsx`                           |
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
npm run test:hero
npm run test:wave
npm run test:hover-stability
```

Smoke checks cover the agreed video section order, the branch scroll scene, CTA destinations, desktop/mobile overflow, reduced motion and missing-WebGL fallback. `npm run test:audit` additionally checks compact mobile journey/capability tabs, keyboard access, touch targets and mobile page-length budgets. The removed homepage agent and care-model sections are not mounted. `PREVIEW_URL` can target another origin. QA screenshots are written to `/tmp/firstpass-redesign-*.png`.

The hover stability check captures consecutive rendered frames during continuous cursor movement at standard and retina resolutions. It checks for vegetation disappearing and fine grass shimmer that sparse screenshots can miss. Hero animation controls and the reference analysis are documented in `docs/hero-animation.md`.

## Reference, content and publication

- [Video analysis and design mapping](docs/design-reference.md)
- [Hero animation timing and blue palette](docs/hero-animation.md)
- [Blue artwork edit prompts](docs/blue-asset-prompts.md)
- [Exact source transcript](docs/content-source.txt)
- [Generated artwork prompts](docs/asset-prompts.md)
- The historical private Sites project in `.openai/hosting.json` deploys static `out/` files. That deployment does not support the new demo POST route; deploy the current app using the Next.js runtime.
- The page remains `noindex` for private review. Change `app/layout.tsx` when the approved site should be indexed.
- Demo scheduling opens the published production form at `https://firstpass.ai/#/request-demo`. This redesign does not collect personal data or simulate a submitted request.
- All dark reference treatments have light equivalents. Reduced motion avoids pinned scrolling; WebGL has a static fallback. The mobile hospital hero uses a sticky scroll walkthrough.

The reference is a short video, so its original font, assets and animation keyframes cannot be recovered exactly. The implementation reconstructs the observed compositions and motion while retaining the original Firstpass content.

## Live-site audit guardrails

Read [the audit follow-through](docs/live-site-audit-follow-through.md) before structural, content or interaction changes. It records the PDF findings, fixes, measured mobile baseline and unresolved release work. Source-copy matching is not verification of compliance, integration support or business outcomes. The multipage implementation and source inventory are documented below; independent customer/security evidence remains release work.

## Multipage website

The header has Platform, Client Stories and the demo button. There are four local supporting pages: Platform, Client Stories, Demo and Security. Platform consolidates the beta site's capabilities, patient journey, eight AI agents, integrations, care models, business benefits and comparison; deeper explanations use native disclosures. Client Stories is a local visual reading experience with five exact statements and original attributions from the published testimonials page. Resources and legal information remain available through external footer links. See [the current structure and source map](docs/essential-pages-redesign.md).

The user’s latest source selection is `https://firstpass.ai/beta/#top`. Fresh copy is captured in `content/live/beta-current-source.json` and selected by `scripts/build-essential-content.py` into `content/essential-pages.json`. Older main-site captures remain historical evidence. Platform and Client Stories now add landing-style wave covers, three-tone dark journey glass, scroll-driven workflow chapters, agent selection and editorial quote panels. Both reuse the landing page’s actual animated contact footer. Their motion and source boundaries are documented in [Page experiences](docs/page-experiences.md). The supporting pages retain Inter, paper backgrounds and abstract waves. The hospital 3D model remains exclusive to the landing page.

Run `test:pages`, `test:coverage`, `test:page-design` and `test:experiences` against the preview. The last checks actual forward/reverse scroll behavior and all mobile selectors. Also run the required landing regressions `test:audit` and `test:footer`, `check:content`, `typecheck` and `build`. `PREVIEW_URL=http://127.0.0.1:3001` targets a local production export served with `npm run start -- -p 3001`. `scripts/capture-beta-source.mjs` refreshes the browser source snapshot; review the selected block references if the live page structure changes. Source matching checks transcription, not the factual validity of published claims.

The landing-page hero currently uses a [patient-perspective 3D hospital walkthrough](docs/patient-walkthrough.md): reception → OPD consultation → diagnostics, with continuous desktop and mobile scroll travel. Touch devices use a lighter renderer; reduced motion retains compact selectable still views.

The hospital is authored procedurally in Blender. Its editable source is `assets/blender/firstpass-hospital-reference.blend`; `assets/blender/build_hospital_detailed.py -- --equipment-reference` regenerates both that source and the compressed V4 web GLB. See the walkthrough documentation for export and validation commands, [V3 research](docs/hospital-research-v3.md) for the architecture, and [reference equipment](docs/hospital-reference-equipment.md) for the current scanner recreation without humans. The scene contains 2,679 named source components, batched into 33 meshes for the website (8.36 MB compressed).

## Readable typography

The shared [readability layer](docs/typography-readability.md) applies 16px main copy, larger controls and attributions, stronger contrast and comfortable line spacing throughout the homepage and supporting pages. Run `npm run test:readability` against a running preview for measured sizes, contrast and responsive checks.
