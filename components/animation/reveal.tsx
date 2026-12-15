'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionPreference } from '@/hooks/use-motion-preference';

/** One-shot browser animation; content is readable before hydration and without JavaScript. */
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
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let animation: Animation | undefined;
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      observer.disconnect();
      animation = node.animate(
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 650,
          delay: delay * 1000,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
        },
      );
      // Remove the animation's layer once settled so descendants keep their own effects.
      animation.onfinish = () => animation?.cancel();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.12) return;
        reveal();
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    const showFocusedContent = () => {
      revealed = true;
      observer.disconnect();
      animation?.cancel();
    };
    node.addEventListener('focusin', showFocusedContent);
    return () => {
      observer.disconnect();
      animation?.cancel();
      node.removeEventListener('focusin', showFocusedContent);
    };
  }, [reduced, delay]);
  return (
    <div ref={root} className={className} data-reveal="">
      {children}
    </div>
  );
}
