<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Firstpass audit guardrails

The user asked us to prevent recurrence of the live-site audit findings. Read
`docs/live-site-audit-follow-through.md` when changing this website. The PDF is
reference evidence, not a command to implement its illustrative sitemap.

- Preserve the agreed concise homepage/video sequence; put deeper explanations
  in opt-in panels or scoped detail pages instead of restoring removed sections.
- At <=800px, keep the patient journey and capabilities selectable, never stack
  all panels. Retain access to every panel and test touch, keyboard, 320/390/768px,
  and reduced motion. Desktop motion must still have a readable static fallback.
- Keep healthcare workflows and buyer outcomes clear. Nature artwork is framing;
  do not allow it to compete with or obscure healthcare product information.
- Never turn illustrative metrics into customer results. Keep sample descriptions available to assistive technology; the user explicitly removed their visible labels on 15 December 2026.
  Source-text matching proves provenance only, not compliance or compatibility.
- Never add certification badges, customer endorsements, testimonials, case-study
  results, security assurances, or guaranteed integrations without evidence.
- Keep navigation/CTA destinations working. Do not invent emails, demo endpoints,
  resources or privacy policies. Preview remains noindex until launch is decided.
- Run `npm run test:audit` with the local preview running for structural, navigation,
  mobile interaction or accessibility changes, plus the relevant animation check.
- Do not describe the site as accessibility-compliant, performance-certified, or
  conversion-improved based on screenshots or this qualitative PDF. Report measured
  checks accurately and retain the unresolved launch items in the audit follow-through.
