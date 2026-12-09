'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { pillars } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Icon } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Desktop scroll reel; mobile and reduced motion show every panel in normal flow. */
export function PlatformReel() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
        const panels = gsap.utils.toArray<HTMLElement>('.pillar-slide', root.current);
        gsap.set(panels.slice(1), { autoAlpha: 0, y: 35 });
        const timeline = gsap.timeline({
          scrollTrigger: {
            id: 'pillar-reel',
            trigger: root.current,
            start: 'top 80px',
            end: '+=2400',
            pin: true,
            scrub: 0.7,
            onUpdate: (self) => setActive(Math.min(4, Math.round(self.progress * 4))),
          },
        });
        panels.forEach((panel, i) => {
          if (!i) return;
          timeline
            .to(panels[i - 1], { autoAlpha: 0, y: -30, duration: 0.25 }, i - 0.35)
            .to(panel, { autoAlpha: 1, y: 0, duration: 0.35 }, i - 0.1);
        });
        timeline.to(
          '.branch-image',
          { xPercent: 8, rotation: -3, duration: 4, ease: 'none' },
          0,
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  const select = (index: number) => {
    const trigger = ScrollTrigger.getById('pillar-reel');
    if (trigger)
      window.scrollTo({
        top: trigger.start + ((trigger.end - trigger.start) * index) / 4,
        behavior: 'smooth',
      });
    else
      document
        .getElementById(`pillar-${index}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <section className="platform-reel" ref={root} id="capabilities">
      <div className="section-shell">
        <SectionHeading
          label="Meet the Patient Experience Operating System™"
          title="A single platform managing every patient touchpoint before, during, and after care."
        />
        <div className="pillar-index" aria-label="Platform capabilities">
          {pillars.map((pillar, index) => (
            <button
              key={pillar.title}
              onClick={() => select(index)}
              aria-current={active === index ? 'step' : undefined}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              {pillar.title}
              <i />
            </button>
          ))}
        </div>
      </div>
      <div className="branch-scene">
        <img
          className="branch-image"
          src="/images/moss-branch.webp"
          alt=""
          width="2172"
          height="724"
          loading="lazy"
        />
        <div className="pillar-slides">
          {pillars.map((pillar, index) => (
            <article className="pillar-slide" key={pillar.title} id={`pillar-${index}`}>
              <div className="pillar-copy">
                <small>{String(index + 1).padStart(2, '0')} / 05</small>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
                <div className="pillar-agents">
                  {pillar.agents.map((agent) => (
                    <span key={agent}>
                      <Icon name="check" size={12} />
                      {agent}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pillar-float-card">
                <div>
                  <Icon
                    name={index === 2 ? 'payment' : index === 3 ? 'heart' : 'activity'}
                    size={17}
                  />
                  <span>{pillar.metricLabel}</span>
                  <span>···</span>
                </div>
                <strong className={pillar.metric.length > 10 ? 'long-metric' : ''}>
                  {pillar.metric}
                </strong>
                <p>{pillar.detail}</p>
                <div className="signal-chart" aria-hidden="true">
                  {Array.from({ length: 28 }, (_, i) => (
                    <i key={i} style={{ height: `${20 + ((i * 17) % 49) + i * 1.5}%` }} />
                  ))}
                </div>
                <span className="sample-label">Illustrative sample</span>
              </div>
              <div className="branch-note branch-note-top">
                <Icon name="shield" size={15} />
                <span>
                  Insurance verified<strong>97%</strong>
                </span>
              </div>
              <div className="branch-note branch-note-bottom">
                <Icon name="check" size={15} />
                <span>
                  Intake complete<strong>92%</strong>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
