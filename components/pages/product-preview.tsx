'use client';
import { useState } from 'react';
import {
  agents,
  dashboard,
  pillars,
  solutions,
  trust,
  journey,
  site,
} from '@/content/firstpass';
import { type PageDefinition } from '@/content/site-pages';
import { Icon } from '@/components/shared/icon';

export function ProductPreview({ page }: { page: PageDefinition }) {
  const [selected, setSelected] = useState(0);
  const agent =
    page.kind === 'agent'
      ? agents[page.index!]
      : page.kind === 'agents'
        ? agents[selected]
        : undefined;
  const capability = page.kind === 'capability' ? pillars[page.index!] : undefined;
  const solution = page.kind === 'solution' ? solutions[page.index!] : undefined;
  const corporate = ['about', 'contact', 'demo'].includes(page.kind);
  const security = page.kind === 'security';
  const metrics = agent
    ? agent.metrics
    : capability
      ? [[capability.metricLabel, capability.metric]]
      : security || corporate
        ? []
        : dashboard.metrics.slice(0, 3).map(([label, value]) => [label, value]);
  const rows = agent
    ? agent.rows
    : solution
      ? solution.feed.map(([label, text, time]) => [label, text, time])
      : capability
        ? capability.agents.map((name) => [name, '', 'Agent'])
        : dashboard.feed.slice(0, 3);
  return (
    <div
      className={`product-preview ${corporate ? 'preview-corporate' : ''}`}
      aria-label={
        agent ? `${agent.name} illustrative preview` : 'Firstpass illustrative product preview'
      }
    >
      <div className="preview-toolbar">
        <span className="preview-brand">
          <img src="/images/firstpass-mark.svg" alt="" width="15" height="21" />
          {site.name}
        </span>
        <span className={agent?.status ? 'preview-status' : 'sample-disclosure sr-only'}>
          <i />
          {agent?.status || 'Illustrative sample'}
        </span>
      </div>
      {page.kind === 'agents' && (
        <div className="preview-switcher" role="group" aria-label="Preview an AI agent">
          {agents.slice(0, 3).map((a, index) => (
            <button
              key={a.name}
              onClick={() => setSelected(index)}
              aria-pressed={selected === index}
            >
              {a.category === 'Access'
                ? ['Access', 'Eligibility', 'Intake'][index]
                : a.category}
            </button>
          ))}
        </div>
      )}
      <div className="preview-title">
        {agent?.subtitle ||
          capability?.title ||
          solution?.title ||
          (security ? trust.groups[0].title : corporate ? site.hero.title : dashboard.title)}
      </div>
      {metrics.length > 0 && (
        <dl
          className={`preview-metrics ${metrics.length === 1 ? 'preview-metrics-single' : ''}`}
        >
          {metrics.slice(0, 3).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className={value.length > 10 ? 'preview-value-long' : ''}>
                {value.replace(/^✓\s*/, '')}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {corporate ? (
        <div className="preview-care-path">
          {journey.stages.map((stage, index) => (
            <div key={stage.title}>
              <span>0{index + 1}</span>
              <strong>{stage.title}</strong>
              <small>{stage.categories.join(' · ')}</small>
            </div>
          ))}
        </div>
      ) : security ? (
        <div className="preview-security-topics">
          {trust.groups[0].items.map((item) => (
            <div key={item}>
              <Icon name="shield" size={17} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      ) : (
        <>
          {!agent && !solution && (
            <svg
              className="preview-orbit"
              viewBox="0 0 350 100"
              aria-hidden="true"
              fill="none"
            >
              <ellipse cx="175" cy="50" rx="135" ry="32" />
              <ellipse cx="175" cy="50" rx="90" ry="32" transform="rotate(-15 175 50)" />
              <path d="M25 50h300" strokeDasharray="2 6" />
              <circle cx="175" cy="50" r="5" fill="currentColor" />
            </svg>
          )}
          <div className={`preview-rows ${agent?.metrics.length === 0 ? 'preview-chat' : ''}`}>
            {rows.slice(0, 3).map(([title, detail, status], index) => (
              <div key={`${title}-${index}`}>
                <span className="preview-row-icon">
                  <Icon
                    name={index === 0 ? 'calendar' : index === 1 ? 'check' : 'activity'}
                    size={13}
                  />
                </span>
                <div>
                  <strong>{title}</strong>
                  {detail && <p>{detail}</p>}
                </div>
                {status && <small>{status}</small>}
              </div>
            ))}
          </div>
        </>
      )}
      <span className="sample-disclosure sr-only">Illustrative sample</span>
    </div>
  );
}
