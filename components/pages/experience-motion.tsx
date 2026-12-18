'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { createPageTextReveals } from '@/components/animation/page-text-reveals';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Progressive enhancement: server content stays readable before/without motion. */
export function ExperienceMotion({
  children,
  enabled,
}: {
  children: ReactNode;
  enabled: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || !enabled || reduced) return;
      const media = gsap.matchMedia();
      // On phones leave all copy in its server-rendered state, including offscreen
      // headings and newly opened disclosures. Revert active desktop effects on resize.
      media.add(
        '(min-width: 801px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
          intro.fromTo(
            scope.querySelectorAll(
              '.essential-kicker, .essential-hero h1, .essential-hero-description, .essential-hero-actions',
            ),
            { y: 20, opacity: 0, filter: 'blur(5px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.1 },
          );
          const clearTextReveals = createPageTextReveals(scope);
          for (const element of scope.querySelectorAll<HTMLElement>('[data-exp-reveal]')) {
            if (
              element.matches('[data-page-text]') ||
              element.querySelector('[data-page-text]')
            )
              continue;
            gsap.fromTo(
              element,
              { y: 32, opacity: 0, filter: 'blur(4px)' },
              {
                y: 0,
                opacity: 1,
                filter: 'blur(0px)',
                duration: 0.85,
                ease: 'power3.out',
                scrollTrigger: { trigger: element, start: 'top 94%', once: true },
              },
            );
          }
          let active = true;
          let frame = 0;
          const refresh = () => {
            if (!active || frame) return;
            frame = requestAnimationFrame(() => {
              frame = 0;
              ScrollTrigger.refresh();
            });
          };
          scope.addEventListener('toggle', refresh, true);
          const observer = new ResizeObserver(refresh);
          observer.observe(scope);
          void document.fonts.ready.then(refresh);
          return () => {
            active = false;
            cancelAnimationFrame(frame);
            clearTextReveals();
            observer.disconnect();
            scope.removeEventListener('toggle', refresh, true);
          };
        },
      );
      media.add('(min-width: 801px) and (pointer: fine)', () => {
        for (const scene of scope.querySelectorAll<HTMLElement>('[data-scroll-scene]')) {
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: scene, start: 'top 85%', end: 'bottom 15%', scrub: 0.7 },
          });
          const layers = scene.querySelectorAll('[data-drift]');
          layers.forEach((layer, i) =>
            timeline.fromTo(layer, { y: 28 + i * 6 }, { y: -28 - i * 6, ease: 'none' }, 0),
          );
          const lines = scene.querySelectorAll('[data-draw]');
          timeline.fromTo(
            lines,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, ease: 'none', stagger: 0.025 },
            0,
          );
        }
        for (const quote of scope.querySelectorAll<HTMLElement>('.story-frame')) {
          gsap.fromTo(
            quote,
            { y: 40, rotate: 0.9, opacity: 0.3 },
            {
              y: 0,
              rotate: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: quote, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
            },
          );
        }
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [enabled, reduced], revertOnUpdate: true },
  );
  return (
    <div ref={root} className={enabled ? 'experience-root' : undefined}>
      {children}
    </div>
  );
}
