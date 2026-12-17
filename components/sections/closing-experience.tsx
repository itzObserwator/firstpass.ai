'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { buyerJourney } from '@/content/buyer-journey';
import { closing, dashboard, site } from '@/content/firstpass';
import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/shared/icon';
import { useMotionPreference } from '@/hooks/use-motion-preference';

gsap.registerPlugin(useGSAP);
const demoUrl = '/demo';
const feedIcons: IconName[] = ['shield', 'calendar', 'payment', 'file'];
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, index) => (
        <span className="closing-word" key={`${index}-${word}`}>
          {word}{' '}
        </span>
      ))}
    </>
  );
}
function NatureCapsule({ second = false }: { second?: boolean }) {
  return (
    <span
      className={`closing-nature ${second ? 'closing-nature-second' : 'closing-nature-first'}`}
      aria-hidden="true"
    >
      <img
        src={
          second
            ? '/images/closing-happy-couple-v1.webp'
            : '/images/closing-human-blue-blur-v3.webp'
        }
        alt=""
        width={1200}
        height={400}
        loading="lazy"
      />
    </span>
  );
}

/** Source-backed closing message with the reference's word/capsule reveal sequence. */
export function ClosingExperience() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const [lead, ending] = closing.title.split(' with ');
  const [firstWord, ...remaining] = lead.split(' ');
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || reduced) return;
      let started = false;
      const capsuleWidth = () =>
        getComputedStyle(scope).getPropertyValue('--closing-capsule-width').trim();
      const title = scope.querySelector<HTMLElement>('.closing-reference-title')!;
      const capsules = [...scope.querySelectorAll<HTMLElement>('.closing-nature')];
      const reserveTitleHeight = () => {
        // Growing inline capsules can change line wrapping. Reserve the tallest
        // phase so this chapter cannot move the footer during its entrance.
        const widths = capsules.map((el) => el.style.width);
        title.style.minHeight = '0px';
        let height = title.getBoundingClientRect().height;
        const phases = Array.from({ length: 11 }, (_, index) => index / 10);
        for (const [first, second] of [
          ...phases.map((value) => [value, 0]),
          ...phases.map((value) => [1, value]),
        ]) {
          capsules[0].style.width = `calc(${capsuleWidth()} * ${first})`;
          capsules[1].style.width = `calc(${capsuleWidth()} * ${second})`;
          height = Math.max(height, title.getBoundingClientRect().height);
        }
        capsules.forEach((el, index) => {
          el.style.width = widths[index];
        });
        gsap.set(title, { minHeight: Math.ceil(height) });
      };
      reserveTitleHeight();
      const timeline = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          scope.dataset.revealState = 'ready';
        },
      });
      timeline
        .fromTo(
          '.closing-reference-label',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.4 },
          0,
        )
        .fromTo(
          '.closing-line-first .closing-word',
          { opacity: 0, y: 9, filter: 'blur(7px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, stagger: 0.055 },
          0.12,
        )
        .fromTo(
          '.closing-line-second .closing-word',
          { opacity: 0, y: 12, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.05 },
          0.35,
        )
        .fromTo(
          '.closing-nature-first',
          { width: 0, opacity: 0, filter: 'blur(4px)' },
          { width: capsuleWidth, opacity: 1, filter: 'blur(0px)', duration: 0.75 },
          0.8,
        )
        .fromTo(
          '.closing-nature-second',
          { width: 0, opacity: 0, filter: 'blur(4px)' },
          { width: capsuleWidth, opacity: 1, filter: 'blur(0px)', duration: 0.75 },
          1.08,
        )
        .fromTo(
          '.closing-reference-description, .closing-reference-ending',
          { opacity: 0, y: 9, filter: 'blur(4px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.1 },
          0.7,
        )
        .fromTo(
          '.closing-reference-actions > a',
          { opacity: 0, y: 9, filter: 'blur(3px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, stagger: 0.14 },
          1.4,
        )
        .fromTo(
          '.closing-reference-activity-header',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.45 },
          0.6,
        )
        .fromTo(
          '.closing-reference-feed > article',
          { opacity: 0, y: 12, filter: 'blur(4px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.18 },
          0.8,
        );
      scope.dataset.revealState = 'waiting';
      // A keyboard user may reach the links long before the timed CTA reveal.
      const showFocusedActions = () => {
        started = true;
        timeline.progress(1).pause();
      };
      const sync = () => {
        const box = scope.getBoundingClientRect();
        if (box.top > innerHeight * 0.96 && !scope.contains(document.activeElement)) {
          started = false;
          timeline.pause(0);
          scope.dataset.revealState = 'waiting';
        } else if (!started && box.top < innerHeight * 0.66 && box.bottom > 0) {
          started = true;
          scope.dataset.revealState = 'revealing';
          timeline.play(0);
        }
      };
      const observer = new IntersectionObserver(sync, { threshold: [0, 0.1, 0.3, 0.6] });
      observer.observe(scope);
      scope.addEventListener('focusin', showFocusedActions);
      if (scope.contains(document.activeElement)) showFocusedActions();
      window.addEventListener('scroll', sync, { passive: true });
      const resize = () => {
        timeline.invalidate();
        reserveTitleHeight();
        sync();
      };
      window.addEventListener('resize', resize);
      sync();
      return () => {
        observer.disconnect();
        scope.removeEventListener('focusin', showFocusedActions);
        delete scope.dataset.revealState;
        window.removeEventListener('scroll', sync);
        window.removeEventListener('resize', resize);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div className="closing-showcase" ref={root} role="region" aria-labelledby="closing-title">
      <div className="closing-reference-heading">
        <span className="closing-reference-label">Your personalized demo</span>
        <h2 id="closing-title" className="closing-reference-title" aria-label={closing.title}>
          <span className="closing-line closing-line-first" aria-hidden="true">
            <Words text={firstWord} />
            <NatureCapsule />
            <Words text={remaining.join(' ')} />
          </span>
          <span className="closing-line closing-line-second" aria-hidden="true">
            <Words text={`with ${ending}`} />
            <NatureCapsule second />
          </span>
        </h2>
        <p className="closing-reference-description">{buyerJourney.demo}</p>
        <p className="closing-reference-ending">{buyerJourney.review}</p>
        <div className="closing-reference-actions">
          <Button variant="secondary" asChild>
            <a href="/platform">Explore the platform</a>
          </Button>
          <Button asChild>
            <a href={demoUrl}>
              <span className="closing-button-icon">
                <Icon name="plus" size={13} />
              </span>
              {site.cta}
            </a>
          </Button>
        </div>
      </div>
      <div className="closing-reference-activity">
        <div className="closing-reference-activity-header">
          <span>Agent activity</span>
        </div>
        <div className="closing-reference-feed">
          {dashboard.feed.slice(0, 4).map(([category, text, time], index) => (
            <article key={text}>
              <div className="closing-feed-top">
                <span className="closing-feed-icon">
                  <Icon name={feedIcons[index]} size={15} />
                </span>
                <time>{time}</time>
              </div>
              <h3>{category}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
