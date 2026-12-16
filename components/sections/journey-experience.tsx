'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { JourneySurface } from '@/components/visuals/journey-surface';
import { PatientJourney } from './patient-journey';
import { PlatformReel } from './platform-reel';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The middle background surface bridges the journey and the pinned branch reel. */
export function JourneyExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState('0');
  const [activePillar, setActivePillar] = useState('0');
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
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
      media.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
        const chapter = root.current!;
        const panel = chapter.querySelector<HTMLElement>(`.journey-tone-${activeStage}`)!;
        const origin = panel.querySelector<HTMLElement>('.journey-art-background')!;
        const destination = chapter.querySelector<HTMLElement>(
          '.mobile-reel-portrait .journey-mobile-destination',
        )!;
        const surface = chapter.querySelector<HTMLElement>('.journey-shared-surface')!;
        chapter.classList.add('is-mobile-connected');
        // Match whichever stage is selected; During care uses the same blue
        // photograph as the desktop bridge. No hidden panel is measured.
        surface.style.background = getComputedStyle(origin).background;
        let frame = 0;
        const transition = ScrollTrigger.create({
          id: 'journey-mobile-handoff',
          trigger: panel.querySelector('.journey-art'),
          // Begin below the mobile header while the whole dashboard is visible.
          start: 'top top+=84',
          endTrigger: destination.parentElement,
          end: () =>
            `top ${68 + parseFloat(getComputedStyle(destination.parentElement!).top)}px`,
          invalidateOnRefresh: true,
          onUpdate: schedule,
          onRefresh: schedule,
        });
        function update() {
          frame = 0;
          const progress = transition.progress;
          const from = origin.getBoundingClientRect();
          const to = destination.parentElement!.getBoundingClientRect();
          const restingTop = 68 + parseFloat(getComputedStyle(destination.parentElement!).top);
          const arrived = progress >= 0.9999;
          const width = gsap.utils.interpolate(from.width, to.width, progress);
          const y = gsap.utils.interpolate(84, restingTop, progress);
          const height = gsap.utils.interpolate(from.height, to.height, progress);
          // Let the portrait occupy the open frame during the handoff, then
          // return to its resting size before the foreground cards appear.
          const expansion = Math.max(
            0,
            Math.min(innerHeight - 180, 640) - Math.max(from.height, to.height),
          );
          gsap.set(surface, {
            // Resize about the original centre, keeping the mobile path vertical.
            x: from.left + from.width / 2 - width / 2,
            // Keep the travelling plate in view instead of following its source
            // upward with document scroll before the portrait arrives.
            y,
            width,
            height: Math.min(
              height + Math.sin(Math.PI * progress) * expansion,
              innerHeight - y - 24,
            ),
            borderRadius: gsap.utils.interpolate(23, 28, progress),
            autoAlpha: progress > 0 && !arrived ? 1 : 0,
            '--mobile-portrait-opacity': gsap.utils.clamp(0, 1, (progress - 0.08) / 0.62),
          });
          chapter.style.setProperty(
            '--mobile-outgoing-opacity',
            String(gsap.utils.clamp(0, 1, 1 - progress / 0.18)),
          );
          chapter.classList.toggle('is-mobile-ui-cleared', progress >= 0.18);
          gsap.set(destination, { autoAlpha: arrived ? 1 : 0 });
          chapter.classList.toggle('is-mobile-transferring', progress > 0);
          chapter.classList.toggle('is-mobile-settled', arrived);
          chapter.dataset.mobileHandoff = progress.toFixed(3);
        }
        function schedule() {
          if (!frame) frame = requestAnimationFrame(update);
        }
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        ScrollTrigger.addEventListener('refresh', schedule);
        schedule();
        return () => {
          cancelAnimationFrame(frame);
          transition.kill();
          window.removeEventListener('scroll', schedule);
          window.removeEventListener('resize', schedule);
          ScrollTrigger.removeEventListener('refresh', schedule);
          chapter.classList.remove(
            'is-mobile-connected',
            'is-mobile-transferring',
            'is-mobile-settled',
            'is-mobile-ui-cleared',
          );
          chapter.style.removeProperty('--mobile-outgoing-opacity');
          delete chapter.dataset.mobileHandoff;
          gsap.set(surface, { clearProps: 'all' });
          gsap.set(destination, { clearProps: 'all' });
        };
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [activeStage, activePillar], revertOnUpdate: true },
  );
  return (
    <div id="platform" className="journey-experience" ref={root} data-handoff="0">
      <JourneySurface className="journey-shared-surface" metric />
      <PatientJourney activeStage={activeStage} onStageChange={setActiveStage} />
      <PlatformReel activePillar={activePillar} onPillarChange={setActivePillar} />
    </div>
  );
}
