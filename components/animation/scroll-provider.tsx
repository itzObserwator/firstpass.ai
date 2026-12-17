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
    // The capability reel adds scroll distance after the browser has resolved
    // the initial fragment. Restore downstream Home links once the pin exists.
    if (
      location.pathname !== '/' ||
      !/^#(trust|integrations|why|demo|contact)$/.test(location.hash)
    )
      return;
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (!target || navigation?.type === 'back_forward') return;
    let cancelled = false;
    let frame = 0;
    const cancel = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    for (const event of inputs)
      window.addEventListener(event, cancel, { once: true, passive: true });
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        if (!cancelled && location.hash === hash)
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    });
    return () => {
      cancel();
      for (const event of inputs) window.removeEventListener(event, cancel);
    };
  }, []);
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
