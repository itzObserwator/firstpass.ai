'use client';

import { useRef, useEffect, useState, useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { trust, site } from '@/content/firstpass';
import { useMotionPreference } from '@/hooks/use-motion-preference';

const marks = ['Epic', 'O', 'athena', 'eCW', 'NextGen', 'MEDITECH', 'Veradigm', 'ModMed'];
const orbitItems = [
  ...trust.integrations.slice(0, 4),
  site.name,
  ...trust.integrations.slice(4),
];

const phoneLayout = '(max-width: 800px)';
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(phoneLayout);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const desktopSnapshot = () => !window.matchMedia(phoneLayout).matches;
const serverSnapshot = () => false;

// Both sections start with the static, readable version. Desktop motion is opt-in
// by viewport size so phones never initialize scroll tracking for these visuals.
export function useDesktopConnections() {
  return useSyncExternalStore(subscribe, desktopSnapshot, serverSnapshot);
}

/** Each badge expands into the human motion-blur brand capsule at the center. */
export function Integrations() {
  const root = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const desktop = useDesktopConnections();
  const [showNames, setShowNames] = useState(false);
  const animated = desktop && !reduced && !showNames;
  useEffect(() => {
    const section = root.current;
    if (!section || !animated) return;
    const arc = section.querySelector<HTMLElement>('.ecosystem-arc')!;
    const items = [...section.querySelectorAll<HTMLElement>('.ecosystem-orbit-item')];
    const eyebrow = section.querySelector<HTMLElement>('.ecosystem-eyebrow')!;
    const titleLines = section.querySelectorAll<HTMLElement>('.ecosystem-title-line > span');
    const copy = section.querySelector<HTMLElement>('.ecosystem-copy')!;
    let width = arc.clientWidth;
    let disposed = false;
    let visible = false;
    let elapsed = 0;
    let last = performance.now();
    let previousProgress = -1;
    const ctx = gsap.context(() => {
      const entrance = gsap
        .timeline({ paused: true, defaults: { ease: 'power2.out' } })
        .fromTo(eyebrow, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45 }, 0)
        .fromTo(
          titleLines,
          { yPercent: 110, opacity: 0, filter: 'blur(5px)' },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.8, stagger: 0.12 },
          0.08,
        )
        .fromTo(
          arc,
          { opacity: 0, scale: 0.88, y: 38 },
          { opacity: 1, scale: 1, y: 0, duration: 1 },
          0.25,
        )
        .fromTo(
          copy.children,
          { opacity: 0, y: 12, filter: 'blur(3px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, stagger: 0.12 },
          0.65,
        );
      const seek = gsap.quickTo(entrance, 'progress', { duration: 0.75, ease: 'power2.out' });
      let previousStep = -1;
      const position = () => {
        const cycle = 3.2,
          travel = 0.55;
        const turn = Math.floor(elapsed / cycle);
        const fraction = gsap.utils.clamp(
          0,
          1,
          ((elapsed % cycle) - (cycle - travel)) / travel,
        );
        const step = turn + gsap.parseEase('power3.inOut')(fraction);
        // Do not rewrite every badge for the 2.65s hold between advances.
        if (step === previousStep || !width) return;
        previousStep = step;
        const spacing = Math.max(84, width * 0.082);
        const capsuleWidth = 364;
        const capsuleHeight = 110;
        const expansion = 158;
        items.forEach((item, index) => {
          const slot = ((index - 4 - step + items.length * 100 + 4.5) % items.length) - 4.5;
          const distance = Math.abs(slot);
          const active = distance < 1 ? Math.pow(Math.cos((distance * Math.PI) / 2), 2) : 0;
          const x = slot * spacing + Math.sign(slot) * expansion * (1 - active);
          const y = capsuleHeight / 2 + Math.pow(x / (width * 0.5), 2) * 154;
          const diameter = 84 - Math.min(4, distance) * 3;
          const opacity = gsap.utils.clamp(0, 1, (4.5 - distance) / 0.45);
          item.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
          item.style.width = `${diameter + (capsuleWidth - diameter) * active}px`;
          item.style.height = `${diameter + (capsuleHeight - diameter) * active}px`;
          item.style.opacity = `${opacity}`;
          item.style.zIndex = `${Math.round(active * 10) + 1}`;
          item.style.setProperty('--active', `${active}`);
          item.dataset.slot = slot.toFixed(3);
          item.dataset.active = active.toFixed(3);
        });
        section.dataset.orbitTime = elapsed.toFixed(2);
        section.dataset.carouselStep = step.toFixed(3);
        section.dataset.capsuleSplit = Math.sin(fraction * Math.PI).toFixed(3);
      };

      const syncEntrance = () => {
        const progress = gsap.utils.clamp(
          0,
          1,
          (innerHeight * 0.8 - section.getBoundingClientRect().top) / (innerHeight * 0.6),
        );
        if (Math.abs(progress - previousProgress) > 0.001) {
          previousProgress = progress;
          section.dataset.entryProgress = progress.toFixed(3);
          seek(progress);
        }
      };
      const resize = new ResizeObserver(() => {
        if (disposed) return;
        width = arc.clientWidth;
        previousStep = -1;
        position();
        syncEntrance();
      });
      resize.observe(arc);
      const observer = new IntersectionObserver(([entry]) => {
        if (disposed) return;
        visible = entry.isIntersecting;
        if (visible) {
          last = performance.now();
          gsap.ticker.add(tick);
          window.addEventListener('scroll', syncEntrance, { passive: true });
        } else {
          gsap.ticker.remove(tick);
          window.removeEventListener('scroll', syncEntrance);
        }
        syncEntrance();
      });
      observer.observe(section);
      const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
      const tick = () => {
        const now = performance.now(),
          dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (visible && !(pointer.matches && arc.matches(':hover'))) {
          elapsed += dt;
          position();
        }
      };
      // When returning from the list, keep the explanation and controls visible.
      const revealOnFocus = () => {
        seek.tween.pause();
        entrance.progress(1);
      };
      section.addEventListener('focusin', revealOnFocus);
      position();
      syncEntrance();
      if (section.matches(':focus-within')) revealOnFocus();
      return () => {
        disposed = true;
        section.removeEventListener('focusin', revealOnFocus);
        resize.disconnect();
        observer.disconnect();
        gsap.ticker.remove(tick);
        window.removeEventListener('scroll', syncEntrance);
        // GSAP reverts its timeline, but the carousel also writes direct styles.
        // Reset them on rotation, pause or a change of motion preference.
        items.forEach((item) => {
          item.removeAttribute('style');
          delete item.dataset.slot;
          delete item.dataset.active;
        });
        delete section.dataset.orbitTime;
        delete section.dataset.entryProgress;
        delete section.dataset.carouselStep;
        delete section.dataset.capsuleSplit;
      };
    }, section);
    return () => ctx.revert();
  }, [animated]);

  return (
    <section
      className="section ecosystem-section"
      id="integrations"
      data-view={animated ? 'orbit' : 'names'}
      ref={root}
      aria-labelledby="ecosystem-title"
    >
      <div className="section-shell">
        <div className="ecosystem-intro">
          <span className="ecosystem-eyebrow">{trust.groups[1].title}</span>
          <h2 id="ecosystem-title">
            <span className="ecosystem-title-line desktop-connection-copy">
              <span>Explore EHR and</span>
            </span>{' '}
            <span className="ecosystem-title-line desktop-connection-copy">
              <span>practice management connections.</span>
            </span>
            <span className="phone-connection-copy">EHR and practice management tools</span>
          </h2>
        </div>
        <div className="ecosystem-arc">
          <svg
            className="ecosystem-curve"
            viewBox="0 0 1100 260"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 220Q550 -88 1100 220" />
          </svg>
          <ul
            className="ecosystem-providers"
            role="list"
            aria-label="EHR and practice management providers"
          >
            {orbitItems.map((name, index) => {
              const providerIndex = trust.integrations.indexOf(name);
              return (
                <li
                  className={`ecosystem-orbit-item ${providerIndex >= 0 ? `ecosystem-provider ecosystem-provider-${providerIndex}` : 'ecosystem-brand-item'}`}
                  key={name}
                  title={name}
                  aria-label={name}
                >
                  {animated && (
                    <div className="ecosystem-orbit-visual" aria-hidden="true">
                      <img
                        className="ecosystem-orbit-photo"
                        src="/images/integration-human-blur-v2.webp"
                        alt=""
                        width="1800"
                        height="600"
                        loading="lazy"
                      />
                      <span className="ecosystem-orbit-mark">
                        {providerIndex >= 0 ? (
                          marks[providerIndex]
                        ) : (
                          <img
                            src="/images/firstpass-mark.svg"
                            alt=""
                            width="22"
                            height="27"
                          />
                        )}
                      </span>
                      <span className="ecosystem-orbit-brand">
                        <img src="/images/firstpass-mark.svg" alt="" width="19" height="22" />
                        {site.name}
                      </span>
                    </div>
                  )}
                  <span className="ecosystem-provider-name">{name}</span>
                </li>
              );
            })}
          </ul>
        </div>
        {desktop && !reduced && (
          <button
            type="button"
            className="ecosystem-view"
            onClick={() => setShowNames((current) => !current)}
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              fill="currentColor"
            >
              <path d={showNames ? 'M4 2L14 8 4 14Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'} />
            </svg>
            {showNames ? 'Play animation' : 'Pause and show names'}
          </button>
        )}
        <div className="ecosystem-copy">
          <p className="ecosystem-caption desktop-connection-copy">
            {trust.integrationsLabel}
          </p>
          <p className="ecosystem-description">
            <span className="desktop-connection-copy">
              Check your system and workflow with the Firstpass team before planning an
              integration.
            </span>
            <span className="phone-connection-copy">
              Ask the Firstpass team to confirm support for your system and workflow.
            </span>
          </p>
        </div>
        <a className="integration-contact-link" href="/platform#integration-directory">
          View the integration directory
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
