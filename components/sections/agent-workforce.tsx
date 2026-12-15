'use client';

import { useMotionPreference } from '@/hooks/use-motion-preference';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { agents } from '@/content/firstpass';
import { Reveal } from '@/components/animation/reveal';
import { Icon, agentIcons } from '@/components/shared/icon';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

/** Decorative orbital lines: visual identity only, never a chart of invented data. */
function AgentOrbit() {
  return (
    <svg className="workforce-orbit" viewBox="0 0 320 150" fill="none" aria-hidden="true">
      {[24, 40, 58].map((radius) => (
        <ellipse key={radius} cx="160" cy="75" rx={radius * 2.1} ry={radius * 0.52} />
      ))}
      <path d="M22 75H298 M160 13V137" strokeDasharray="2 5" />
      <g className="workforce-orbit-point">
        <circle cx="281" cy="75" r="4" fill="currentColor" />
        <circle cx="160" cy="75" r="4" fill="currentColor" />
      </g>
      <path d="M156 15L160 8L164 15Z" fill="currentColor" />
    </svg>
  );
}

export function AgentWorkforce() {
  const [selected, setSelected] = useState('0');
  const reduced = useMotionPreference();
  return (
    <section className="section agents-section workforce-section" id="agents">
      <div className="section-shell">
        <Reveal className="workforce-heading">
          <span className="workforce-eyebrow">
            <i />
            AI agents · working 24/7
          </span>
          <h2>
            A digital workforce
            <br />
            <span>across the patient lifecycle.</span>
          </h2>
        </Reveal>
        <Tabs
          value={selected}
          onValueChange={setSelected}
          orientation="vertical"
          className="workforce-workspace"
        >
          <div className="workforce-navigation">
            <div className="workforce-navigation-top">
              <span>AI agents</span>
              <span>{String(agents.length).padStart(2, '0')}</span>
            </div>
            <TabsList className="workforce-tab-list" aria-label="AI agents">
              {agents.map((agent, index) => (
                <TabsTrigger className="workforce-tab" value={String(index)} key={agent.name}>
                  {selected === String(index) && (
                    <motion.span
                      className="workforce-active-surface"
                      layoutId="workforce-selection"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 38 }
                      }
                    />
                  )}
                  <span className="workforce-tab-icon">
                    <Icon name={agentIcons[index]} size={19} />
                  </span>
                  <span className="workforce-tab-copy">
                    <b>{agent.name}</b>
                    <small>{agent.category}</small>
                  </span>
                  <span className="workforce-tab-arrow">
                    <Icon name="down" size={14} />
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <div className="workforce-stage">
            <div className="workforce-stage-halo" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              {agents.map(
                (agent, index) =>
                  selected === String(index) && (
                    <TabsContent value={String(index)} key={agent.name} forceMount asChild>
                      <motion.div
                        className="workforce-panel"
                        initial={reduced ? false : { opacity: 0, y: 10, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={reduced ? undefined : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="workforce-panel-bar">
                          <span className="workforce-panel-context">
                            <Icon name={agentIcons[index]} size={17} />
                            {agent.category}
                          </span>
                          <span className="workforce-status">
                            <i />
                            {agent.status}
                          </span>
                        </div>
                        <div className="workforce-panel-heading">
                          <h3>{agent.name}</h3>
                          <p>{agent.description}</p>
                        </div>
                        {agent.metrics.length > 0 && (
                          <div
                            className={`workforce-metrics ${agent.metrics.length === 1 ? 'workforce-metrics-single' : ''}`}
                          >
                            {agent.metrics.map(([label, value], metricIndex) => (
                              <div
                                className={`workforce-metric ${metricIndex === 0 ? 'workforce-metric-primary' : ''}`}
                                key={label}
                              >
                                <small>{label}</small>
                                {metricIndex === 0 && <AgentOrbit />}
                                <strong
                                  className={value.length > 6 ? 'workforce-value-text' : ''}
                                >
                                  {value}
                                </strong>
                                {metricIndex === 0 && (
                                  <span className="workforce-metric-caption">
                                    {agent.subtitle}
                                  </span>
                                )}
                                {metricIndex > 0 && (
                                  <Icon
                                    name={metricIndex === 1 ? 'activity' : agentIcons[index]}
                                    size={20}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="workforce-workflow-header">
                          <span>{agent.subtitle}</span>
                          <Icon name={index === 3 ? 'message' : 'workflow'} size={17} />
                        </div>
                        <div className={index === 3 ? 'workforce-chat' : 'workforce-rows'}>
                          {agent.rows.map(([title, detail, status], rowIndex) => (
                            <motion.div
                              className={`workforce-row ${index === 3 && rowIndex % 2 ? 'workforce-is-reply' : ''}`}
                              key={title}
                              initial={reduced ? false : { opacity: 0, y: 7 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: reduced ? 0 : 0.08 + rowIndex * 0.06,
                              }}
                            >
                              {index !== 3 && (
                                <span className="workforce-row-icon">
                                  <Icon
                                    name={
                                      [
                                        'Filled',
                                        'Done',
                                        'Signed',
                                        'Captured',
                                        'Paid',
                                        'Posted',
                                        'Covered',
                                      ].includes(status)
                                        ? 'check'
                                        : rowIndex === 0
                                          ? agentIcons[index]
                                          : 'workflow'
                                    }
                                    size={17}
                                  />
                                </span>
                              )}
                              <span className="workforce-row-copy">
                                {title}
                                {detail && <small>{detail}</small>}
                              </span>
                              {status && <em>{status}</em>}
                            </motion.div>
                          ))}
                        </div>
                        {'note' in agent && agent.note && (
                          <p className="workforce-note">{agent.note}</p>
                        )}
                        <div className="workforce-panel-footer">
                          <span className="sample-disclosure sr-only">
                            Illustrative sample
                          </span>
                          <a
                            href={`https://firstpass.ai/beta/${agent.path}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View agent
                            <Icon name="plus" size={14} />
                          </a>
                        </div>
                      </motion.div>
                    </TabsContent>
                  ),
              )}
            </AnimatePresence>
          </div>
        </Tabs>
      </div>
    </section>
  );
}
