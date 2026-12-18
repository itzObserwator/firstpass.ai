'use client';

import { useRef, useState } from 'react';
import { Tabs } from 'radix-ui';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { JourneySurface } from '@/components/visuals/journey-surface';
import { capabilityDemoHref } from '@/content/demo-form';
import { phoneWorkflows } from '@/content/buyer-journey';
import { pillars, site } from '@/content/firstpass';
import { useReelHover } from '@/hooks/use-reel-hover';
import { Icon } from '@/components/shared/icon';
import LogoWave from '@/components/visuals/logo-wave';
import { TabRail } from '@/components/shared/tab-rail';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function populateReel(timeline: gsap.core.Timeline, panels: HTMLElement[]) {
  gsap.set(panels.slice(1), { autoAlpha: 0, y: 35 });
  const cards = panels.flatMap((panel) => [
    ...panel.querySelectorAll('.pillar-copy, .branch-note'),
  ]);
  timeline.fromTo(
    cards,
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
}

// A pinned scene needs room for the header, portrait and both readable cards.
// Short landscape windows use the same selectable layout as reduced motion.
export const desktopReel =
  '(min-width: 801px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';
// The ribbon follows the corresponding existing stage in the patient journey.
const capabilityStages: Record<string, string> = {
  Access: 'Booked',
  Engagement: 'Checked in',
  'Financial experience': 'Paid',
  'Experience management': 'Feedback given',
  Growth: 'Booked',
};

const workflowIcons = ['calendar', 'message', 'payment', 'heart', 'growth'] as const;
function PillarMetric({
  pillar,
  persistent = false,
}: {
  pillar: (typeof pillars)[number];
  persistent?: boolean;
}) {
  return (
    <div
      className={persistent ? 'pillar-float-card pillar-current-metric' : 'pillar-float-card'}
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
      <a className="pillar-metric-action" href={capabilityDemoHref(pillar.title)}>
        {site.cta}
        <span aria-hidden="true">
          <Icon name="plus" size={9} />
        </span>
      </a>
    </div>
  );
}

export function PlatformReel() {
  const root = useRef<HTMLElement>(null);
  const desktopSpacer = useRef<HTMLDivElement>(null);
  const [activePillar, setActivePillar] = useState('0');
  const stage = capabilityStages[pillars[Number(activePillar)].title];
  const seek = useRef<((index: number) => void) | null>(null);
  useReelHover(root);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(desktopReel, () => {
        const section = root.current!;
        const spacer = desktopSpacer.current!;
        const panels = [...section.querySelectorAll<HTMLElement>('.pillar-slide')];
        const mode = 'is-desktop-reel';
        section.classList.add(mode);
        const timeline = gsap.timeline({ paused: true });
        populateReel(timeline, panels);
        let current = -1;
        const syncSelection = () => {
          const index = gsap.utils.clamp(
            0,
            panels.length - 1,
            Math.floor(timeline.time() + 0.1),
          );
          if (index === current) return;
          current = index;
          setActivePillar(String(index));
          panels.forEach((panel, i) => {
            const active = i === index;
            panel.inert = !active;
            panel.setAttribute('aria-hidden', String(!active));
            panel.dataset.reelActive = String(active);
          });
        };
        timeline.eventCallback('onUpdate', syncSelection);
        syncSelection();
        let measuredWidth = innerWidth;
        let measuredHeight = innerHeight;
        const trigger = ScrollTrigger.create({
          id: 'pillar-reel',
          trigger: section,
          start: 'top 80px',
          end: '+=2400',
          pin: true,
          // A desktop refresh can run inside a tab's focus event after a
          // resize. Reuse the parent so GSAP never removes the focused tab.
          pinSpacer: spacer,
          animation: timeline,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measuredWidth = innerWidth;
            measuredHeight = innerHeight;
            syncSelection();
          },
        });
        // Jump to a fully revealed hold. Finish the scrub immediately so a
        // keyboard selection never races the preceding scroll animation.
        seek.current = (index) => {
          // A key press can arrive before the debounced resize refresh. Recompute
          // the pin position before jumping, especially at the last tab.
          if (measuredWidth !== innerWidth || measuredHeight !== innerHeight) {
            ScrollTrigger.refresh();
          }
          const time = Math.min(index ? index + 0.45 : 0.635, timeline.duration());
          const progress = time / timeline.duration();
          const position = trigger.start + progress * (trigger.end - trigger.start);
          if (
            Math.abs(trigger.scroll() - position) < 1 &&
            Math.abs(timeline.time() - time) < 0.01
          )
            return;
          trigger.scroll(position);
          ScrollTrigger.update();
          trigger.getTween()?.progress(1);
          timeline.time(time);
          syncSelection();
        };
        return () => {
          seek.current = null;
          trigger.kill();
          spacer?.classList.remove('pin-spacer', 'pin-spacer-pillar-reel');
          timeline.kill();
          section.classList.remove(mode);
          panels.forEach((panel) => {
            panel.inert = false;
            panel.removeAttribute('aria-hidden');
            delete panel.dataset.reelActive;
          });
          gsap.set(
            [
              ...panels,
              ...section.querySelectorAll('.pillar-copy, .pillar-float-card, .branch-note'),
            ],
            { clearProps: 'opacity,visibility,transform' },
          );
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  const reel = (
    <Tabs.Root
      value={activePillar}
      onValueChange={(value) => {
        setActivePillar(value);
        seek.current?.(Number(value));
      }}
      asChild
    >
      <section
        className="platform-reel"
        ref={root}
        id="capabilities"
        aria-label="Platform capabilities"
      >
        <h2 className="phone-capabilities-title">
          What can your team <span>automate?</span>
        </h2>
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
                onFocus={() => {
                  // Tab entry can land before the first card has faded in.
                  if (activePillar === String(index)) seek.current?.(index);
                }}
                onClick={() => seek.current?.(index)}
              >
                <span className="wide-stage">{pillar.title}</span>
                <span className="phone-stage">
                  <Icon name={workflowIcons[index]} size={21} />
                  {phoneWorkflows[index].label}
                </span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </TabRail>
        <div className="branch-scene">
          <div className="pillar-surface-anchor">
            <JourneySurface className="pillar-surface-destination" metric stage={stage} />
          </div>
          <div className="branch-image">
            <LogoWave />
          </div>
          <div className="pillar-slides">
            {pillars.map((pillar, index) => (
              <Tabs.Content key={pillar.title} value={String(index)} forceMount asChild>
                <article className="pillar-slide" id={`pillar-${index}`} tabIndex={-1}>
                  <div className="pillar-copy">
                    <small>{String(index + 1).padStart(2, '0')} / 05</small>
                    <h3>
                      <span className="wide-stage">{pillar.title}</span>
                      <span className="phone-stage">{phoneWorkflows[index].title}</span>
                    </h3>
                    <p>
                      <span className="wide-stage">{pillar.description}</span>
                      <span className="phone-stage">{phoneWorkflows[index].example}</span>
                    </p>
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
                    <PillarMetric pillar={pillar} />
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
          {/* On desktop the action stays mounted while the surrounding panels scrub. */}
          <PillarMetric pillar={pillars[Number(activePillar)]} persistent />
        </div>
      </section>
    </Tabs.Root>
  );
  return <div ref={desktopSpacer}>{reel}</div>;
}
