'use client';

import { useState } from 'react';
import { Tabs } from 'radix-ui';
import dynamic from 'next/dynamic';
const IntelligenceNetwork = dynamic(
  () => import('@/components/visuals/intelligence-network'),
  { ssr: false },
);
import { agents, pillars, solutions, journey, site, trust } from '@/content/firstpass';
import { type PageDefinition, capabilityAgents } from '@/content/site-pages';
import { Dashboard } from '@/components/visuals/dashboard';
import { Icon } from '@/components/shared/icon';

const bars = Array.from({ length: 36 }, (_, i) => 25 + Math.sin(i / 5) * 14 + i * 1.4);

/** The homepage's product-on-landscape composition, with page-specific source data. */
export function PageScene({ page }: { page: PageDefinition }) {
  const [selected, setSelected] = useState(0);
  if (page.kind === 'platform' || page.path === '/platform-overview')
    return (
      <div className="page-landscape page-landscape-dashboard">
        <div className="subpage-art-parallax">
          <div className="subpage-art-enter">
            <Dashboard />
          </div>
        </div>
        <span className="sample-disclosure sr-only">Illustrative sample</span>
        <img
          className="subpage-foreground-rocks"
          src="/images/moss-rocks.webp"
          alt=""
          width="2172"
          height="724"
        />
      </div>
    );
  if (page.path.startsWith('/platform-architecture'))
    return (
      <div className="page-landscape page-landscape-network">
        <IntelligenceNetwork />
      </div>
    );
  const product = ['agent', 'agents', 'capability'].includes(page.kind);
  if (product) {
    const agentIndex =
      page.kind === 'agent'
        ? page.index!
        : page.kind === 'capability'
          ? capabilityAgents[page.index!][0]
          : selected;
    const agent = agents[agentIndex];
    if (agent.metrics.length === 0)
      return (
        <div className="page-landscape page-landscape-conversation">
          <img
            className="scene-branch"
            src="/images/bare-branch-v2.webp"
            alt=""
            width="2172"
            height="724"
          />
          <div className="subpage-art-parallax">
            <div className="subpage-art-enter scene-chat-panel">
              <div className="scene-chat-heading">
                <span className="scene-icon">
                  <Icon name="message" size={20} />
                </span>
                <div>
                  <span>{agent.subtitle}</span>
                  <small>{agent.status}</small>
                </div>
              </div>
              <div className="scene-chat-messages">
                {agent.rows.map(([message], i) => (
                  <p key={i} className={i % 2 ? 'is-patient' : ''}>
                    {message}
                  </p>
                ))}
              </div>
              <p className="scene-chat-confirmation">{agent.note}</p>
              <span className="sample-disclosure sr-only">Illustrative sample</span>
            </div>
          </div>
        </div>
      );
    const metrics = agent.metrics;
    const leftMetric = metrics[1] || [agent.rows[0][0], agent.rows[0][2]];
    const rightMetric = metrics[2] || [agent.rows[1][0], agent.rows[1][2]];
    const pillar = page.kind === 'capability' ? pillars[page.index!] : undefined;
    const [metricLabel, metricValue] = pillar
      ? [pillar.metricLabel, pillar.metric]
      : metrics[0];
    return (
      <div className="page-landscape page-landscape-signal">
        {page.kind === 'agents' && (
          <div className="scene-agent-selector" role="group" aria-label="Preview an AI agent">
            {agents.slice(0, 3).map((a, index) => (
              <button
                key={a.name}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                {['Access', 'Eligibility', 'Intake'][index]}
              </button>
            ))}
          </div>
        )}
        <img
          className="scene-branch"
          src="/images/bare-branch-v2.webp"
          alt=""
          width="2172"
          height="724"
        />
        <div className="subpage-art-parallax">
          <div className="subpage-art-enter scene-floating-composition">
            <div className="scene-signal-panel">
              <img
                src="/images/blue-foliage-signal.webp"
                alt=""
                width="1024"
                height="1024"
                fetchPriority="high"
              />
              <div className="scene-panel-heading">
                <Icon name="activity" size={19} />
                <span>{agent.subtitle}</span>
                <span className="scene-info" aria-hidden="true">
                  i
                </span>
              </div>
              <div className="scene-primary-metric">
                <span>{metricLabel}</span>
                <strong className={metricValue.length > 10 ? 'is-text' : ''}>
                  {metricValue}
                </strong>
              </div>
              <div className="scene-signal-bars" aria-hidden="true">
                {bars.map((height, i) => (
                  <i key={i} style={{ height: `${height}%` }} />
                ))}
              </div>
              <span className="sample-disclosure sr-only">Illustrative sample</span>
            </div>
            <div className="scene-floating-metric scene-float-left">
              <span className="scene-icon">
                <Icon name="calendar" size={19} />
              </span>
              <small>{leftMetric[0]}</small>
              <strong>{leftMetric[1]}</strong>
            </div>
            <div className="scene-floating-metric scene-float-right">
              <span className="scene-icon">
                <Icon name="check" size={19} />
              </span>
              <div>
                <small>{rightMetric[0]}</small>
                <strong>{rightMetric[1]}</strong>
              </div>
            </div>
            <div className="scene-event">
              <Icon name="check" size={17} />
              <div>
                <span>{agent.rows[0]?.[0]}</span>
                <small>{agent.rows[0]?.[1]}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (page.kind === 'solution' || page.kind === 'solutions') {
    const feed = solutions[page.index ?? 0].feed;
    return (
      <div className="page-landscape page-landscape-care">
        <img
          className="scene-branch"
          src="/images/bare-branch-v2.webp"
          alt=""
          width="2172"
          height="724"
        />
        <div className="subpage-art-parallax">
          <Tabs.Root
            value={String(selected)}
            onValueChange={(value) => setSelected(Number(value))}
            asChild
          >
            <div className="subpage-art-enter scene-care-panels">
              <Tabs.List aria-label="Preview the care journey" className="scene-care-tabs">
                {journey.stages.map((stage, i) => (
                  <Tabs.Trigger value={String(i)} key={stage.title}>
                    {stage.title}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <div className="scene-care-panel-list">
                {journey.stages.map((stage, i) => (
                  <Tabs.Content value={String(i)} forceMount asChild key={stage.title}>
                    <div className="scene-care-panel">
                      <span>{stage.title}</span>
                      <Icon
                        name={i === 0 ? 'calendar' : i === 1 ? 'activity' : 'heart'}
                        size={24}
                      />
                      <strong>{feed[i]?.[0] || stage.tasks[0][0]}</strong>
                      <p>{feed[i]?.[1] || stage.tasks[0][1]}</p>
                      <small className="sample-disclosure sr-only">Illustrative sample</small>
                    </div>
                  </Tabs.Content>
                ))}
              </div>
            </div>
          </Tabs.Root>
        </div>
      </div>
    );
  }
  if (
    page.kind === 'publication' ||
    ['/pricing', '/resources', '/testimonials'].includes(page.path)
  )
    return null;
  return (
    <div
      className={`page-landscape page-landscape-brand ${page.kind === 'security' ? 'page-landscape-security' : ''}`}
    >
      <div className="subpage-art-parallax">
        <div className="subpage-art-enter scene-brand-capsule">
          <img src="/images/integration-landscape-v1.webp" alt="" width="2172" height="724" />
          <span>
            <img src="/images/firstpass-mark.svg" alt="" width="28" height="39" />
            {site.name}
          </span>
        </div>
      </div>
      {page.kind === 'security' ? (
        <div className="scene-brand-caption">{trust.groups[0].title}</div>
      ) : (
        <div className="scene-brand-caption">
          {journey.stages.map((stage) => (
            <span key={stage.title}>{stage.title}</span>
          ))}
        </div>
      )}
    </div>
  );
}
