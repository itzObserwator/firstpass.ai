import { buyerJourney } from '@/content/buyer-journey';
import { ScrollProvider } from '@/components/animation/scroll-provider';
import { SiteHeader } from '@/components/sections/site-header';
import { Hero } from '@/components/sections/hero';
import { JourneyExperience } from '@/components/sections/journey-experience';
import { ConnectedPlatform, Integrations } from '@/components/sections/connected-platform';
import { Comparison } from '@/components/sections/comparison';
import { SiteFooter } from '@/components/sections/site-footer';

/** Page composition only. Each section owns its layout; copy lives in content/. */
export default function LandingPage() {
  return (
    <ScrollProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div id="top" />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="home-page">
        <Hero />
        <JourneyExperience />
        <aside className="client-story-link" aria-label="Client feedback">
          <p>{buyerJourney.story}</p>
          <a href="/client-stories#story-03">
            Read the director’s account <span aria-hidden="true">→</span>
          </a>
        </aside>
        <ConnectedPlatform />
        <Integrations />
        <Comparison />
        <SiteFooter />
      </main>
    </ScrollProvider>
  );
}
