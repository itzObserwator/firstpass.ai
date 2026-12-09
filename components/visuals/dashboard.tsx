import { dashboard } from '@/content/firstpass';
import { Feed } from '@/components/shared/feed';
import { Icon, type IconName } from '@/components/shared/icon';

const navIcons: IconName[] = [
  'dashboard',
  'people',
  'activity',
  'calendar',
  'payment',
  'star',
];

/** All numbers and activity below are the existing beta site's illustrative demo. */
export function Dashboard() {
  return (
    <div className="dashboard" aria-label="Firstpass platform preview">
      <aside className="dashboard-sidebar">
        <img src="/images/firstpass-logo.svg" alt="firstpass ai" width="130" height="29" />
        <div className="dashboard-side-links">
          {dashboard.nav.map((item, i) => (
            <div key={item} className={i === 0 ? 'selected' : ''}>
              <Icon name={navIcons[i]} size={16} />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">
          <Icon name="shield" size={17} />
          <span>Enterprise ready</span>
        </div>
      </aside>
      <div className="dashboard-main">
        <div className="dashboard-toolbar">
          <span>
            <span className="avatar">FP</span>
            <b>{dashboard.title}</b>
          </span>
          <span>
            {dashboard.period}
            <Icon name="calendar" size={14} />
          </span>
        </div>
        <div className="dashboard-metrics">
          {dashboard.metrics.map(([label, value, change], index) => (
            <div key={label}>
              <small>{label}</small>
              <strong>
                {value}
                <em>{change}</em>
              </strong>
              <svg viewBox="0 0 180 32" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d={`M0 29 L20 26 L35 ${18 + index} L55 23 L70 16 L88 18 L108 10 L128 14 L150 6 L180 2`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          ))}
        </div>
        <div className="dashboard-panels">
          <div className="dashboard-journey">
            <div className="panel-title">
              <b>Patient journey · today</b>
              <small>1,284 visits</small>
            </div>
            {dashboard.journey.map(([title, value]) => (
              <div className="funnel-row" key={title}>
                <span>{title}</span>
                <div>
                  <i style={{ width: `${value}%` }} />
                </div>
                <b>{value}%</b>
              </div>
            ))}
          </div>
          <div className="dashboard-activity">
            <div className="panel-title">
              <b>Agent activity</b>
              <small>Live</small>
            </div>
            <Feed items={dashboard.feed} />
          </div>
        </div>
        <span className="sample-label">Illustrative sample</span>
      </div>
    </div>
  );
}
