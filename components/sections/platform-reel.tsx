'use client';

import { useRef } from 'react';
import { Tabs } from 'radix-ui';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { JourneySurface } from '@/components/visuals/journey-surface';
import { pillars, site } from '@/content/firstpass';
import { useReelHover } from '@/hooks/use-reel-hover';
import { Icon } from '@/components/shared/icon';
import LogoWave from '@/components/visuals/logo-wave';
import { TabRail } from '@/components/shared/tab-rail';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Desktop scroll reel; mobile uses accessible tabs, reduced-motion desktop stays static. */
export function PlatformReel({
  activePillar,
  onPillarChange,
}: {
  activePillar: string;
  onPillarChange: (value: string) => void;
}) {
  const root = useRef<HTMLElement>(null);
  useReelHover(root);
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
          },
        });
        timeline.fromTo(
          '.pillar-copy, .pillar-float-card, .branch-note',
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          0.12,
        );
        panels.forEach((panel, i) => {
          if (!i) return;
          timeline
            .to(panels[i - 1], { autoAlpha: 0, y: -30, duration: 0.25 }, i - 0.35)
            .to(panel, { autoAlpha: 1, y: 0, duration: 0.35 }, i - 0.1);
        });
      });
      mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
        const section = root.current!;
        const scene = section.querySelector<HTMLElement>('.branch-scene')!;
        const panels = [...section.querySelectorAll<HTMLElement>('.pillar-slide')];
        let current = -1;
        section.classList.add('is-mobile-reel');
        const select = (index: number, immediate = false) => {
          if (index === current) return;
          current = index;
          section.dataset.mobileReelIndex = String(index);
          panels.forEach((panel, i) => {
            const active = i === index;
            // Only the current content participates in keyboard and screen-reader navigation.
            panel.inert = !active;
            panel.setAttribute('aria-hidden', String(!active));
            panel.dataset.reelActive = String(active);
            gsap.to(panel, {
              autoAlpha: active ? 1 : 0,
              y: active ? 0 : i < index ? -12 : 12,
              duration: immediate ? 0 : 0.22,
              overwrite: true,
              ease: 'power2.out',
            });
          });
        };
        select(0, true);
        const trigger = ScrollTrigger.create({
          id: 'mobile-pillar-reel',
          trigger: scene,
          start: 'top 68px',
          end: () => `+=${Math.max(420, innerHeight * 0.7) * (panels.length - 1)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => select(Math.round(self.progress * (panels.length - 1))),
          onRefresh: (self) => select(Math.round(self.progress * (panels.length - 1)), true),
        });
        return () => {
          trigger.kill();
          section.classList.remove('is-mobile-reel');
          delete section.dataset.mobileReelIndex;
          panels.forEach((panel) => {
            panel.inert = false;
            panel.removeAttribute('aria-hidden');
            delete panel.dataset.reelActive;
          });
          gsap.set(panels, { clearProps: 'opacity,visibility,transform' });
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <Tabs.Root value={activePillar} onValueChange={onPillarChange} asChild>
      <section
        className="platform-reel"
        ref={root}
        id="capabilities"
        aria-label="Platform capabilities"
      >
        <TabRail>
          <Tabs.List
            className="compact-section-tabs capability-mobile-tabs"
            aria-label="Platform capabilities"
          >
            {pillars.map((pillar, index) => (
              <Tabs.Trigger
                key={pillar.title}
                value={String(index)}
                aria-controls={`pillar-${index}`}
              >
                {pillar.title}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </TabRail>
        <div className="branch-scene">
          <div className="journey-mobile-arrival mobile-reel-portrait" aria-hidden="true">
            <JourneySurface className="journey-mobile-destination" metric />
          </div>
          <div className="pillar-surface-anchor">
            <JourneySurface className="pillar-surface-destination" metric />
          </div>
          <div className="branch-image">
            <LogoWave />
          </div>
          <div className="pillar-slides">
            {pillars.map((pillar, index) => (
              <Tabs.Content key={pillar.title} value={String(index)} forceMount asChild>
                <article className="pillar-slide" id={`pillar-${index}`}>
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
                  <div className="pillar-card-composition">
                    {activePillar === String(index) && (
                      <div className="journey-mobile-arrival" aria-hidden="true">
                        <JourneySurface className="journey-mobile-destination" metric />
                      </div>
                    )}
                    <div
                      className="pillar-float-card"
                      role="group"
                      aria-label={`${pillar.title} metrics preview`}
                    >
                      <strong className={pillar.metric.length > 10 ? 'long-metric' : ''}>
                        {pillar.metric.startsWith('✓') ? (
                          <>
                            <span className="pillar-confirmation-check">
                              <Icon name="check" size={17} />
                            </span>
                            <span>{pillar.metric.replace(/^✓\s*/, '')}</span>
                          </>
                        ) : (
                          pillar.metric
                        )}
                      </strong>
                      <p className="pillar-metric-label">{pillar.metricLabel}</p>
                      <a className="pillar-metric-action" href="/demo">
                        {site.cta}
                        <span aria-hidden="true">
                          <Icon name="plus" size={9} />
                        </span>
                      </a>
                    </div>
                    <div
                      className="branch-note branch-note-bottom"
                      role="note"
                      aria-label={`${pillar.title} workflow notification`}
                    >
                      <div className="branch-notification-heading">
                        <span aria-hidden="true" />
                        {pillar.title}
                      </div>
                      <p>{pillar.detail}</p>
                    </div>
                  </div>
                </article>
              </Tabs.Content>
            ))}
          </div>
        </div>
      </section>
    </Tabs.Root>
  );
}
