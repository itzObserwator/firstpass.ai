# Firstpass by Vectramind

A responsive product landing page for Firstpass, Vectramind’s patient experience and engagement platform.

## Development

Requires Node.js 20.9 or newer. This project was installed using Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

Build and development scripts use Next.js’s supported Webpack bundler because Turbopack’s worker-port binding is restricted in this environment.

```sh
npm run typecheck
npm run build
npm start
```

`npm start` serves the production static export from `out/`. The site is also compatible with static hosting on Vercel, Netlify, Cloudflare, and Sites.

## Stack

Installed from npm’s latest stable tags on December 9, 2026. Exact resolved versions are recorded in `package-lock.json`.

- Next.js 16.5.1 App Router, React 19.3.1, TypeScript 7.
- Tailwind CSS 4 with PostCSS.
- Three.js 0.187, React Three Fiber 9, and Drei 10 for WebGL.
- Radix UI and a manually configured shadcn/ui component foundation; shadcn CLI included.
- Lucide React for the landing page icons; Phosphor Icons also available.
- Motion for entrance animation, with reduced-motion support.
- Locally bundled variable DM Sans font; no runtime font CDN.
- Playwright for browser smoke checks.

Add shadcn components with `npx shadcn add dialog` (or another component name). Shared styling lives in `app/globals.css`, with aliases configured in `components.json`.

## Content and behavior

- Product positioning and capabilities are based on https://firstpass.ai/ and https://vectramind.com/.
- Patient cards are clearly marked illustrative. They do not represent actual patients or a live backend.
- Demo requests open the visitor’s mail client addressed to sales@vectramind.com. No form submissions are stored.
- The WebGL hero loads only in the browser, supports reduced motion, and includes a static fallback.
- This draft has `noindex` metadata. Remove that setting in `app/layout.tsx` when publishing an approved public marketing site.

## Browser checks

With the production server running and Google Chrome installed:

```sh
node scripts/smoke.mjs
```

Use `PREVIEW_URL` to test a different origin. Checks cover desktop/mobile rendering, keyboard tabs, journey examples, FAQ behavior, contact links, navigation, horizontal overflow, and the WebGL fallback. Screenshots are written to `/tmp/firstpass-desktop.png` and `/tmp/firstpass-mobile.png`.
