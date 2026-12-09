'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { problem } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Fragmentation() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: 'top 80px',
            end: '+=900',
            pin: true,
            scrub: 0.8,
          },
        });
        timeline
          .to('.fragment-card', {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 0.3,
            opacity: 0,
            stagger: 0.035,
            duration: 0.7,
            ease: 'power2.inOut',
          })
          .fromTo(
            '.unified-panel',
            { opacity: 0, scale: 0.85, filter: 'blur(10px)' },
            { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.4 },
            '-=.15',
          )
          .to('.fragment-title', { opacity: 0.2, duration: 0.3 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section id="platform" ref={root} className="fragment-section">
      <div className="section-shell">
        <div className="fragment-title">
          <span className="eyebrow">{problem.label}</span>
          <h2>
            Seven systems.
            <br />
            <span>One patient.</span>
          </h2>
        </div>
        <div className="fragment-scene">
          {problem.fragments.map(([name, title, detail], i) => (
            <div className={`fragment-card fragment-${i}`} key={name}>
              <div>
                <span className="fragment-app">{name[0]}</span>
                <small>{name}</small>
                <Icon name="plus" size={12} />
              </div>
              <strong>{title}</strong>
              <p>{detail}</p>
            </div>
          ))}
          <div className="unified-panel">
            <img src="/images/firstpass-logo.svg" alt="firstpass ai" width="180" height="40" />
            <h3>{problem.solution}</h3>
            <div>
              {problem.systems.map((label) => (
                <span key={label}>
                  <Icon name="check" size={13} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <span className="sample-label">Illustrative sample</span>
      </div>
    </section>
  );
}
