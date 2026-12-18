'use client';
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { buyerJourney } from '@/content/buyer-journey';
import { site } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);
const HospitalWalkModel = dynamic(() => import('@/components/visuals/hospital-walk-model'), {
  ssr: false,
});
// Keep the breakpoint in sync with mobile-hospital-scroll.css. A phone must
// never open a GL context or request a model just to show the landing page.
const manualLayout = '(max-width: 800px), (pointer: coarse) and (max-height: 600px)';
type ModelState = 'disabled' | 'idle' | 'loading' | 'ready' | 'failed';
const tourLabels = {
  idle: 'View in 3D',
  loading: 'Loading 3D…',
  ready: 'Exit 3D',
  failed: '3D unavailable',
};

function supportsWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

// Keep even a failed JavaScript chunk local to the optional model.
class ModelBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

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
    [modelState, setModelState] = useState<ModelState>('disabled'),
    [manual, setManual] = useState(false),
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
    const media = window.matchMedia(manualLayout);
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const update = () => {
      setManual(media.matches);
      if (
        connection?.saveData ||
        reduced ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setModelState('disabled');
      } else if (media.matches) {
        setModelState('idle');
      } else {
        setModelState(supportsWebGL() ? 'loading' : 'disabled');
      }
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [reduced]);
  const onReady = useCallback(() => setModelState('ready'), []);
  const onFailure = useCallback(() => setModelState('failed'), []);
  useEffect(() => {
    if (!manual || modelState !== 'loading') return;
    const timeout = window.setTimeout(onFailure, 45000);
    return () => window.clearTimeout(timeout);
  }, [manual, modelState, onFailure]);
  useGSAP(
    () => {
      const el = root.current!;
      el.dataset.heroState = reduced ? 'static' : 'ready';
      if (manual || window.matchMedia(manualLayout).matches) return;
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
    { scope: root, dependencies: [reduced, manual, publish], revertOnUpdate: true },
  );
  const choose = (index: number) => {
    if (!manual && !reduced) {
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
      data-scroll-mode={reduced ? 'static' : manual ? 'manual' : 'animated'}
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
          {(manual ? stops : [current]).map((stop) => (
            <img
              key={stop.image}
              className={stop === current ? 'hospital-fallback' : 'hospital-still'}
              src={`/images/patient-${stop.image}.webp`}
              alt=""
              width={1440}
              height={960}
              fetchPriority={stop.image === 'reception' ? 'high' : 'low'}
            />
          ))}
          {(modelState === 'loading' || modelState === 'ready') && (
            <ModelBoundary onFailure={onFailure}>
              <HospitalWalkModel
                compact={compact}
                ready={modelState === 'ready'}
                onReady={onReady}
                onFailure={onFailure}
              />
            </ModelBoundary>
          )}
        </div>
        <div className="hospital-opening">
          <div data-reveal="">
            <h1 id="hero-title" aria-label={site.hero.title}>
              <span>The Patient Experience</span>
              <span>
                Operating System<sup>™</sup>
              </span>
            </h1>
            <p className="hospital-intro">{buyerJourney.introduction}</p>
          </div>
        </div>
        {manual && modelState !== 'disabled' && (
          <button
            type="button"
            className="hospital-tour"
            aria-live="polite"
            aria-disabled={modelState === 'loading' || modelState === 'failed'}
            onClick={() => {
              if (modelState === 'ready') setModelState('idle');
              if (modelState === 'idle') setModelState(supportsWebGL() ? 'loading' : 'failed');
            }}
          >
            {modelState === 'ready' ? (
              <Icon name="close" size={16} />
            ) : (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                fill="none"
                aria-hidden="true"
              >
                <path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm-9 5 9 5 9-5m-9 5v10" />
              </svg>
            )}
            {tourLabels[modelState]}
          </button>
        )}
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
