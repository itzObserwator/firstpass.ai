'use client';

import { journey } from '@/content/firstpass';
import { Reveal } from '@/components/animation/reveal';
import { SectionHeading } from '@/components/shared/section-heading';
import { Icon, type IconName } from '@/components/shared/icon';

const icons: IconName[] = ['calendar', 'activity', 'heart'];
export function PatientJourney() {
  return (
    <section className="section journey-section" id="journey">
      <div className="section-shell">
        <SectionHeading label={journey.label} title={journey.title} />
        <div className="journey-grid">
          {journey.stages.map((stage, index) => (
            <Reveal
              key={stage.title}
              delay={index * 0.1}
              className={`journey-column journey-tone-${index}`}
            >
              <div className="journey-column-heading">
                <Icon name={icons[index]} size={19} />
                <h3>{stage.title}</h3>
                <p>{stage.categories.join(' · ')}</p>
              </div>
              <div className="journey-art">
                <div className="journey-art-background" />
                <div className="journey-glass">
                  <div className="glass-card-heading">
                    <Icon name={icons[index]} size={18} />
                    <span>{stage.title}</span>
                    <span className="ellipsis">···</span>
                  </div>
                  <div className="journey-visual-metric">
                    {index === 0 ? '1,284' : index === 1 ? '88%' : '71'}
                    <small>
                      {index === 0
                        ? 'Appointments filled'
                        : index === 1
                          ? 'Checked in'
                          : 'Patient NPS'}
                    </small>
                  </div>
                  <div className="journey-tasks">
                    {stage.tasks.map(([title, detail, status]) => (
                      <div key={title}>
                        <span>
                          {title}
                          <small>{detail}</small>
                        </span>
                        <em>{status}</em>
                      </div>
                    ))}
                  </div>
                  <span className="sample-label">Illustrative sample</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
