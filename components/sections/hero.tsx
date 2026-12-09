'use client';

import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { site } from '@/content/firstpass';
import { Dashboard } from '@/components/visuals/dashboard';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced) return;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
      timeline
        .to('.hero-copy', { y: -65, opacity: 0.15, ease: 'none' }, 0)
        .to('.hero-rocks', { y: 130, scale: 1.17, ease: 'none' }, 0)
        .to('.hero-product', { y: -30, scale: 0.95, ease: 'none' }, 0);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );
  return (
    <section className="hero-section" ref={root} aria-labelledby="hero-title">
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="hero-copy">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 22, filter: 'blur(7px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="eyebrow">{site.name}</span>
          <h1 id="hero-title">
            <span>{site.hero.lines[0]}</span>
            <br />
            {site.hero.lines[1]}
            <sup>™</sup>
          </h1>
          <p>{site.hero.description}</p>
          <div className="hero-buttons">
            <Button asChild>
              <a href="#demo">
                {site.cta}
                <span className="button-disc">
                  <Icon name="plus" size={12} />
                </span>
              </a>
            </Button>
            <Button variant="secondary" asChild>
              <a href="#product">See the platform</a>
            </Button>
          </div>
        </motion.div>
      </div>
      <div className="hero-product" id="product">
        <Dashboard />
      </div>
      <img
        src="/images/moss-rocks.webp"
        alt=""
        className="hero-rocks"
        fetchPriority="high"
        aria-hidden="true"
        width="2172"
        height="724"
      />
      <a href="#platform" className="scroll-cue">
        <Icon name="down" size={14} />
        <span>Scroll</span>
      </a>
    </section>
  );
}
