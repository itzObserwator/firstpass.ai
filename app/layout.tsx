import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './styles/hero.css';
import './styles/hospital-walkthrough.css';
import './styles/dashboard.css';
import './styles/journey.css';
import './styles/journey-cards.css';
import './styles/connected.css';
import './styles/integrations.css';
import './styles/comparison.css';
import './styles/closing.css';
import './styles/audit-improvements.css';
import './styles/branch-cards.css';
import './styles/essential-pages.css';
import './styles/page-experiences.css';
import './styles/readability.css';
import './styles/section-labels.css';
import './styles/readiness-cards.css';
import './styles/mobile-hospital-scroll.css';
import './styles/mobile-journey-cards.css';
import './styles/mobile-journey-handoff.css';
import './styles/mobile-intelligence-network.css';
import './styles/mobile-capabilities.css';
import './styles/mobile-footer.css';
import './styles/demo-form.css';
import './styles/interactions.css';
import './styles/tab-rail.css';
import './styles/mobile-home.css';
import './styles/mobile-platform.css';
import './styles/page-text-reveals.css';
import './styles/story-navigation.css';
import './styles/comparison-layout.css';
import './styles/agent-library.css';

// Preload one self-hosted, variable Latin face and use a metric-adjusted
// fallback while it loads. The package is pinned by package-lock.json.
const Inter = localFont({
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
  adjustFontFallback: 'Arial',
});

export const metadata: Metadata = {
  title: 'firstpass ai — The Patient Experience Operating System™',
  description:
    'Transform every patient interaction with AI-powered automation across access, engagement, communications, payments, reputation, and retention.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={Inter.variable}>
      <body>
        <noscript>
          <style>{`
            [style*="opacity:0"], [style*="opacity: 0"] {
              opacity: 1 !important; filter: none !important; transform: none !important;
            }
            .directory-filters, .preview-switcher, .demo-selectors, .page-story-mobile-tabs, .live-plan-tabs, .scene-care-tabs { display: none !important; }
            .page-story-step[data-state='inactive'], .live-plan-panel[data-state='inactive'], .scene-care-panel[data-state='inactive'] { display: block !important; }
            .compact-section-tabs { display: none !important; }
            .journey-reference .journey-column[data-state='inactive'] { display: block !important; }
            .journey-experience .pillar-slide[data-state='inactive'] { display: flex !important; }
          `}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
