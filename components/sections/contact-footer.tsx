'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { buyerJourney } from '@/content/buyer-journey';
import { closing, site } from '@/content/firstpass';
import { useMotionPreference } from '@/hooks/use-motion-preference';

gsap.registerPlugin(useGSAP);

function ContactArrow() {
  return (
    <span aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 19 19 5M5 5h14v14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function desktopContactReveal(scope: HTMLElement) {
  const timeline = gsap.timeline({
    paused: true,
    onComplete: () => {
      scope.dataset.revealState = 'ready';
    },
  });
  // The reference resolves each heading line before the smaller contact
  // details. The landscape has its own scroll reveal below this text sequence.
  timeline
    .fromTo('.contact-reference-rule', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
    .fromTo(
      '.contact-reference-title-line',
      { opacity: 0, y: 14, filter: 'blur(12px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.85,
        stagger: 0.12,
        ease: 'power2.out',
      },
      0,
    )
    .fromTo(
      '.contact-reference-intro > p.contact-wide-copy',
      { opacity: 0, y: 9, filter: 'blur(5px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, ease: 'power2.out' },
      0.25,
    );
  scope.querySelectorAll('.contact-reference-column').forEach((column, index) => {
    const at = 0.16 + index * 0.18;
    timeline
      .fromTo(
        column.querySelector('h3'),
        { opacity: 0, y: 9, filter: 'blur(5px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out' },
        at,
      )
      .fromTo(
        column.querySelector('p'),
        { opacity: 0, y: 7, filter: 'blur(4px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, ease: 'power2.out' },
        at + 0.12,
      )
      .fromTo(
        column.querySelector('a'),
        { opacity: 0, y: 7, filter: 'blur(3px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out' },
        at + 0.3,
      );
  });
  timeline.fromTo('.site-footer', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.65);
  return timeline;
}

/** Final contact scene from the reference; links and copy remain Firstpass's. */
export function ContactFooter({ children }: { children?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const about = ['Platform', '/platform'];
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || reduced) return;
      const landscape = scope.querySelector<HTMLElement>('.contact-reference-landscape')!;
      const terrain = scope.querySelector<HTMLImageElement>('.contact-reference-waves')!;
      let wavesStarted = false;
      // The foreground settles on its own clock after entering view. Seeking
      // it directly from scroll progress made a jump to the page bottom skip
      // the entire entrance, which is the most common way to reach this scene.
      const waveReveal = gsap
        .timeline({
          paused: true,
          onUpdate: () => {
            landscape.dataset.revealProgress = waveReveal.progress().toFixed(3);
          },
          onComplete: () => {
            landscape.dataset.revealState = 'ready';
          },
        })
        .fromTo(
          terrain,
          { yPercent: 80, scale: 1.06, transformOrigin: '50% 100%' },
          { yPercent: 0, scale: 1, duration: 1.65, ease: 'power3.out' },
        );
      landscape.dataset.revealState = 'waiting';
      landscape.dataset.revealProgress = '0.000';
      const syncWaves = () => {
        const rect = landscape.getBoundingClientRect();
        if (
          !wavesStarted &&
          terrain.complete &&
          terrain.naturalWidth > 0 &&
          rect.top < innerHeight - 20 &&
          rect.bottom > 0
        ) {
          wavesStarted = true;
          landscape.dataset.revealState = 'revealing';
          waveReveal.play(0);
        } else if (wavesStarted && rect.top > innerHeight + 80) {
          wavesStarted = false;
          waveReveal.pause(0);
          landscape.dataset.revealState = 'waiting';
          landscape.dataset.revealProgress = '0.000';
        }
      };
      // Keep phone contact details available during a fast scroll and direct
      // fragment navigation. Only the decorative wave animates on phones.
      const media = gsap.matchMedia(scope);
      let timeline: gsap.core.Timeline | undefined;
      scope.dataset.revealState = 'ready';
      let playing = false;
      // Only settle the links and text. The decorative wave keeps its own timing.
      const showFocusedContent = () => {
        if (!timeline) return;
        playing = true;
        timeline.progress(1).pause();
      };
      const sync = () => {
        syncWaves();
        if (!timeline) return;
        const rect = scope.getBoundingClientRect();
        if (!playing && rect.top < innerHeight * 0.96 && rect.bottom > 0) {
          playing = true;
          scope.dataset.revealState = 'revealing';
          timeline.play();
        } else if (
          playing &&
          rect.top > innerHeight &&
          !scope.contains(document.activeElement)
        ) {
          playing = false;
          timeline.pause(0);
          scope.dataset.revealState = 'waiting';
        }
      };
      media.add('(min-width: 801px)', () => {
        timeline = desktopContactReveal(scope);
        scope.dataset.revealState = 'waiting';
        if (scope.contains(document.activeElement)) showFocusedContent();
        sync();
        return () => {
          timeline = undefined;
          playing = false;
          scope.dataset.revealState = 'ready';
        };
      });
      const observer = new IntersectionObserver(sync, { threshold: [0, 0.15, 0.4] });
      observer.observe(scope);
      observer.observe(landscape);
      const resize = new ResizeObserver(sync);
      resize.observe(scope);
      scope.addEventListener('focusin', showFocusedContent);
      terrain.addEventListener('load', sync);
      window.addEventListener('resize', sync);
      window.addEventListener('scroll', sync, { passive: true });
      sync();
      return () => {
        observer.disconnect();
        resize.disconnect();
        media.revert();
        scope.removeEventListener('focusin', showFocusedContent);
        delete scope.dataset.revealState;
        delete landscape.dataset.revealState;
        delete landscape.dataset.revealProgress;
        terrain.removeEventListener('load', sync);
        window.removeEventListener('resize', sync);
        window.removeEventListener('scroll', sync);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="contact" className="contact-reference" aria-label="Contact">
      <div className="contact-reference-rule" />
      <div className="contact-reference-grid">
        <div className="contact-reference-intro contact-reference-copy">
          <h2 className="contact-wide-copy" aria-label={closing.secondary}>
            <span className="contact-reference-title-line" aria-hidden="true">
              Talk to
            </span>{' '}
            <span className="contact-reference-title-line" aria-hidden="true">
              a solutions expert
            </span>
          </h2>
          <p className="contact-wide-copy">{buyerJourney.contact}</p>
          <h2 className="contact-mobile-copy">See Firstpass in action</h2>
          <p className="contact-mobile-copy">
            Walk through scheduling, intake and follow-up in a demo tailored to your care
            setting.
          </p>
        </div>
        <div className="contact-reference-column contact-reference-copy">
          <h3>{site.cta}</h3>
          <p>Start with your name and work email. All other details are optional.</p>
          <a href="/demo">
            {site.cta}
            <ContactArrow />
          </a>
        </div>
        <div className="contact-reference-column contact-reference-copy">
          <h3>{about[0]}</h3>
          <p>{site.hero.title}</p>
          <a href={about[1]}>
            {site.name}
            <ContactArrow />
          </a>
        </div>
      </div>
      {children}
      <div className="contact-reference-landscape" aria-hidden="true">
        <img
          className="contact-reference-waves"
          src="/images/footer-abstract-waves.svg"
          alt=""
          width="1920"
          height="700"
          loading="lazy"
        />
      </div>
    </section>
  );
}
