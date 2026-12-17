'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { Icon, agentIcons, type IconName } from '@/components/shared/icon';
import type { EssentialCard, EssentialSection } from '@/content/essential-pages';
import { TabRail } from '@/components/shared/tab-rail';
import { platformDepth } from '@/content/platform-depth';
import { agentExamples } from '@/content/agent-workflows';
import { agentDemoHref } from '@/content/demo-form';
import { AgentDetail } from './platform-depth';
import { storyTopics } from './stories-context';
gsap.registerPlugin(ScrollTrigger);

function useChapters(count: number, scroll = false, compactQuery = '(max-width: 800px)') {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = matchMedia(compactQuery);
    const update = () => setMobile(media.matches);
    update();
    setEnhanced(true);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [compactQuery]);
  useEffect(() => {
    if (!enhanced || mobile || !scroll || !root.current) return;
    const triggers = [...root.current.querySelectorAll('[data-chapter-step]')].map(
      (element, i) =>
        ScrollTrigger.create({
          trigger: element,
          start: 'top 58%',
          end: 'bottom 58%',
          onEnter: () => setActive(i),
          onEnterBack: () => setActive(i),
        }),
    );
    ScrollTrigger.refresh();
    return () => triggers.forEach((trigger) => trigger.kill());
  }, [enhanced, mobile, scroll, count]);
  return { root, active, setActive, enhanced, mobile };
}

function ChapterTabs({
  labels,
  active,
  onSelect,
  name,
  prefix,
  panelId,
}: {
  labels: ReactNode[];
  active: number;
  onSelect: (i: number) => void;
  name: string;
  prefix: string;
  panelId?: (i: number) => string;
}) {
  const tabs = (
    <div className="exp-tabs" role="tablist" aria-label={name}>
      {labels.map((label, i) => (
        <button
          type="button"
          key={i}
          role="tab"
          id={`${prefix}-tab-${i}`}
          aria-controls={panelId ? panelId(i) : `${prefix}-panel-${i}`}
          aria-selected={active === i}
          tabIndex={active === i ? 0 : -1}
          onClick={() => onSelect(i)}
          onKeyDown={(event) => {
            let next = i;
            if (event.key === 'ArrowRight') next = (i + 1) % labels.length;
            else if (event.key === 'ArrowLeft') next = (i - 1 + labels.length) % labels.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = labels.length - 1;
            else return;
            event.preventDefault();
            onSelect(next);
            document.getElementById(`${prefix}-tab-${next}`)?.focus();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
  return name === 'Platform capabilities' ? <TabRail>{tabs}</TabRail> : tabs;
}

const capabilityIcons: IconName[] = ['calendar', 'message', 'payment', 'heart', 'growth'];
const positions = [
  [16, 26],
  [16, 76],
  [50, 11],
  [84, 26],
  [84, 76],
];

export function SignalDiagram({
  cards,
  active = -1,
  hero = false,
}: {
  cards: EssentialCard[];
  active?: number;
  hero?: boolean;
}) {
  return (
    <div
      className={`signal-diagram ${hero ? 'signal-diagram-hero' : ''}`}
      aria-hidden="true"
      data-scroll-scene={hero ? '' : undefined}
    >
      <div className="signal-aura" />
      <svg
        className="signal-routes"
        viewBox="0 0 600 420"
        preserveAspectRatio="none"
        fill="none"
      >
        {positions.map(([x, y], i) => (
          <g
            key={i}
            className={active === i || active < 0 ? 'signal-route is-active' : 'signal-route'}
          >
            <path d={`M300 210 C300 ${y * 4.2}, ${x * 6} 210, ${x * 6} ${y * 4.2}`} />
            <path
              className="signal-route-trace"
              data-draw=""
              pathLength="1"
              strokeDasharray="1"
              d={`M300 210 C300 ${y * 4.2}, ${x * 6} 210, ${x * 6} ${y * 4.2}`}
            />
          </g>
        ))}
      </svg>
      <div className="signal-core" data-drift={hero ? '' : undefined}>
        <div className="signal-core-ring" />
        <img src="/images/firstpass-mark.svg" width="52" height="52" alt="" />
        <span>firstpass ai</span>
      </div>
      {cards.map((card, i) => (
        <div
          key={i}
          className={`signal-node ${active === i || active < 0 ? 'is-active' : ''}`}
          style={{ left: `${positions[i][0]}%`, top: `${positions[i][1]}%` }}
          data-drift={hero ? '' : undefined}
        >
          <i>
            <Icon name={capabilityIcons[i]} size={22} />
          </i>
          <span>{card.title.text}</span>
        </div>
      ))}
      <div className="signal-baseline">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

export function CapabilitySequence({ section }: { section: EssentialSection }) {
  const cards = section.cards!;
  const state = useChapters(cards.length, true);
  const prefix = useId();
  return (
    <section id={section.id} className="exp-section capability-sequence">
      <div className="essential-shell">
        <div className="exp-heading" data-exp-reveal="">
          <span className="essential-kicker">Platform</span>
          <h2>{section.heading!.text}</h2>
        </div>
        <div
          ref={state.root}
          className={`capability-layout ${state.enhanced ? 'is-enhanced' : ''}`}
          data-active={state.active}
        >
          <div className="capability-sticky">
            <div className="capability-visual">
              <SignalDiagram cards={cards} active={state.active} />
              <div className="capability-active-icon">
                <Icon name={capabilityIcons[state.active]} size={32} />
              </div>
            </div>
            <div className="capability-track" aria-hidden="true">
              <span style={{ transform: `scaleX(${(state.active + 1) / cards.length})` }} />
            </div>
            <div className="capability-step-count" aria-hidden="true">
              0{state.active + 1}
              <span>/ 0{cards.length}</span>
            </div>
          </div>
          <div className="capability-copy">
            <ChapterTabs
              labels={cards.map((c) => c.title.text)}
              active={state.active}
              onSelect={state.setActive}
              name="Platform capabilities"
              prefix={prefix}
            />
            {cards.map((card, i) => (
              <article
                className="capability-step"
                data-chapter-step=""
                data-active={state.active === i}
                key={i}
                id={`${prefix}-panel-${i}`}
                role={state.mobile ? 'tabpanel' : undefined}
                aria-labelledby={state.mobile ? `${prefix}-tab-${i}` : undefined}
              >
                <span className="exp-index" aria-hidden="true">
                  0{i + 1}
                </span>
                <Icon name={capabilityIcons[i]} size={25} />
                <h3>{card.title.text}</h3>
                <p>{card.description!.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function JourneySequence({ section }: { section: EssentialSection }) {
  const cards = section.cards!;
  const state = useChapters(cards.length);
  const prefix = useId();
  const icons: IconName[] = ['calendar', 'activity', 'heart'];
  return (
    <section id={section.id} className="exp-section exp-journey" data-scroll-scene="">
      <div className="essential-shell" ref={state.root}>
        <div className="exp-heading" data-exp-reveal="">
          <span className="essential-kicker">Patient journey</span>
          <h2>{section.heading!.text}</h2>
        </div>
        <div className={`journey-visual-layout ${state.enhanced ? 'is-enhanced' : ''}`}>
          <ChapterTabs
            labels={cards.map((c) => c.title.text)}
            active={state.active}
            onSelect={state.setActive}
            name="Patient journey stages"
            prefix={prefix}
          />
          <div className="journey-visual-cards">
            {cards.map((card, i) => (
              <article
                className="journey-visual-card"
                data-active={state.active === i}
                data-exp-reveal=""
                key={i}
                id={`${prefix}-panel-${i}`}
                role={state.mobile ? 'tabpanel' : undefined}
                aria-labelledby={state.mobile ? `${prefix}-tab-${i}` : undefined}
              >
                <div className="journey-icon">
                  <Icon name={icons[i]} size={28} />
                  <span aria-hidden="true">0{i + 1}</span>
                </div>
                <h3>{card.title.text}</h3>
                <dl>
                  {card.features!.map((feature, j) => (
                    <div key={j}>
                      <dt>
                        <Icon
                          name={j === 0 ? 'calendar' : j === 1 ? 'shield' : 'check'}
                          size={16}
                        />
                        {feature.title.text}
                      </dt>
                      <dd>{feature.description.text}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
        <details className="essential-details journey-context">
          <summary>{section.blocks![0].text}</summary>
          <div className="essential-details-body">
            <h3>{section.blocks![1].text}</h3>
            <p>{section.blocks![2].text}</p>
          </div>
        </details>
      </div>
    </section>
  );
}

export function AgentLibrary({ section }: { section: EssentialSection }) {
  const cards = section.cards!;
  const state = useChapters(cards.length);
  const { active, enhanced, setActive } = state;
  const [destination, setDestination] = useState('');
  const prefix = useId();

  // On mobile the sections above collapse into tabs after hydration.
  // Restore the section fragment after the layout settles, unless the visitor
  // has already started to move around the page.
  useEffect(() => {
    if (!enhanced) return;
    const hash = location.hash;
    const agent = platformDepth.agents.find((item) => '#' + item.id === hash);
    if (hash !== '#agents' && !agent) return;
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') return;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ['pointerdown', 'touchstart', 'keydown', 'wheel'])
      window.addEventListener(event, cancel, { passive: true, signal: controller.signal });
    const align = () => {
      if (controller.signal.aborted) return;
      requestAnimationFrame(() => {
        if (!controller.signal.aborted && location.hash === hash) {
          // On reload the browser can restore its previous scroll position
          // after the first focus change, especially on a short phone.
          const target = agent
            ? document.getElementById(agent.id)?.closest('article')
            : state.root.current?.closest('section');
          target?.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        cancel();
      });
    };
    void document.fonts.ready.then(() => {
      if (document.readyState === 'complete') align();
      else window.addEventListener('load', align, { once: true, signal: controller.signal });
    });
    return cancel;
  }, [enhanced, state.root]);

  // Platform fragments can point into a hidden tab or a closed disclosure.
  useLayoutEffect(() => {
    if (!enhanced) return;
    const restore = () =>
      setDestination(location.hash || window.history.state?.firstpassAgent || '');
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, [enhanced]);

  useLayoutEffect(() => {
    if (!destination) return;
    // Back to the section restores the previous selection and keeps the
    // choices visible. Only an individual agent link opens a disclosure.
    if (destination === '#agents') {
      const saved = window.history.state?.firstpassAgent;
      const previous = platformDepth.agents.findIndex((agent) => '#' + agent.id === saved);
      setActive(Math.max(0, previous));
      if (previous < 0) {
        setDestination('');
        return;
      }
      const frame = requestAnimationFrame(() => {
        const library = state.root.current;
        library
          ?.querySelector<HTMLElement>('[aria-selected="true"]')
          ?.focus({ preventScroll: true });
        library?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' });
        setDestination('');
      });
      return () => cancelAnimationFrame(frame);
    }
    const index = platformDepth.agents.findIndex((agent) => '#' + agent.id === destination);
    if (index < 0 && destination !== '#integration-directory') return;
    if (index >= 0 && active !== index) {
      setActive(index);
      return;
    }
    const detail = document.getElementById(destination.slice(1));
    if (!(detail instanceof HTMLDetailsElement)) return;
    detail.open = true;
    const target =
      index < 0
        ? detail.querySelector('summary')
        : detail.closest('article')?.querySelector('h3');
    const frame = requestAnimationFrame(() => {
      target?.focus({ preventScroll: true });
      const start = index < 0 ? target : detail.closest('article');
      start?.scrollIntoView({ block: 'start', behavior: 'instant' });
      setDestination('');
    });
    return () => cancelAnimationFrame(frame);
  }, [active, destination, setActive, state.root]);

  const selectAgent = (index: number, mode: 'tab' | 'arrow' | 'related' = 'tab') => {
    const hash = '#' + platformDepth.agents[index].id;
    if (hash !== location.hash) {
      const previous = window.history.state;
      if (!location.hash || location.hash === '#agents') {
        const firstpassAgent = '#' + platformDepth.agents[active].id;
        window.history.replaceState({ ...previous, firstpassAgent }, '');
      }
      // One Back step leaves a sequence of keyboard previews.
      if (mode === 'arrow' && previous?.firstpassArrow)
        window.history.replaceState({ firstpassArrow: true }, '', hash);
      else window.history.pushState({ firstpassArrow: mode === 'arrow' }, '', hash);
    }
    // The desktop list stays pinned while a long workflow scrolls. Keep
    // the new result in view when the buyer switches from that list.
    const library = state.root.current;
    if (library && mode !== 'related' && !state.mobile) {
      const header = document.querySelector('.site-header');
      if (library.getBoundingClientRect().top < (header?.getBoundingClientRect().bottom ?? 0))
        library.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    setActive(index);
    setDestination(mode === 'related' ? hash : '');
  };

  const tabId = (i: number) => `${prefix}-tab-${i}`;
  const panelId = (i: number) => `${prefix}-panel-${i}`;
  const heading = section.heading!.text;
  const split = heading.indexOf(' across ');
  return (
    <section
      className="exp-section exp-agent-section"
      id={section.id}
      aria-labelledby={`${prefix}-title`}
    >
      <div className="essential-shell">
        <div className="exp-heading" data-exp-reveal="">
          <h2 id={`${prefix}-title`}>
            {split < 0 ? (
              heading
            ) : (
              <>
                {heading.slice(0, split)} <span>{heading.slice(split + 1)}</span>
              </>
            )}
          </h2>
        </div>
        <div
          className={`agent-library ${enhanced ? 'is-enhanced' : ''}`}
          ref={state.root}
          data-active={active}
        >
          <div
            className="agent-choices"
            role="tablist"
            aria-label="AI agent library"
            aria-orientation={state.mobile ? 'horizontal' : 'vertical'}
          >
            {cards.map((card, i) => (
              <button
                key={card.title.text}
                type="button"
                role="tab"
                id={tabId(i)}
                aria-controls={panelId(i)}
                aria-selected={active === i}
                aria-label={card.title.text}
                tabIndex={active === i ? 0 : -1}
                onClick={() => selectAgent(i)}
                onKeyDown={(event) => {
                  if (event.altKey || event.ctrlKey || event.metaKey) return;
                  const stride = state.mobile ? 2 : 1;
                  let next: number;
                  switch (event.key) {
                    case 'ArrowDown':
                      next = i + stride;
                      break;
                    case 'ArrowUp':
                      next = i - stride;
                      break;
                    case 'ArrowRight':
                      next = i + 1;
                      break;
                    case 'ArrowLeft':
                      next = i - 1;
                      break;
                    case 'Home':
                      next = 0;
                      break;
                    case 'End':
                      next = cards.length - 1;
                      break;
                    default:
                      return;
                  }
                  event.preventDefault();
                  next = (next + cards.length) % cards.length;
                  selectAgent(next, 'arrow');
                  document.getElementById(tabId(next))?.focus();
                }}
              >
                <Icon name={agentIcons[i]} size={21} />
                <span className="agent-full-label">{card.title.text}</span>
                <span className="agent-short-label">
                  {agentExamples[platformDepth.agents[i].id].label}
                </span>
                <Icon name="down" className="agent-chevron" size={18} />
              </button>
            ))}
          </div>
          <div className="agent-panels">
            {cards.map((card, i) => {
              const agent = platformDepth.agents[i];
              const example = agentExamples[agent.id];
              return (
                <article
                  className="agent-panel essential-card"
                  key={agent.id}
                  id={panelId(i)}
                  role={enhanced ? 'tabpanel' : undefined}
                  aria-labelledby={enhanced ? tabId(i) : undefined}
                  data-active={active === i}
                >
                  <div className="agent-workflow-preview" data-immediate-text="">
                    <div className="agent-stamp" aria-hidden="true">
                      <Icon name={agentIcons[i]} size={36} />
                    </div>
                    <div className="agent-position" aria-hidden="true">
                      AI agent{' '}
                      <span>
                        {String(i + 1).padStart(2, '0')} /{' '}
                        {String(cards.length).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 tabIndex={-1}>{card.title.text}</h3>
                    <p>{card.description!.text}</p>
                    <div className="agent-example">
                      <h4>{example.title}</h4>
                      <ol>
                        {example.steps.map((step, j) => (
                          <li key={step}>
                            <span aria-hidden="true">{j + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                    <a className="agent-demo" href={agentDemoHref(agent.id)}>
                      Request a demo<span className="sr-only"> of the {agent.title}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                  <AgentDetail
                    agent={agent}
                    onRelatedSelect={(href) => {
                      const index = platformDepth.agents.findIndex(
                        (agent) => '#' + agent.id === href,
                      );
                      if (index >= 0) selectAgent(index, 'related');
                    }}
                  />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ConnectedGroups({ section }: { section: EssentialSection }) {
  const icons: IconName[] = ['shield', 'globe', 'workflow'];
  return (
    <section id={section.id} className="exp-section exp-connected" data-scroll-scene="">
      <div className="essential-shell">
        <div className="exp-heading" data-exp-reveal="">
          <span className="essential-kicker">Integrations & Security</span>
          <h2>{section.heading!.text}</h2>
          <p>{section.description!.text}</p>
        </div>
        <div className="connected-hub" aria-hidden="true" data-drift="">
          <img src="/images/firstpass-mark.svg" width="45" height="45" alt="" />
        </div>
        <svg className="connected-lines" viewBox="0 0 1000 140" aria-hidden="true">
          <path
            data-draw=""
            pathLength="1"
            strokeDasharray="1"
            d="M500 0V45Q500 65 480 65H185Q165 65 165 85V140M500 0V140M500 0V45Q500 65 520 65H815Q835 65 835 85V140"
            fill="none"
            stroke="#b3a6ef"
            strokeWidth="1.5"
          />
        </svg>
        <div className="connected-groups">
          {section.cards!.map((card, i) => (
            <article className="essential-card" key={i} data-exp-reveal="">
              <span className="connected-icon">
                <Icon name={icons[i]} size={29} />
              </span>
              <h3>{card.title.text}</h3>
              <ul>
                {card.items.map((item, j) => (
                  <li key={j}>{item.text}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlatformCover({ section }: { section: EssentialSection }) {
  const icons: IconName[] = ['calendar', 'activity', 'heart'];
  return (
    <div className="platform-cover" data-scroll-scene="">
      <img
        className="cover-wave"
        src="/images/comparison-abstract-waves.svg"
        alt=""
        width="1920"
        height="700"
        data-drift=""
      />
      <div className="cover-platform-mark" aria-hidden="true">
        <img src="/images/firstpass-logo.svg" width="145" height="33" alt="" />
        <span>ai</span>
      </div>
      <div className="platform-cover-phases" role="list" aria-label="Care journey preview">
        {section.cards!.map((card, i) => (
          <div
            className={`platform-cover-card cover-phase-${i}`}
            key={i}
            data-drift=""
            role="listitem"
          >
            <div className="cover-phase-heading">
              <Icon name={icons[i]} size={20} />
              <span>{card.title.text}</span>
              <i>0{i + 1}</i>
            </div>
            <div className="cover-phase-rail">
              <span />
              <span />
              <span />
            </div>
            {card.features!.map((feature, j) => (
              <div className="cover-phase-feature" key={j}>
                <span>{feature.title.text}</span>
                <Icon name="check" size={12} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoryCover({ section }: { section: EssentialSection }) {
  const quotes = section.quotes!;
  return (
    <div className="story-cover" aria-hidden="true" data-scroll-scene="">
      <img
        className="cover-wave"
        src="/images/comparison-abstract-waves.svg"
        width="1920"
        height="700"
        alt=""
        data-drift=""
      />
      <div className="story-cover-sign" data-drift="">
        <span>“</span>
        <img src="/images/firstpass-logo.svg" alt="" width="150" height="35" />
        <small>Client Stories</small>
      </div>
      <div className="story-cover-role role-left" data-drift="">
        <Icon name="message" size={21} />
        <div>
          {quotes[0].attribution[1].text}
          <small>{quotes[0].attribution[2].text}</small>
        </div>
      </div>
      <div className="story-cover-role role-right" data-drift="">
        <Icon name="people" size={21} />
        <div>
          {quotes[1].attribution[0].text}
          <small>{quotes[1].attribution[1].text}</small>
        </div>
      </div>
      <div className="story-cover-signals">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

const storyId = (i: number) => `story-${String(i + 1).padStart(2, '0')}`;

function useStoryNavigation(count: number) {
  const state = useChapters(count, true, '(max-width: 899px), (max-height: 699px)');
  const { enhanced, setActive, mobile, root } = state;

  useLayoutEffect(() => {
    if (!enhanced) return;
    let frame = 0;
    const restore = (event?: Event) => {
      cancelAnimationFrame(frame);
      // A previous tab's pending router update can land between a native
      // fragment navigation and its hashchange event. Honor the requested URL.
      const hash =
        event instanceof HashChangeEvent ? new URL(event.newURL).hash : location.hash;
      const index = storyTopics.findIndex((_, i) => hash === '#' + storyId(i));
      if (index < 0) return;
      const entry = window.history.state?.firstpassStory;
      const saved = entry?.id === storyId(index) ? entry : null;
      if (event instanceof HashChangeEvent && !saved) {
        window.history.replaceState({ firstpassStory: null }, '', hash);
      }
      setActive(index);
      // Wait for the selected quote to replace the previous one before measuring the link.
      frame = requestAnimationFrame(() => {
        const panel = document.getElementById(storyId(index));
        const link = panel?.querySelector<HTMLElement>('.story-platform-context');
        if (saved && link) {
          const header = document.querySelector('.site-header')?.getBoundingClientRect();
          const top = Math.max(
            (header?.bottom ?? 0) + 8,
            Math.min(saved.top, innerHeight - link.offsetHeight - 8),
          );
          link.focus({ preventScroll: true });
          window.scrollBy({
            top: link.getBoundingClientRect().top - top,
            behavior: 'instant',
          });
          window.history.replaceState({ ...window.history.state, firstpassStory: null }, '');
        } else {
          panel?.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    };
    // The browser can restore a cached document without remounting React.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restore();
    };
    restore();
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, [enhanced, setActive]);

  // A direct link may leave focus on the body. Keep an in-view quote in
  // place when switching between the compact tabs and the desktop sequence.
  const previousMobile = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    const layout = root.current;
    if (!enhanced || !layout) return;
    const previous = previousMobile.current;
    previousMobile.current = mobile;
    if (previous === null || previous === mobile) return;
    const focused = document.activeElement;
    const inside = focused && layout.contains(focused);
    const bounds = layout.getBoundingClientRect();
    if (!inside && (bounds.bottom <= 0 || bounds.top >= innerHeight)) return;
    const panel = layout.querySelector('.story-frame[data-active="true"]');
    if (!mobile || !inside) panel?.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (inside) focused.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [enhanced, mobile, root]);

  return state;
}

export function StorySequence({
  section,
  reportUrl,
}: {
  section: EssentialSection;
  reportUrl?: string | null;
}) {
  const quotes = section.quotes!;
  const state = useStoryNavigation(quotes.length);
  const prefix = useId();
  return (
    <section id={section.id} className="exp-section story-sequence">
      <div
        className={`essential-shell story-layout ${state.enhanced ? 'is-enhanced' : ''} ${state.mobile ? 'is-compact' : ''}`}
        ref={state.root}
        data-active={state.active}
      >
        <aside className="story-spine">
          <span className="essential-kicker">Client Stories</span>
          <h2>{section.heading!.text}</h2>
          <div className="story-spine-visual" aria-hidden="true">
            <span>“</span>
            <i />
            <i />
            <i />
            <div
              className="story-progress"
              style={{ transform: `scaleY(${(state.active + 1) / quotes.length})` }}
            />
          </div>
          <ChapterTabs
            labels={storyTopics.map(({ topic }, i) => (
              <span key={topic}>
                0{i + 1} <span>{topic}</span>
              </span>
            ))}
            active={state.active}
            onSelect={(i) => {
              state.setActive(i);
              // Pass only our own state so Next also updates its canonical URL.
              // Copying the router's private flags would bypass that update.
              window.history.replaceState({ firstpassStory: null }, '', '#' + storyId(i));
              if (!state.mobile)
                document.getElementById(storyId(i))?.scrollIntoView({
                  behavior: 'instant',
                  block: 'center',
                });
            }}
            name="Client stories"
            prefix={prefix}
            panelId={storyId}
          />
          {reportUrl && (
            <a
              className="essential-text-link"
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              KLAS report (form required)<span aria-hidden="true">↗</span>
            </a>
          )}
        </aside>
        <div className="story-frames">
          {quotes.map((quote, i) => (
            <figure
              className={`story-frame ${i === 0 ? 'story-frame-founder' : 'story-frame-client'}`}
              key={i}
              data-chapter-step=""
              data-active={state.active === i}
              id={storyId(i)}
              role={state.mobile ? 'tabpanel' : undefined}
              aria-labelledby={state.mobile ? `${prefix}-tab-${i}` : undefined}
            >
              <div className="story-frame-top">
                <span aria-hidden="true">“</span>
                <b className="story-speaker-kind">
                  {quote.attribution[i === 0 ? 1 : 0]?.text}
                </b>
                <i aria-hidden="true">0{i + 1} / 05</i>
              </div>
              <p className="story-perspective-label">
                {i === 0 ? 'Founder perspective' : 'Client feedback'}
              </p>
              <blockquote>
                <span className="story-quote-lead">
                  {quote.quote.text.slice(0, quote.quote.text.indexOf('. ') + 1)}
                </span>
                {quote.quote.text.slice(quote.quote.text.indexOf('. ') + 1)}
              </blockquote>
              <figcaption>
                <div className="story-attribution-mark" aria-hidden="true">
                  <Icon name={i === 0 ? 'message' : 'people'} size={24} />
                </div>
                <div>
                  {quote.attribution.map((a, j) => (
                    <div key={j}>{a.text}</div>
                  ))}
                </div>
              </figcaption>
              <a
                className="depth-source-link story-platform-context"
                href={storyTopics[i].href}
                tabIndex={state.enhanced && state.active !== i ? -1 : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  // Store this visit on its own history entry, including Next's router state.
                  const firstpassStory = {
                    id: storyId(i),
                    top: event.currentTarget.getBoundingClientRect().top,
                  };
                  window.history.replaceState(
                    { ...window.history.state, firstpassStory },
                    '',
                    '#' + storyId(i),
                  );
                }}
              >
                Explore {storyTopics[i].label.toLowerCase()}
                <span aria-hidden="true"> →</span>
              </a>
            </figure>
          ))}
        </div>
      </div>
      {reportUrl && (
        <div className="essential-shell story-report" data-exp-reveal="">
          <div className="story-report-mark" aria-hidden="true">
            <Icon name="file" size={45} />
            <span>↗</span>
          </div>
          <div>
            <span className="essential-kicker">KLAS Research</span>
            <h3>Get the KLAS Research report</h3>
            <p>Vectramind requires a contact form before you can download the report.</p>
            <a
              className="essential-text-link"
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open KLAS report form<span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
