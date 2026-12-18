'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { JourneySurface } from '@/components/visuals/journey-surface';
import { PatientJourney } from './patient-journey';
import { PlatformReel, desktopReel } from './platform-reel';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The middle background surface bridges the journey and the pinned branch reel. */
export function JourneyExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState('0');
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(desktopReel, () => {
        const chapter = root.current!;
        const origin = chapter.querySelector<HTMLElement>('.journey-surface-origin')!;
        const destination = chapter.querySelector<HTMLElement>(
          '.pillar-surface-anchor .pillar-surface-destination',
        )!;
        const surface = chapter.querySelector<HTMLElement>('.journey-shared-surface')!;
        chapter.classList.add('is-connected');
        let frame = 0;
        const transition = ScrollTrigger.create({
          id: 'journey-handoff',
          trigger: chapter.querySelector('.journey-grid'),
          start: 'bottom bottom-=55',
          endTrigger: chapter.querySelector('#capabilities'),
          end: 'top 80px',
          invalidateOnRefresh: true,
          onUpdate: () => schedule(),
          onRefresh: () => schedule(),
        });
        function update() {
          frame = 0;
          const progress = transition.progress;
          const from = origin.getBoundingClientRect();
          const to = destination.parentElement!.getBoundingClientRect();
          const arrived = progress >= 0.9999;
          gsap.set(surface, {
            x: gsap.utils.interpolate(from.left, to.left, progress),
            y: gsap.utils.interpolate(from.top, to.top, progress),
            width: gsap.utils.interpolate(from.width, to.width, progress),
            height: gsap.utils.interpolate(from.height, to.height, progress),
            borderRadius: gsap.utils.interpolate(23, 28, progress),
            autoAlpha: arrived ? 0 : progress > 0 ? 1 : Number(origin.style.opacity || 1),
          });
          gsap.set(destination, { autoAlpha: arrived ? 1 : 0 });
          chapter.classList.toggle('is-surface-settled', arrived);
          chapter.dataset.handoff = progress.toFixed(3);
        }
        function schedule() {
          if (!frame) frame = requestAnimationFrame(update);
        }
        // Native scroll also tracks the surface before the handoff trigger starts.
        chapter.addEventListener('journey-surface-update', schedule);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        ScrollTrigger.addEventListener('refresh', schedule);
        schedule();
        return () => {
          cancelAnimationFrame(frame);
          transition.kill();
          chapter.removeEventListener('journey-surface-update', schedule);
          window.removeEventListener('scroll', schedule);
          window.removeEventListener('resize', schedule);
          ScrollTrigger.removeEventListener('refresh', schedule);
          chapter.classList.remove('is-connected', 'is-surface-settled');
          chapter.dataset.handoff = '0';
          gsap.set(surface, { clearProps: 'all' });
          gsap.set(destination, { clearProps: 'all' });
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <div id="platform" className="journey-experience" ref={root} data-handoff="0">
      <JourneySurface className="journey-shared-surface" metric />
      <PatientJourney activeStage={activeStage} onStageChange={setActiveStage} />
      <PlatformReel />
    </div>
  );
}
