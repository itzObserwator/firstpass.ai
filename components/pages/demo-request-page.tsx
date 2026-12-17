import { SiteHeader } from '@/components/sections/site-header';
import { BrandFooter } from '@/components/shared/brand-footer';
import { Icon } from '@/components/shared/icon';
import { productionCopyright } from '@/content/essential-pages';
import { journey, site } from '@/content/firstpass';
import { demoForm } from '@/content/demo-form';
import { DemoRequestForm } from './demo-request-form';
import { Reveal } from '@/components/animation/reveal';

const includeIcons = ['calendar', 'workflow', 'growth', 'activity'] as const;

export function DemoRequestPage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="essential-page demo-request-page">
        <div className="essential-shell">
          <header className="demo-request-intro">
            <Reveal>
              <h1 id="page-title" aria-label={demoForm.title}>
                <span>Request a</span> <span>personalized demo</span>
              </h1>
              <p className="essential-hero-description">{demoForm.description}</p>
            </Reveal>
          </header>
          <div className="demo-request-workspace">
            <aside className="demo-request-aside" aria-labelledby="demo-includes-title">
              <div className="demo-care-visual">
                <div className="demo-brand-capsule">
                  <img src="/images/firstpass-mark.svg" width="26" height="34" alt="" />
                  <span>{site.name}</span>
                </div>
                <svg
                  className="demo-care-connections"
                  viewBox="0 0 360 72"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M180 0v18M180 18H70q-10 0-10 10v36M180 18v46M180 18h110q10 0 10 10v36" />
                  <circle cx="60" cy="64" r="4" />
                  <circle cx="180" cy="64" r="4" />
                  <circle cx="300" cy="64" r="4" />
                </svg>
                <ol className="demo-care-stages">
                  {journey.stages.map((stage) => (
                    <li key={stage.title}>{stage.title}</li>
                  ))}
                </ol>
              </div>
              <Reveal className="demo-includes essential-copy">
                <h2 id="demo-includes-title">{demoForm.includesTitle}</h2>
                <ul>
                  {demoForm.includes.map((item, index) => (
                    <li key={item}>
                      <span className="demo-include-icon">
                        <Icon name={includeIcons[index]} size={20} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </aside>
            <DemoRequestForm />
          </div>
        </div>
        <img
          className="demo-request-waves"
          src="/images/footer-abstract-waves.svg"
          width="1920"
          height="700"
          alt=""
          aria-hidden="true"
        />
      </main>
      <div className="essential-footer demo-request-footer">
        <div className="section-shell">
          <BrandFooter copyright={productionCopyright} />
        </div>
      </div>
    </>
  );
}
