'use client';

import dynamic from 'next/dynamic';
import { trust, site } from '@/content/firstpass';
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
        <Reveal className="architecture-heading">
          <h2>
            <span>{titleLead}</span>
            <br />
            you {titleTail}
          </h2>
        </Reveal>
        <IntelligenceNetwork />
        <div className="architecture-capabilities">
          <Reveal className="architecture-caption">
            <span>{site.name}</span>
            <h3>{trust.label}</h3>
          </Reveal>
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
      </div>
    </section>
  );
}

export { Integrations } from './integrations';
