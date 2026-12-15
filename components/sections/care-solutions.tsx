'use client';

import { solutions, impacts } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Feed } from '@/components/shared/feed';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { Reveal } from '@/components/animation/reveal';
import { Icon, type IconName } from '@/components/shared/icon';

const icons: IconName[] = ['calendar', 'payment', 'star', 'check', 'people', 'growth'];

export function CareSolutions() {
  return (
    <section className="section solutions-section" id="solutions">
      <div className="section-shell solutions-grid">
        <SectionHeading
          label="One platform, multiple use cases"
          title="Built for every care delivery model."
        />
        <Accordion type="single" collapsible defaultValue="0" className="solutions-accordion">
          {solutions.map((solution, index) => (
            <AccordionItem key={solution.title} value={String(index)}>
              <AccordionTrigger>
                <span>
                  <small>{String(index + 1).padStart(2, '0')}</small>
                  {solution.title}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <p>{solution.description}</p>
                <div className="solution-feed">
                  <div className="panel-title">
                    <b>Agent activity</b>
                    <small className="sample-disclosure sr-only">Illustrative sample</small>
                  </div>
                  <Feed items={solution.feed} />
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function BusinessImpact() {
  return (
    <section className="section impact-section">
      <div className="section-shell">
        <SectionHeading label="Business impact" title="Measurable business impact." />
        <div className="impact-grid">
          {impacts.map(([title, description], index) => (
            <Reveal key={title} delay={(index % 3) * 0.08}>
              <Icon name={icons[index]} size={22} />
              <h3>{title}</h3>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
