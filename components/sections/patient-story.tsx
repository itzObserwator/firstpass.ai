'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { story } from '@/content/firstpass';
import { Reveal } from '@/components/animation/reveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function PatientStory() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.statement-word',
          { color: '#bab7da' },
          {
            color: '#1d1c26',
            stagger: 0.15,
            ease: 'none',
            scrollTrigger: {
              trigger: '.statement-copy',
              start: 'top 80%',
              end: 'bottom 40%',
              scrub: 0.8,
            },
          },
        );
        gsap.fromTo(
          '.clinic-image',
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: '.clinic-story',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} className="patient-story">
      <div className="statement-copy section-shell">
        <span className="eyebrow">{story.label}</span>
        <p>
          {story.statement.split(' ').map((word, i) => (
            <span className="statement-word" key={i}>
              {word}{' '}
            </span>
          ))}
        </p>
      </div>
      <div className="clinic-story">
        <img
          src="/images/clinic.jpg"
          className="clinic-image"
          alt="A calm, bright clinic waiting area with no queue"
          loading="lazy"
        />
        <Reveal className="clinic-caption">
          <span className="eyebrow">{story.imageLabel}</span>
          <h2>{story.title}</h2>
          <p>{story.description}</p>
        </Reveal>
      </div>
    </section>
  );
}
