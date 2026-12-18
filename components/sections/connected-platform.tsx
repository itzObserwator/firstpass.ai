'use client';

import dynamic from 'next/dynamic';
import { site, trust } from '@/content/firstpass';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Reveal } from '@/components/animation/reveal';
import { Icon, type IconName } from '@/components/shared/icon';
import { useDesktopConnections } from './integrations';

const IntelligenceNetwork = dynamic(
  () => import('@/components/visuals/intelligence-network'),
  { ssr: false },
);
const groupIcons: IconName[] = ['shield', 'globe', 'workflow'];

/** Keep the four connections legible on phones, even before hydration. */
function PhoneConnections() {
  return (
    <div className="phone-connections" role="group" aria-label={`${site.name} connections`}>
      <div className="phone-connections-core" aria-hidden="true">
        <svg
          viewBox="0 0 120 120"
          preserveAspectRatio="none"
          fill="none"
          stroke="currentColor"
        >
          <path
            d="M6 30H13C35 30 30 60 60 60S85 30 107 30H114 M6 90H13C35 90 30 60 60 60S85 90 107 90H114"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M6 30h0 M6 90h0 M114 30h0 M114 90h0"
            strokeWidth="6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span>
          <img src="/images/firstpass-mark.svg" alt="" width="18" height="31" />
        </span>
      </div>
      <span className="intelligence-label">EHR systems</span>
      <span className="intelligence-label">Messaging</span>
      <span className="intelligence-label">Practice management</span>
      <span className="intelligence-label">{trust.groups[1].items[3]}</span>
    </div>
  );
}

export function ConnectedPlatform() {
  const desktop = useDesktopConnections();
  const [titleLead, titleTail] = trust.title.split(' you ');
  return (
    <section className="section connected-section" id="trust" aria-labelledby="trust-title">
      <div className="section-shell">
        <Reveal className="architecture-heading">
          <h2 id="trust-title">
            <span>{titleLead}</span>
            <br /> you {titleTail}
          </h2>
        </Reveal>
        <div className="intelligence-reveal-anchor">
          {desktop ? <IntelligenceNetwork /> : <PhoneConnections />}
        </div>
        <div className="architecture-capabilities readiness-section">
          <Reveal className="architecture-caption readiness-heading">
            <h3>{trust.label}</h3>
          </Reveal>
          <div className="trust-groups readiness-cards">
            {trust.groups.map((group, index) => (
              <Reveal className="readiness-card" delay={index * 0.1} key={group.title}>
                <details
                  className="readiness-details"
                  onToggle={() => {
                    if (desktop) requestAnimationFrame(() => ScrollTrigger.refresh());
                  }}
                >
                  <summary className="readiness-card-heading">
                    <span className="readiness-icon" aria-hidden="true">
                      <Icon name={groupIcons[index]} size={22} />
                    </span>
                    <h3>{group.title}</h3>
                    <span className="readiness-lead">{group.items[0]}</span>
                    <span className="readiness-toggle" aria-hidden="true">
                      <span className="when-closed">
                        <span className="desktop-connection-copy">View details</span>
                      </span>
                      <span className="when-open">
                        <span className="desktop-connection-copy">Hide details</span>
                      </span>
                    </span>
                  </summary>
                  <ul>
                    {group.items.slice(1).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              </Reveal>
            ))}
          </div>
          <a className="integration-contact-link" href="/security">
            <span className="desktop-connection-copy">Review security and data handling</span>
            <span className="phone-connection-copy">Security and data handling</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export { Integrations } from './integrations';
