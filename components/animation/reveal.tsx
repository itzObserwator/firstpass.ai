'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { useMotionPreference } from '@/hooks/use-motion-preference';

/** Share the existing GSAP runtime; observe each reveal once instead of shipping another engine. */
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
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(node, { clearProps: 'opacity,transform,filter' });
      return;
    }
    let tween: gsap.core.Tween | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.12) return;
        observer.disconnect();
        tween = gsap.to(node, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.8,
          delay,
          ease: 'power3.out',
        });
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [reduced, delay]);
  return (
    <div
      ref={root}
      className={className}
      style={
        reduced
          ? undefined
          : { opacity: 0, transform: 'translateY(30px)', filter: 'blur(5px)' }
      }
    >
      {children}
    </div>
  );
}
