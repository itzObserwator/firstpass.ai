'use client';
import { useEffect, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreference } from '@/hooks/use-motion-preference';

gsap.registerPlugin(ScrollTrigger);

/** Native touch scrolling needs no smooth-scroll engine or extra animation loop. */
export function ScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useMotionPreference();
  useEffect(() => {
    let alive = true;
    let revision = 0;
    let destroy = () => {};
    const media = matchMedia(
      '(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const refresh = () => {
      if (alive) ScrollTrigger.refresh();
    };
    const update = () => {
      const current = ++revision;
      destroy();
      destroy = () => {};
      if (reduced || !media.matches) return;
      void import('lenis')
        .then(({ default: Lenis }) => {
          if (!alive || revision !== current || !media.matches) return;
          const lenis = new Lenis({
            duration: 1.15,
            smoothWheel: true,
            syncTouch: false,
            anchors: { offset: -86 },
            prevent: (node) => node.hasAttribute('data-lenis-prevent'),
          });
          lenis.on('scroll', ScrollTrigger.update);
          const tick = (seconds: number) => lenis.raf(seconds * 1000);
          gsap.ticker.add(tick);
          destroy = () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
          };
        })
        .catch(() => {
          /* Native scrolling remains available if the optional module fails. */
        });
    };
    update();
    media.addEventListener('change', update);
    window.addEventListener('load', refresh);
    void document.fonts.ready.then(refresh);
    return () => {
      alive = false;
      revision++;
      destroy();
      media.removeEventListener('change', update);
      window.removeEventListener('load', refresh);
    };
  }, [reduced]);
  return <>{children}</>;
}
