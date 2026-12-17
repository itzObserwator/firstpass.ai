'use client';

import { JourneySurface } from '@/components/visuals/journey-surface';
import { journey, pillars, agents } from '@/content/firstpass';
import { JourneyMetrics } from '@/components/visuals/journey-metrics';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SectionHeading } from '@/components/shared/section-heading';
import { Reveal } from '@/components/animation/reveal';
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
      media.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
        const tabs = root.current!.querySelector<HTMLElement>('.journey-mobile-tabs')!;
        tabs.dataset.revealState = 'waiting';
        const entrance = gsap.fromTo(
          tabs.querySelectorAll('button'),
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.07,
            ease: 'power3.out',
            onStart: () => {
              tabs.dataset.revealState = 'revealing';
            },
            onComplete: () => {
              tabs.dataset.revealState = 'ready';
            },
            scrollTrigger: { trigger: tabs, start: 'top 65%', once: true },
          },
        );
        const showFocusedTabs = () => {
          entrance.progress(1);
          entrance.scrollTrigger?.kill();
        };
        tabs.addEventListener('focusin', showFocusedTabs);
        return () => {
          tabs.removeEventListener('focusin', showFocusedTabs);
          delete tabs.dataset.revealState;
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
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
      });
      media.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
        // Only the selected panel is laid out on mobile. Replay its layered
        // entrance on selection rather than animating all three hidden panels.
        const panel = root.current!.querySelector<HTMLElement>(
          `.journey-tone-${activeStage}`,
        )!;
        const select = gsap.utils.selector(panel);
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: panel.querySelector('.journey-glass'),
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        });
        timeline
          .fromTo(
            select('.journey-art-background'),
            { y: 28, scale: 0.97, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, duration: 0.65, ease: 'power3.out' },
            0.05,
          )
          .fromTo(
            select('.journey-glass'),
            { y: 55, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out' },
            0.15,
          );
        const bars = select(
          '.journey-preparation-track > div, .journey-completion-rail > span',
        );
        if (bars.length)
          timeline.fromTo(
            bars,
            {
              scaleX: activeStage === '1' ? 0 : 1,
              scaleY: activeStage === '0' ? 0 : 1,
              transformOrigin: activeStage === '0' ? 'center bottom' : 'left center',
            },
            { scaleX: 1, scaleY: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' },
            0.4,
          );
        if (activeStage === '2')
          timeline.fromTo(
            select('.journey-feedback-network'),
            { scale: 0.9, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' },
            0.4,
          );
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [activeStage], revertOnUpdate: true },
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
          title={journey.title}
          mobileTrigger=".journey-mobile-tabs"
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
                  <Reveal
                    key={`${index}-${activeStage === String(index)}`}
                    className="journey-column-heading"
                    mobileText
                    mobileOnly
                    mobileTrigger=".journey-mobile-tabs"
                  >
                    <span className="journey-stage-index">0{index + 1}</span>
                    <h3>{stage.title}</h3>
                    <p>{stage.categories.join(' · ')}</p>
                  </Reveal>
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
