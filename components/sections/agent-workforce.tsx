'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { agents } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Icon, agentIcons } from '@/components/shared/icon';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function AgentWorkforce() {
  const [selected, setSelected] = useState('0');
  const reduced = useReducedMotion();
  return (
    <section className="section agents-section" id="agents">
      <div className="section-shell">
        <SectionHeading
          label="AI agents · working 24/7"
          title="A digital workforce across the patient lifecycle."
        />
        <Tabs
          value={selected}
          onValueChange={setSelected}
          orientation="vertical"
          className="agent-tabs"
        >
          <TabsList className="agent-tab-list" aria-label="AI agents">
            {agents.map((agent, index) => (
              <TabsTrigger className="agent-tab" value={String(index)} key={agent.name}>
                <span className="agent-tab-top">
                  <Icon name={agentIcons[index]} size={19} />
                  <b>{agent.name}</b>
                  <span>{agent.category}</span>
                  <Icon name="plus" size={14} />
                </span>
                <span className="agent-tab-description">{agent.description}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="agent-stage">
            <div className="agent-stage-glow" />
            <AnimatePresence mode="wait">
              {agents.map(
                (agent, index) =>
                  selected === String(index) && (
                    <TabsContent value={String(index)} key={agent.name} forceMount asChild>
                      <motion.div
                        className="agent-preview"
                        initial={reduced ? false : { opacity: 0, y: 14, filter: 'blur(5px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={reduced ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.28 }}
                      >
                        <div className="agent-preview-top">
                          <span className="agent-preview-icon">
                            <Icon name={agentIcons[index]} size={24} />
                          </span>
                          <span className="status-pill">{agent.status}</span>
                        </div>
                        <h3>{agent.name}</h3>
                        <p className="agent-preview-subtitle">{agent.subtitle}</p>
                        {agent.metrics.length > 0 && (
                          <div className="agent-metrics">
                            {agent.metrics.map(([label, value]) => (
                              <div key={label}>
                                <small>{label}</small>
                                <strong>{value}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className={index === 3 ? 'agent-chat' : 'agent-rows'}>
                          {agent.rows.map(([title, detail, status], rowIndex) => (
                            <div
                              key={title}
                              className={index === 3 && rowIndex % 2 ? 'is-reply' : ''}
                            >
                              <span>
                                {title}
                                {detail && <small>{detail}</small>}
                              </span>
                              {status && <em>{status}</em>}
                            </div>
                          ))}
                        </div>
                        {'note' in agent && agent.note && (
                          <p className="agent-chat-note">{agent.note}</p>
                        )}
                        <div className="agent-preview-footer">
                          <span className="sample-label">Illustrative sample</span>
                          <a
                            href={`https://firstpass.ai/beta/${agent.path}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View agent
                            <Icon name="plus" size={12} />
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
