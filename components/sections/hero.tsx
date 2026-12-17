'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { buyerJourney } from '@/content/buyer-journey';
import { site } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';
import { Reveal } from '@/components/animation/reveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);
const HospitalWalkModel = dynamic(() => import('@/components/visuals/hospital-walk-model'), {
  ssr: false,
});
const stops = [
  {
    name: 'Reception',
    title: '9:40 AM visit filled from the waitlist.',
    progress: 0.12,
    image: 'reception',
    icon: 'calendar',
  },
  {
    name: 'Consultation',
    title: 'Medical history ready for review.',
    progress: 0.51,
    image: 'opd',
    icon: 'file',
  },
  {
    name: 'Diagnostics',
    title: 'Imaging files uploaded.',
    progress: 0.94,
    image: 'diagnostics',
    icon: 'activity',
  },
] as const;
/** A patient-height reception → OPD → diagnostics walkthrough, followed directly by the existing journey section. */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0),
    [enabled, setEnabled] = useState(false),
    [compact, setCompact] = useState(false);
  const stageRef = useRef(0);
  const reduced = useMotionPreference();
  const publish = useCallback((progress: number) => {
    const el = root.current;
    if (!el) return;
    el.dataset.walkProgress = progress.toFixed(4);
    el.dispatchEvent(new Event('patient-walk'));
    const next = progress < 0.34 ? 0 : progress < 0.69 ? 1 : 2;
    el.dataset.room = stops[next].image;
    if (stageRef.current !== next) {
      stageRef.current = next;
      setStage(next);
    }
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(max-width:800px), (max-height:600px), (pointer:coarse)');
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    let supported = false;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (
      !connection?.saveData &&
      !reduced &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      try {
        const context = document.createElement('canvas').getContext('webgl2');
        supported = Boolean(context);
        context?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        supported = false;
      }
    }
    setEnabled(supported);
  }, [reduced]);
  useGSAP(
    () => {
      const el = root.current!;
      el.dataset.heroState = reduced ? 'static' : 'ready';
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion:no-preference)', () => {
        const distance = () =>
          Math.max(
            1,
            el.offsetHeight - el.querySelector<HTMLElement>('.hospital-stage')!.offsetHeight,
          );
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => publish(self.progress),
          onRefresh: (self) => publish(self.progress),
        });
        return () => trigger.kill();
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [reduced, publish], revertOnUpdate: true },
  );
  const choose = (index: number) => {
    if (!reduced) {
      const el = root.current!;
      window.scrollTo({
        top:
          window.scrollY +
          el.getBoundingClientRect().top +
          (el.offsetHeight - el.querySelector<HTMLElement>('.hospital-stage')!.offsetHeight) *
            stops[index].progress,
        behavior: 'smooth',
      });
    } else publish(stops[index].progress);
  };
  const onKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % stops.length;
    else if (event.key === 'ArrowLeft') next = (index + stops.length - 1) % stops.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = stops.length - 1;
    else return;
    event.preventDefault();
    choose(next);
    root.current
      ?.querySelectorAll<HTMLButtonElement>('[role=tab]')
      [next].focus({ preventScroll: true });
  };
  const current = stops[stage];
  return (
    <section
      className="hero-section hospital-hero"
      ref={root}
      aria-labelledby="hero-title"
      data-walk-progress="0"
      data-scroll-mode={reduced ? 'static' : 'animated'}
      data-compact={compact}
      data-stop={current.image}
    >
      <noscript>
        <style>{`
          .hospital-hero.hero-section { height: clamp(320px, 100svh, 840px); min-height: 0; }
          .hospital-hero .hospital-stage { position: relative; height: 100%; }
          .hospital-hero .hospital-stops { display: none; }
        `}</style>
      </noscript>
      <div className="hospital-stage">
        <div className="hospital-visual" aria-hidden="true">
          <img
            className="hospital-fallback"
            src={`/images/patient-${current.image}.webp`}
            alt=""
            width={1440}
            height={960}
            fetchPriority="high"
          />
          {enabled && <HospitalWalkModel compact={compact} />}
        </div>
        <div className="hospital-opening">
          <Reveal mobileText mobileOnly>
            <h1 id="hero-title" aria-label={site.hero.title}>
              <span>The Patient Experience</span>
              <span>
                Operating System<sup>™</sup>
              </span>
            </h1>
            <p className="hospital-intro">{buyerJourney.introduction}</p>
          </Reveal>
        </div>
        <div className="hospital-bottom">
          <div
            className="hospital-caption"
            id="patient-stage-panel"
            role="tabpanel"
            aria-labelledby={`patient-stop-${stage}`}
            aria-live="polite"
            aria-atomic="true"
          >
            <h2 key={current.image}>
              <Icon name={current.icon} size={20} />
              {current.title}
            </h2>
          </div>
          <div
            className="hospital-stops"
            role="tablist"
            aria-label="Explore the patient journey"
          >
            {stops.map((stop, index) => (
              <button
                key={stop.name}
                id={`patient-stop-${index}`}
                type="button"
                role="tab"
                aria-selected={stage === index}
                aria-controls="patient-stage-panel"
                tabIndex={stage === index ? 0 : -1}
                onKeyDown={(event) => onKeys(event, index)}
                onClick={() => choose(index)}
              >
                <span aria-hidden="true">0{index + 1}</span>
                <span className="hospital-stop-name">{stop.name}</span>
              </button>
            ))}
          </div>
          <a className="hospital-scroll" href="#journey">
            Explore workflows <Icon name="down" size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
