'use client';

import dynamic from 'next/dynamic';
import { trust } from '@/content/firstpass';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Reveal } from '@/components/animation/reveal';
import { Icon, type IconName } from '@/components/shared/icon';

const IntelligenceNetwork = dynamic(
  () => import('@/components/visuals/intelligence-network'),
  { ssr: false },
);
const groupIcons: IconName[] = ['shield', 'globe', 'workflow'];

export function ConnectedPlatform() {
  const [titleLead, titleTail] = trust.title.split(' you ');
  return (
    <section className="section connected-section" id="trust">
      <div className="section-shell">
        <Reveal
          className="architecture-heading"
          mobileText
          mobileTrigger=".intelligence-reveal-anchor"
        >
          <h2>
            <span>{titleLead}</span>
            <br />
            you {titleTail}
          </h2>
        </Reveal>
        <div className="intelligence-reveal-anchor">
          <IntelligenceNetwork />
        </div>
        <div className="architecture-capabilities readiness-section">
          <Reveal className="architecture-caption readiness-heading" mobileText>
            <h3>{trust.label}</h3>
          </Reveal>
          <div className="trust-groups readiness-cards">
            {trust.groups.map((group, index) => (
              <Reveal
                className="readiness-card"
                delay={index * 0.1}
                key={group.title}
                mobileText
              >
                <div className="readiness-card-heading">
                  <span className="readiness-icon" aria-hidden="true">
                    <Icon name={groupIcons[index]} size={22} />
                  </span>
                  <h3>{group.title}</h3>
                </div>
                <p className="readiness-lead">{group.items[0]}</p>
                <details
                  className="readiness-details"
                  onToggle={() => requestAnimationFrame(() => ScrollTrigger.refresh())}
                >
                  <summary>
                    <span className="when-closed">View details</span>
                    <span className="when-open">Hide details</span>
                    <span className="sr-only"> for {group.title}</span>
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
            Review security and data handling <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export { Integrations } from './integrations';
