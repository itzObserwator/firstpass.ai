import { agents, dashboard, journey } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';

const percent = (name: string) => dashboard.journey.find(([label]) => label === name)!;
const preparation = dashboard.journey.slice(0, 3);
const access = agents.find(({ name }) => name === 'Patient Access Agent')!;
const experience = agents.find(({ name }) => name === 'Experience Agent')!;

function SmallMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="journey-small-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

/** Source-backed snapshot charts: a funnel, completion panel and feedback network. */
export function JourneyMetrics({ stage }: { stage: number }) {
  if (stage === 0)
    return (
      <div className="journey-metrics journey-overview">
        <div className="journey-metric-strip">
          <SmallMetric label={dashboard.metrics[0][0]} value={dashboard.metrics[0][1]} />
          {access.metrics
            .filter(([label]) => label !== 'Avg. time to fill')
            .map(([label, value]) => (
              <SmallMetric label={label} value={value} key={label} />
            ))}
        </div>
        <div
          className="journey-preparation-chart"
          role="group"
          aria-label="Patient preparation completion"
        >
          {preparation.map(([label, value]) => (
            <div className="journey-preparation-step" key={label}>
              <div className="journey-preparation-track">
                <div
                  style={
                    { height: `${value}%`, '--completion': `${value}%` } as React.CSSProperties
                  }
                />
                <span className="journey-chart-dot" style={{ bottom: `${value}%` }} />
              </div>
              <strong>{value}%</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  if (stage === 1)
    return (
      <div className="journey-metrics journey-completion">
        <div className="journey-completion-value">
          <strong>
            {percent('Checked in')[1]}
            <span>%</span>
          </strong>
          <Icon name="check" size={24} />
        </div>
        <p>{journey.stages[1].tasks[0][1]}</p>
        <div
          className="journey-completion-rail"
          role="img"
          aria-label={`Checked in: ${percent('Checked in')[1]}%`}
        >
          <span style={{ width: `${percent('Checked in')[1]}%` }} />
        </div>
        <div className="journey-metric-strip">
          <SmallMetric
            label={percent('Intake complete')[0]}
            value={`${percent('Intake complete')[1]}%`}
          />
          <SmallMetric label={percent('Paid')[0]} value={`${percent('Paid')[1]}%`} />
        </div>
      </div>
    );
  return (
    <div className="journey-metrics journey-feedback">
      <div className="journey-feedback-value">
        <strong>{experience.metrics[0][1]}</strong>
        <span>{experience.metrics[0][0]}</span>
      </div>
      <div className="journey-feedback-network" aria-hidden="true">
        <svg viewBox="0 0 280 90" fill="none">
          <ellipse
            cx="140"
            cy="45"
            rx="99"
            ry="28"
            stroke="currentColor"
            strokeDasharray="2 4"
          />
          <path
            d="M41 45h198M140 17v56M70 25l140 40M70 65l140-40"
            stroke="currentColor"
            opacity=".35"
          />
          {[
            [41, 45],
            [70, 25],
            [70, 65],
            [140, 17],
            [140, 73],
            [210, 25],
            [210, 65],
            [239, 45],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" fill="currentColor" />
          ))}
        </svg>
        <span>
          <Icon name="heart" size={23} />
        </span>
      </div>
      <div className="journey-metric-strip">
        {experience.metrics.slice(1).map(([label, value]) => (
          <SmallMetric label={label} value={value} key={label} />
        ))}
      </div>
    </div>
  );
}
