import { ScrollProvider } from '@/components/animation/scroll-provider';
import { SiteHeader } from '@/components/sections/site-header';
import { Hero } from '@/components/sections/hero';
import { Fragmentation } from '@/components/sections/fragmentation';
import { PatientJourney } from '@/components/sections/patient-journey';
import { PlatformReel } from '@/components/sections/platform-reel';
import { PatientStory } from '@/components/sections/patient-story';
import { AgentWorkforce } from '@/components/sections/agent-workforce';
import { ConnectedPlatform, Integrations } from '@/components/sections/connected-platform';
import { CareSolutions, BusinessImpact } from '@/components/sections/care-solutions';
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
      <main id="main">
        <Hero />
        <Fragmentation />
        <PatientJourney />
        <PlatformReel />
        <PatientStory />
        <AgentWorkforce />
        <ConnectedPlatform />
        <Integrations />
        <CareSolutions />
        <BusinessImpact />
        <Comparison />
        <SiteFooter />
      </main>
    </ScrollProvider>
  );
}
