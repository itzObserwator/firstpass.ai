'use client';

import { useMotionPreference } from '@/hooks/use-motion-preference';

import { useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { dashboard } from '@/content/firstpass';
import { Feed } from '@/components/shared/feed';
import { Icon, type IconName } from '@/components/shared/icon';

gsap.registerPlugin(useGSAP);
const navIcons: IconName[] = [
  'dashboard',
  'people',
  'activity',
  'calendar',
  'payment',
  'star',
];
const chartHeights = Array.from(
  { length: 90 },
  (_, i) => 20 + Math.sin(i / 16) * 22 + Math.min(i, 45) * 0.63 + (i > 56 ? 10 : 0),
);

function Count({ value }: { value: string }) {
  return (
    <span className="dashboard-count" data-value={value} aria-label={value}>
      {value}
    </span>
  );
}

/** Source-only illustrative metrics; the reference's dominant metric + chart layout. */
export function Dashboard() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useGSAP(
    () => {
      const counts = gsap.utils.toArray<HTMLElement>('.dashboard-count', root.current);
      if (reduced) {
        counts.forEach((element) => {
          element.textContent = element.dataset.value!;
        });
        return;
      }
      counts.forEach((element, i) => {
        const final = element.dataset.value!;
        const target = Number(final.replace(/[^0-9.]/g, ''));
        const decimalPlaces = final.includes('.') ? 1 : 0;
        const state = { value: target * 0.965 };
        const format = () => {
          element.textContent = `${final.startsWith('$') ? '$' : ''}${state.value.toLocaleString('en-US', { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces })}${final.endsWith('%') ? '%' : final.endsWith('k') ? 'k' : ''}`;
        };
        format();
        gsap.to(state, {
          value: target,
          delay: 0.25 + i * 0.08,
          duration: 2.9,
          ease: 'power2.out',
          onUpdate: format,
          onComplete: () => {
            element.textContent = final;
          },
        });
      });
      gsap.fromTo(
        '.glass-metric',
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          delay: 0.25,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
      gsap.fromTo(
        '.dashboard-chart-column',
        { scaleY: 0.02, opacity: 0 },
        {
          scaleY: 1,
          opacity: 1,
          duration: 1.65,
          stagger: 0.009,
          delay: 0.65,
          ease: 'power2.out',
        },
      );
      gsap.fromTo(
        '.glass-funnel-track i',
        { scaleX: 0 },
        { scaleX: 1, duration: 1.4, stagger: 0.09, delay: 1.2, ease: 'power2.out' },
      );
      gsap.fromTo(
        '.glass-activity li',
        { y: 7, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.13, delay: 1.3 },
      );
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      className="dashboard dashboard-glass"
      aria-label="Firstpass platform preview"
    >
      <aside className="glass-sidebar">
        <img
          className="glass-wordmark"
          src="/images/firstpass-logo.svg"
          alt="firstpass ai"
          width="130"
          height="29"
        />
        <img
          className="glass-mark"
          src="/images/firstpass-mark.svg"
          alt="firstpass ai"
          width="29"
          height="29"
        />
        <div className="glass-nav">
          {dashboard.nav.map((item, i) => (
            <div key={item} className={i === 0 ? 'is-current' : ''}>
              <Icon name={navIcons[i]} size={16} />
              <span>{item}</span>
              {i === 0 && <span className="glass-nav-dot" />}
            </div>
          ))}
        </div>
        <div className="glass-sidebar-footer">
          <span className="glass-shield">
            <Icon name="shield" size={17} />
          </span>
          <span>Enterprise ready</span>
          <span className="glass-status-dot" />
        </div>
      </aside>
      <div className="glass-main">
        <div className="glass-toolbar">
          <div className="glass-heading">
            <span className="glass-network-icon">
              <Icon name="workflow" size={18} />
            </span>
            <b>{dashboard.title}</b>
          </div>
          <span className="glass-period">
            <Icon name="calendar" size={13} />
            {dashboard.period}
          </span>
        </div>
        <div className="glass-metrics">
          {dashboard.metrics.map(([label, value, change], index) => (
            <div className={`glass-metric ${index === 0 ? 'is-featured' : ''}`} key={label}>
              <div className="glass-metric-top">
                <span className="glass-metric-icon">
                  <Icon
                    name={(['calendar', 'file', 'payment', 'heart'] as IconName[])[index]}
                    size={15}
                  />
                </span>
                <Icon name="growth" size={12} className="glass-metric-arrow" />
              </div>
              <small>{label}</small>
              <div className="glass-metric-value">
                <strong>
                  <Count value={value} />
                </strong>
              </div>
              <span className="glass-change">
                <Icon name="growth" size={10} />
                {change}
              </span>
              {index === 0 && (
                <div className="glass-orbits" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="glass-analysis">
          <div className="glass-chart-panel">
            <div className="glass-panel-heading">
              <div>
                <span className="glass-label-dot" />
                <b>Patient journey · today</b>
              </div>
              <span className="glass-chart-total">1,284 visits</span>
            </div>
            <div className="glass-chart-plot" aria-hidden="true">
              <div className="glass-chart-grid">
                <i />
                <i />
                <i />
              </div>
              <div className="glass-chart-bars">
                {chartHeights.map((height, i) => (
                  <i
                    className={`dashboard-chart-column ${i > 55 ? 'is-highlighted' : ''}`}
                    key={i}
                    style={{ height: `${height * 1.15}%`, '--bar-index': i } as CSSProperties}
                  />
                ))}
              </div>
              <span className="glass-chart-marker">
                +6.2%
                <span />
              </span>
            </div>
            <div className="glass-chart-caption">
              <span>Patient journey · today</span>
              <span className="glass-legend">
                <i />
                Appointments filled
              </span>
            </div>
          </div>
          <div className="glass-journey-panel">
            <div className="glass-panel-heading">
              <b>Patient journey · today</b>
              <Icon name="workflow" size={13} />
            </div>
            {dashboard.journey.map(([title, value]) => (
              <div className="glass-funnel-row" key={title}>
                <div>
                  <span>{title}</span>
                  <b>{value}%</b>
                </div>
                <div className="glass-funnel-track">
                  <i style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-activity">
          <div className="glass-panel-heading">
            <b>Agent activity</b>
            <span className="glass-live">
              <i />
              Live
            </span>
          </div>
          <Feed items={dashboard.feed} />
        </div>
        <span className="sample-disclosure sr-only">Illustrative sample</span>
      </div>
    </div>
  );
}
