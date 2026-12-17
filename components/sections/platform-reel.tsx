'use client';

import { useRef, useState } from 'react';
import { Tabs } from 'radix-ui';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { JourneySurface } from '@/components/visuals/journey-surface';
import { capabilityDemoHref } from '@/content/demo-form';
import { pillars, site } from '@/content/firstpass';
import { useReelHover } from '@/hooks/use-reel-hover';
import { Icon } from '@/components/shared/icon';
import LogoWave from '@/components/visuals/logo-wave';
import { TabRail } from '@/components/shared/tab-rail';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Both breakpoints share the same scroll choreography; travel fits their card gaps. */
function populateReel(timeline: gsap.core.Timeline, panels: HTMLElement[], mobile = false) {
  gsap.set(panels.slice(1), { autoAlpha: 0, y: mobile ? 8 : 35 });
  const cards = panels.flatMap((panel) => [
    ...panel.querySelectorAll(
      mobile ? '.pillar-copy, .pillar-float-card, .branch-note' : '.pillar-copy, .branch-note',
    ),
  ]);
  if (mobile) gsap.set(cards, { rotation: 0 });
  timeline.fromTo(
    cards,
    { autoAlpha: 0, y: mobile ? 8 : 16 },
    { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' },
    0.12,
  );
  panels.forEach((panel, i) => {
    if (!i) return;
    timeline
      .to(panels[i - 1], { autoAlpha: 0, y: mobile ? -8 : -30, duration: 0.25 }, i - 0.35)
      .to(panel, { autoAlpha: 1, y: 0, duration: 0.35 }, i - 0.1);
  });
}

// A pinned scene needs room for the header, portrait and both readable cards.
// Short landscape windows use the same selectable layout as reduced motion.
export const desktopReel =
  '(min-width: 801px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';
export const mobileReel =
  '(max-width: 800px) and (min-height: 568px) and (prefers-reduced-motion: no-preference)';

// The ribbon follows the corresponding existing stage in the patient journey.
const capabilityStages: Record<string, string> = {
  Access: 'Booked',
  Engagement: 'Checked in',
  'Financial experience': 'Paid',
  'Experience management': 'Feedback given',
  Growth: 'Booked',
};

function measureMobileCards(section: HTMLElement, scene: HTMLElement, panels: HTMLElement[]) {
  // Centre the complete composition, reserving the same space for every
  // chapter so longer labels cannot move the portrait during the reel.
  let measuring = true;
  const fitComposition = () => {
    if (!measuring) return;
    section.style.setProperty('--reel-upper-height', '0px');
    section.style.setProperty('--reel-lower-height', '0px');
    for (const [selector, property] of [
      ['.pillar-float-card', '--reel-upper-height'],
      ['.branch-note-bottom', '--reel-lower-height'],
    ]) {
      const height = Math.max(
        ...panels.map((panel) =>
          Math.ceil(
            parseFloat(getComputedStyle(panel.querySelector<HTMLElement>(selector)!).height),
          ),
        ),
      );
      section.style.setProperty(property, `${height}px`);
    }
  };
  fitComposition();
  const compositionSize = new ResizeObserver(fitComposition);
  compositionSize.observe(scene);
  // Mobile browsers can reflow text again when the scene becomes pinned.
  // Observe intrinsic copy, rather than the reserved card boxes themselves.
  section
    .querySelectorAll(
      '.pillar-float-card strong, .pillar-metric-label, .branch-note-bottom > p, .branch-notification-heading',
    )
    .forEach((node) => compositionSize.observe(node));
  document.fonts.ready.then(fitComposition);
  return () => {
    measuring = false;
    compositionSize.disconnect();
    section.style.removeProperty('--reel-upper-height');
    section.style.removeProperty('--reel-lower-height');
  };
}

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
  const [activePillar, setActivePillar] = useState('0');
  const stage = capabilityStages[pillars[Number(activePillar)].title];
  const seek = useRef<((index: number) => void) | null>(null);
  useReelHover(root);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ mobile: mobileReel, desktop: desktopReel }, ({ conditions }) => {
        const mobile = !!conditions?.mobile;
        const section = root.current!;
        const scene = section.querySelector<HTMLElement>('.branch-scene')!;
        const panels = [...section.querySelectorAll<HTMLElement>('.pillar-slide')];
        const mode = mobile ? 'is-mobile-reel' : 'is-desktop-reel';
        section.classList.add(mode);
        const stopMeasuring = mobile ? measureMobileCards(section, scene, panels) : null;
        const timeline = gsap.timeline({ paused: true });
        populateReel(timeline, panels, mobile);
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
          if (mobile) section.dataset.mobileReelIndex = String(index);
          panels.forEach((panel, i) => {
            const active = i === index;
            panel.inert = !active;
            panel.setAttribute('aria-hidden', String(!active));
            panel.dataset.reelActive = String(active);
          });
        };
        timeline.eventCallback('onUpdate', syncSelection);
        syncSelection();
        // ScrollTrigger temporarily detaches pinned elements during refresh.
        // Reattach keyboard focus only when the browser dropped it to the body.
        let focused: HTMLElement | null = null;
        let restoringFocus = false;
        const rememberFocus = () => {
          const el = document.activeElement;
          focused = el instanceof HTMLElement && section.contains(el) ? el : null;
        };
        const restoreFocus = () => {
          if (focused?.isConnected && document.activeElement === document.body) {
            restoringFocus = true;
            focused.focus({ preventScroll: true });
            restoringFocus = false;
          }
          focused = null;
        };
        ScrollTrigger.addEventListener('refreshInit', rememberFocus);
        ScrollTrigger.addEventListener('refresh', restoreFocus);
        let focusFrame = 0;
        let measuredWidth = innerWidth;
        let measuredHeight = innerHeight;
        const trigger = ScrollTrigger.create({
          id: mobile ? 'mobile-pillar-reel' : 'pillar-reel',
          trigger: mobile ? scene : section,
          start: mobile ? 'top 68px' : 'top 80px',
          end: mobile
            ? () => `+=${Math.max(420, innerHeight * 0.7) * (panels.length - 1)}`
            : '+=2400',
          pin: true,
          animation: timeline,
          scrub: 0.7,
          anticipatePin: mobile ? 1 : 0,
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
          if (restoringFocus) return;
          // A key press can arrive before the debounced resize refresh. Recompute
          // the pin position before jumping, especially at the last tab.
          if (measuredWidth !== innerWidth || measuredHeight !== innerHeight) {
            ScrollTrigger.refresh();
            // Radix can select on pointer down, before the browser has moved
            // focus. If the refresh interrupted that step, finish it after paint.
            cancelAnimationFrame(focusFrame);
            focusFrame = requestAnimationFrame(() => {
              if (document.activeElement !== document.body || current !== index) return;
              section
                .querySelectorAll<HTMLButtonElement>('[role="tab"]')
                [index]?.focus({ preventScroll: true });
            });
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
          cancelAnimationFrame(focusFrame);
          ScrollTrigger.removeEventListener('refreshInit', rememberFocus);
          ScrollTrigger.removeEventListener('refresh', restoreFocus);
          seek.current = null;
          stopMeasuring?.();
          trigger.kill();
          timeline.kill();
          section.classList.remove(mode);
          delete section.dataset.mobileReelIndex;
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
  return (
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
                {pillar.title}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </TabRail>
        <div className="branch-scene">
          <div className="journey-mobile-arrival mobile-reel-portrait" aria-hidden="true">
            <JourneySurface className="journey-mobile-destination" metric stage={stage} />
          </div>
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
                        <JourneySurface
                          className="journey-mobile-destination"
                          metric
                          stage={stage}
                        />
                      </div>
                    )}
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
}
