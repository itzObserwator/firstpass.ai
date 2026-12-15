'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { problem } from '@/content/firstpass';
import { Icon, type IconName } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);
const fragmentIcons: IconName[] = [
  'calendar',
  'message',
  'file',
  'payment',
  'shield',
  'star',
  'people',
];

/** Small optical illustrations, not charts or additional product data. */
function FragmentArtwork({ index }: { index: number }) {
  return (
    <div className={`fragment-artwork fragment-artwork-${index}`} aria-hidden="true">
      <div className="fragment-art-grid" />
      {index === 0 || index === 6 ? (
        <div className="fragment-avatar-stack">
          <span>
            <Icon name="people" size={16} />
          </span>
          <span>
            <Icon name={index === 0 ? 'calendar' : 'people'} size={22} />
          </span>
          <span>
            <Icon name="people" size={16} />
          </span>
        </div>
      ) : index === 1 ? (
        <div className="fragment-chat-art">
          <span>
            <i />
            <i />
            <i />
          </span>
          <span>
            <Icon name="close" size={13} />
          </span>
        </div>
      ) : index === 2 ? (
        <div className="fragment-paper-art">
          <span />
          <span>
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      ) : index === 3 ? (
        <div className="fragment-payment-art">
          <Icon name="payment" size={39} />
          <span>
            <Icon name="close" size={11} />
          </span>
        </div>
      ) : index === 4 ? (
        <div className="fragment-shield-art">
          <i />
          <i />
          <span>
            <Icon name="shield" size={29} />
          </span>
        </div>
      ) : (
        <div className="fragment-stars-art">
          {Array.from({ length: 5 }, (_, i) => (
            <Icon
              key={i}
              name="star"
              size={i === 2 ? 26 : 19}
              className={i < 2 ? 'is-filled' : ''}
            />
          ))}
        </div>
      )}
      <span className="fragment-art-status">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

export function Fragmentation() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        '(min-width: 801px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)',
        () => {
          const deck = root.current!.querySelector<HTMLElement>('.fragment-deck')!;
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top 80px',
              end: '+=850',
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
          timeline
            .to(
              '.fragment-card',
              {
                x: (_, target: HTMLElement) =>
                  deck.clientWidth / 2 - target.offsetLeft - target.offsetWidth / 2,
                y: (_, target: HTMLElement) =>
                  deck.clientHeight / 2 - target.offsetTop - target.offsetHeight / 2,
                scale: 0.55,
                opacity: 0,
                stagger: 0.035,
                duration: 0.8,
                ease: 'power2.inOut',
              },
              0.15,
            )
            .to('.fragment-patient-tile', { scale: 0.85, opacity: 0, duration: 0.5 }, 0.2)
            .fromTo(
              '.unified-panel',
              { opacity: 0, scale: 0.92, y: 12, visibility: 'hidden' },
              { opacity: 1, scale: 1, y: 0, visibility: 'visible', duration: 0.65 },
              0.85,
            )
            .to('.fragment-system-count', { opacity: 0.3, duration: 0.5 }, 0.15);
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section
      id="platform"
      ref={root}
      className="fragment-section fragment-glass-section"
      aria-labelledby="fragment-heading"
    >
      <div className="section-shell">
        <div className="fragment-glass-shell">
          <div className="fragment-glass-heading">
            <div className="fragment-title">
              <span className="eyebrow">
                <span />
                {problem.label}
              </span>
              <h2 id="fragment-heading">
                Seven systems.
                <br />
                <span>One patient.</span>
              </h2>
            </div>
            <div className="fragment-system-count" aria-hidden="true">
              <div className="fragment-count-orbit">
                <i />
                <i />
                <i />
                <span>7</span>
              </div>
              <span className="fragment-count-line">
                <i />
                <i />
                <i />
              </span>
              <span className="fragment-count-one">1</span>
            </div>
          </div>
          <div className="fragment-scene">
            <div className="fragment-deck">
              {problem.fragments.map(([name, title, detail], i) => (
                <div className="fragment-card" key={name}>
                  <div className="fragment-card-header">
                    <span className="fragment-app">
                      <Icon name={fragmentIcons[i]} size={18} />
                    </span>
                    <small>{name}</small>
                    <span className="fragment-card-index">0{i + 1}</span>
                  </div>
                  <FragmentArtwork index={i} />
                  <strong>{title}</strong>
                  <p>{detail}</p>
                </div>
              ))}
              <div className="fragment-patient-tile">
                <div className="fragment-patient-orbit" aria-hidden="true">
                  <i />
                  <i />
                  <span>
                    <Icon name="people" size={25} />
                  </span>
                </div>
                <span>One patient.</span>
                <div className="fragment-patient-dots" aria-hidden="true">
                  {problem.fragments.map(([name]) => (
                    <i key={name} />
                  ))}
                </div>
              </div>
            </div>
            <div className="unified-panel">
              <div className="fragment-unified-orbit" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>
                  <img src="/images/firstpass-mark.svg" alt="" width="30" height="38" />
                </span>
              </div>
              <img
                src="/images/firstpass-logo.svg"
                alt="firstpass ai"
                width="180"
                height="40"
              />
              <h3>{problem.solution}</h3>
              <div className="fragment-unified-systems">
                {problem.systems.map((label) => (
                  <span key={label}>
                    <Icon name="check" size={12} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <span className="sample-disclosure sr-only">Illustrative sample</span>
        </div>
      </div>
    </section>
  );
}
