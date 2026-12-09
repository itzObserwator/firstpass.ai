'use client';

import dynamic from 'next/dynamic';
import { trust, site } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Reveal } from '@/components/animation/reveal';
import { Icon, type IconName } from '@/components/shared/icon';

const IntelligenceNetwork = dynamic(
  () => import('@/components/visuals/intelligence-network'),
  { ssr: false },
);
const groupIcons: IconName[] = ['shield', 'globe', 'workflow'];

export function ConnectedPlatform() {
  return (
    <section className="section connected-section" id="trust">
      <div className="section-shell">
        <SectionHeading
          label={trust.label}
          title={trust.title}
          description={trust.description}
        />
        <div className="network-scene">
          <div className="network-grid" />
          <IntelligenceNetwork />
          <div className="network-core">
            <span>{site.name}</span>
            <i />
            <small>One operating system.</small>
          </div>
          <div className="network-label network-label-left">AI native</div>
          <div className="network-label network-label-right">Open & connected</div>
          <div className="network-label network-label-bottom">Enterprise ready</div>
        </div>
        <div className="trust-groups">
          {trust.groups.map((group, index) => (
            <Reveal delay={index * 0.1} key={group.title}>
              <Icon name={groupIcons[index]} size={22} />
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Integrations() {
  return (
    <section className="section integrations-section">
      <div className="section-shell">
        <SectionHeading
          centered
          label="Open & connected"
          title={trust.title}
          description={trust.description}
        />
        <Reveal className="integration-arch">
          <svg viewBox="0 0 1000 220" aria-hidden="true">
            <path d="M30 210 Q500 -80 970 210" fill="none" stroke="#e0e4dc" />
          </svg>
          <div className="integration-core">
            <img
              src="/images/moss-branch.webp"
              alt=""
              width="2172"
              height="724"
              loading="lazy"
            />
            <span>{site.name}</span>
          </div>
          {trust.integrations.map((name, index) => {
            // Leave a real gap for the central brand pill so no EHR is obscured.
            const x = index < 4 ? 3 + index * 10 : 67 + (index - 4) * 10;
            const y = 22 + Math.pow((x - 50) / 47, 2) * 110;
            return (
              <div
                key={name}
                className={`integration-node integration-node-${index}`}
                style={{ left: `${x}%`, top: `${y}px` }}
              >
                <span>
                  {name === 'Oracle Health'
                    ? 'O'
                    : name === 'eClinicalWorks'
                      ? 'eCW'
                      : name === 'athenahealth'
                        ? 'a'
                        : name[0]}
                </span>
                <small>{name}</small>
              </div>
            );
          })}
        </Reveal>
        <p className="integration-caption">{trust.integrationsLabel}</p>
      </div>
    </section>
  );
}
