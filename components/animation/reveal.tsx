'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionPreference } from '@/hooks/use-motion-preference';

/** One-shot browser animation; content is readable before hydration and without JavaScript. */
export function Reveal({
  children,
  className = '',
  delay = 0,
  mobileText = false,
  mobileOnly = false,
  mobileTrigger,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  mobileText?: boolean;
  mobileOnly?: boolean;
  mobileTrigger?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mobile = matchMedia('(max-width: 800px)');
    let cleanup = () => {};
    const setup = () => {
      cleanup();
      const textMode = mobileText && mobile.matches && Boolean(node.closest('.home-page'));
      if (mobileOnly && !textMode) return;
      // The opening title is painted on the server. Never replay a hidden
      // first frame over text that a visitor may already be reading.
      if (textMode && node.querySelector('h1')) {
        node.dataset.textReveal = 'ready';
        cleanup = () => {
          delete node.dataset.textReveal;
        };
        return;
      }
      const targets = textMode
        ? [...node.querySelectorAll<HTMLElement>('h1, h2, h3, p')]
        : [node];
      const animations: Animation[] = [];
      let revealed = false;
      let completed = 0;
      const prepare = (target: HTMLElement, index: number) => {
        const animation = target.animate(
          [
            {
              opacity: 0,
              transform: `translateY(${textMode ? 20 : 18}px)`,
              ...(textMode ? { filter: 'blur(4px)' } : {}),
            },
            {
              opacity: 1,
              transform: 'none',
              ...(textMode ? { filter: 'blur(0px)' } : {}),
            },
          ],
          {
            duration: textMode ? 750 : 650,
            delay: delay * 1000 + (textMode ? index * 90 : 0),
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both',
          },
        );
        animation.pause();
        animation.currentTime = 0;
        animation.onfinish = () => {
          animation.cancel();
          if (++completed === targets.length && textMode) node.dataset.textReveal = 'ready';
        };
        animations.push(animation);
      };
      // Hide only after hydration. Without JS, reduced motion, or on desktop,
      // text keeps its ordinary readable layout. Prepare before entry to avoid a flash.
      if (textMode) {
        node.dataset.textReveal = 'waiting';
        targets.forEach(prepare);
      }
      const trigger =
        textMode && mobileTrigger
          ? node.closest('section')?.querySelector(mobileTrigger) || node
          : node;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (
            !entry.isIntersecting ||
            (!textMode && entry.intersectionRatio < 0.12) ||
            revealed
          )
            return;
          revealed = true;
          observer.disconnect();
          if (textMode) node.dataset.textReveal = 'revealing';
          else targets.forEach(prepare);
          animations.forEach((animation) => animation.play());
        },
        {
          threshold: textMode ? 0 : 0.12,
          rootMargin: textMode
            ? `0px 0px -${Math.round(innerHeight * (mobileTrigger ? 0.35 : 0.12))}px 0px`
            : '0px',
        },
      );
      observer.observe(trigger);
      const showFocusedContent = () => {
        revealed = true;
        observer.disconnect();
        animations.forEach((animation) => animation.cancel());
        if (textMode) node.dataset.textReveal = 'ready';
      };
      node.addEventListener('focusin', showFocusedContent);
      if (trigger !== node) trigger.addEventListener('focusin', showFocusedContent);
      cleanup = () => {
        observer.disconnect();
        animations.forEach((animation) => animation.cancel());
        node.removeEventListener('focusin', showFocusedContent);
        if (trigger !== node) trigger.removeEventListener('focusin', showFocusedContent);
        delete node.dataset.textReveal;
      };
    };
    setup();
    mobile.addEventListener('change', setup);
    return () => {
      cleanup();
      mobile.removeEventListener('change', setup);
    };
  }, [reduced, delay, mobileText, mobileOnly, mobileTrigger]);
  return (
    <div ref={root} className={className} data-reveal="">
      {children}
    </div>
  );
}
