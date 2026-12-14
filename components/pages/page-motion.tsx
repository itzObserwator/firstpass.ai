'use client';
import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreference } from '@/hooks/use-motion-preference';
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Separate entrance/parallax layers preserve hover and the natural document flow. */
export function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useGSAP(
    () => {
      if (reduced || !root.current) return;
      const scope = root.current;
      scope.dataset.entranceState = 'waiting';
      const intro = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onStart: () => {
          scope.dataset.entranceState = 'revealing';
        },
        onComplete: () => {
          scope.dataset.entranceState = 'ready';
        },
      });
      intro
        .fromTo(
          '.subpage-hero .subpage-kicker, .subpage-breadcrumb',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 },
          0,
        )
        .fromTo(
          '.subpage-hero-word',
          { opacity: 0, y: 26, filter: 'blur(10px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.045 },
          0.1,
        )
        .fromTo(
          '.subpage-description, .subpage-hero-actions',
          { opacity: 0, y: 14, filter: 'blur(4px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.12 },
          0.4,
        );
      const art = scope.querySelector('.subpage-art-enter');
      if (art)
        intro.fromTo(
          art,
          { opacity: 0, y: 55, rotateX: 8, filter: 'blur(7px)' },
          { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', duration: 1.15 },
          0.25,
        );
      if (scope.querySelector('.scene-floating-metric')) {
        intro.from(
          '.scene-floating-metric, .scene-event',
          { y: 35, opacity: 0, filter: 'blur(7px)', duration: 1, stagger: 0.12 },
          0.6,
        );
        intro.from(
          '.scene-signal-bars > i',
          { scaleY: 0.1, opacity: 0.2, duration: 1.1, stagger: 0.012, ease: 'power2.out' },
          0.6,
        );
      }
      for (const element of scope.querySelectorAll<HTMLElement>('[data-page-reveal]')) {
        gsap.fromTo(
          element,
          { opacity: 0, y: 28, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 94%', once: true },
          },
        );
      }
      const media = gsap.matchMedia();
      media.add('(min-width: 801px)', () => {
        if (scope.querySelector('.subpage-art-parallax'))
          gsap.to('.subpage-art-parallax', {
            y: -55,
            rotateZ: -1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.subpage-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.7,
            },
          });
        if (scope.querySelector('.subpage-foreground-rocks'))
          gsap.to('.subpage-foreground-rocks', {
            y: 32,
            scale: 1.025,
            ease: 'none',
            scrollTrigger: {
              trigger: '.subpage-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
      });
      gsap.fromTo(
        '.subpage-reading-progress',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        },
      );
      const refresh = () => ScrollTrigger.refresh();
      scope.addEventListener('toggle', refresh, true);
      const resize = new ResizeObserver(refresh);
      const plans = scope.querySelector('.live-plan-selector');
      if (plans) resize.observe(plans);
      return () => {
        scope.removeEventListener('toggle', refresh, true);
        resize.disconnect();
        media.revert();
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );
  return (
    <div ref={root} className="subpage-motion">
      <div className="subpage-reading-progress" aria-hidden="true" />
      {children}
    </div>
  );
}
