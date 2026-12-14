'use client';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Tabs } from 'radix-ui';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { Icon } from '@/components/shared/icon';
export type StoryStep = {
  title: string;
  description: string;
  detail?: string;
  status?: string;
  href?: string;
};
gsap.registerPlugin(ScrollTrigger, useGSAP);
export function PageStory({
  steps,
  title,
  image = '/images/integration-landscape-v1.webp',
}: {
  steps: StoryStep[];
  title: string;
  image?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const [active, setActive] = useState(0);
  useGSAP(
    () => {
      if (reduced) return;
      const media = gsap.matchMedia();
      media.add('(min-width:801px)', () => {
        const items = root.current!.querySelectorAll<HTMLElement>('.page-story-step');
        items.forEach((item, index) =>
          ScrollTrigger.create({
            trigger: item,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
          }),
        );
        gsap.to('.page-story-image', {
          y: 45,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );
  const current = steps[active];
  const visualTitle = current?.title.length > 48 ? title : current?.title;
  const visualDescription = current?.title.length > 48 ? current.title : current?.description;
  return (
    <div ref={root} className="page-story" data-page-reveal>
      <div className="page-story-visual">
        <img
          className="page-story-image"
          src={image}
          alt=""
          width="1024"
          height="1024"
          loading="lazy"
        />
        <div className="page-story-glass">
          <span>{title}</span>
          <strong>{visualTitle}</strong>
          <p>{visualDescription}</p>
          <div className="page-story-dots" aria-hidden="true">
            {steps.map((_, index) => (
              <i className={index === active ? 'is-active' : ''} key={index} />
            ))}
          </div>
        </div>
      </div>
      <Tabs.Root
        value={String(active)}
        onValueChange={(value) => setActive(Number(value))}
        asChild
      >
        <div className="page-story-steps">
          <Tabs.List className="page-story-mobile-tabs" aria-label={title}>
            {steps.map((step, index) => (
              <Tabs.Trigger key={index} value={String(index)} onClick={() => setActive(index)}>
                0{index + 1}
                <span className="sr-only"> {step.title}</span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {steps.map((step, index) => (
            <Tabs.Content
              value={String(index)}
              key={`${index}-${step.title}`}
              forceMount
              asChild
            >
              <article className={`page-story-step ${active === index ? 'is-active' : ''}`}>
                <span className="story-step-index">
                  0{index + 1}
                  <Icon name="check" size={14} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                {step.detail && <small>{step.detail}</small>}
                {step.status && <span className="story-step-status">{step.status}</span>}
                {step.href && (
                  <a href={step.href}>
                    Explore<span aria-hidden="true"> ↗</span>
                  </a>
                )}
              </article>
            </Tabs.Content>
          ))}
        </div>
      </Tabs.Root>
    </div>
  );
}
