'use client';

import { JourneySurface } from '@/components/visuals/journey-surface';
import { phoneStages } from '@/content/buyer-journey';
import { journey, pillars, agents } from '@/content/firstpass';
import { JourneyMetrics } from '@/components/visuals/journey-metrics';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SectionHeading } from '@/components/shared/section-heading';
import { Tabs } from 'radix-ui';
import { Icon, type IconName } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const icons: IconName[] = ['calendar', 'activity', 'heart'];
const metricTitles = [
  pillars[0].agents[0],
  journey.stages[1].tasks[0][0],
  agents.find(({ name }) => name === 'Experience Agent')!.subtitle,
];
export function PatientJourney({
  activeStage,
  onStageChange,
}: {
  activeStage: string;
  onStageChange: (stage: string) => void;
}) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        '(min-width: 801px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const timeline = gsap.timeline({
            onUpdate: () => {
              root.current?.dispatchEvent(
                new Event('journey-surface-update', { bubbles: true }),
              );
            },
            scrollTrigger: {
              trigger: root.current!.querySelector('.journey-grid'),
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          });
          timeline
            .fromTo(
              '.journey-column-heading',
              { y: 18, autoAlpha: 0, filter: 'blur(5px)' },
              {
                y: 0,
                autoAlpha: 1,
                filter: 'blur(0px)',
                duration: 0.75,
                stagger: 0.1,
                ease: 'power3.out',
              },
              0,
            )
            .fromTo(
              '.journey-art-background',
              { y: 55, scale: 0.96, autoAlpha: 0, filter: 'blur(12px)' },
              {
                y: 0,
                scale: 1,
                autoAlpha: 1,
                filter: 'blur(0px)',
                duration: 1,
                stagger: 0.13,
                ease: 'power3.out',
              },
              0.12,
            )
            .fromTo(
              '.journey-glass',
              { y: 105, rotateX: -9, autoAlpha: 0, filter: 'blur(8px)' },
              {
                y: 0,
                rotateX: 0,
                autoAlpha: 1,
                filter: 'blur(0px)',
                duration: 1.2,
                stagger: 0.14,
                ease: 'power3.out',
              },
              0.3,
            );
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <section
      className="section journey-section journey-reference"
      id="journey"
      tabIndex={-1}
      ref={root}
    >
      <div className="section-shell">
        <SectionHeading
          label={journey.label}
          title={
            <>
              <span className="wide-stage">{journey.title}</span>
              <span className="phone-stage">
                From booking to <span className="phone-accent">follow‑up</span>
              </span>
            </>
          }
        />
        <Tabs.Root value={activeStage} onValueChange={onStageChange} asChild>
          <div className="journey-grid">
            <Tabs.List
              className="compact-section-tabs journey-mobile-tabs"
              aria-label="Patient journey stages"
            >
              {journey.stages.map((stage, index) => (
                <Tabs.Trigger key={stage.title} value={String(index)}>
                  {stage.title}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {journey.stages.map((stage, index) => (
              <Tabs.Content key={stage.title} value={String(index)} forceMount asChild>
                <article className={`journey-column journey-tone-${index}`}>
                  <div className="journey-column-heading">
                    <span className="journey-stage-index">0{index + 1}</span>
                    <h3>
                      <span className="wide-stage">{stage.title}</span>
                      <span className="phone-stage">{phoneStages[index].title}</span>
                    </h3>
                    <p>
                      <span className="wide-stage">{stage.categories.join(' · ')}</span>
                      <span className="phone-stage">{phoneStages[index].example}</span>
                    </p>
                  </div>
                  <div className="journey-art">
                    <JourneySurface
                      metric={index === 1}
                      className={`journey-art-background ${index === 1 ? 'journey-surface-origin' : ''}`}
                      aria-hidden="true"
                    />
                    <div
                      className={`journey-glass journey-metric-card journey-metric-card-${index}`}
                      role="group"
                      aria-label={`${stage.title} metrics preview`}
                    >
                      <div className="glass-card-heading">
                        <Icon name={icons[index]} size={18} />
                        <span>{metricTitles[index]}</span>
                      </div>
                      <JourneyMetrics stage={index} />
                    </div>
                  </div>
                </article>
              </Tabs.Content>
            ))}
          </div>
        </Tabs.Root>
      </div>
    </section>
  );
}
