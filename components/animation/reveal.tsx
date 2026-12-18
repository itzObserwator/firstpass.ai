'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** Scrolling on a phone must never hide text or wait for a reveal threshold. */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const desktop = matchMedia(
      '(min-width: 801px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    let animation: Animation | undefined;
    let observer: IntersectionObserver | undefined;
    const stop = () => {
      observer?.disconnect();
      animation?.cancel();
    };
    const setup = () => {
      stop();
      if (!desktop.matches || node.matches(':focus-within')) return;
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!desktop.matches || !entry.isIntersecting || entry.intersectionRatio < 0.12)
            return;
          observer?.disconnect();
          animation = node.animate(
            [
              { opacity: 0, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'none' },
            ],
            {
              duration: 650,
              delay: delay * 1000,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'backwards',
            },
          );
        },
        { threshold: 0.12 },
      );
      observer.observe(node);
    };
    setup();
    desktop.addEventListener('change', setup);
    node.addEventListener('focusin', stop);
    return () => {
      stop();
      desktop.removeEventListener('change', setup);
      node.removeEventListener('focusin', stop);
    };
  }, [delay]);
  return (
    <div ref={root} className={className} data-reveal="">
      {children}
    </div>
  );
}
