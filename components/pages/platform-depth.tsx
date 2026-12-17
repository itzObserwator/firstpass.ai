import type { ReactNode } from 'react';
import { demoTopicHref, agentDemoHref } from '@/content/demo-form';
import {
  platformDepth,
  type PublishedFeature,
  type PublishedAgent,
} from '@/content/platform-depth';

const moduleDemos = new Map([
  ['journey-intelligence', demoTopicHref('journey')],
  ['patient-experience', demoTopicHref('feedback')],
  ['engagement-workflows', demoTopicHref('engagement')],
  ['ai-agents', demoTopicHref('agents')],
  ['integrations', demoTopicHref('integrations')],
  ['analytics', demoTopicHref('analytics')],
]);

function SourceLink({
  href,
  children = 'Published overview',
}: {
  href: string;
  children?: ReactNode;
}) {
  return (
    <a className="depth-source-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}
export function PublishedFeatures({ features }: { features: PublishedFeature[] }) {
  return (
    <dl className="depth-features">
      {features.map((feature) => (
        <div key={feature.title.text}>
          <dt>{feature.title.text}</dt>
          <dd>{feature.description.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PlatformSections() {
  return (
    <nav
      className="essential-shell platform-sections"
      aria-label="Platform sections"
      id="platform-sections"
      tabIndex={-1}
    >
      <a href="#capabilities">Capabilities</a>
      <a href="#platform-architecture">Modules</a>
      <a href="#agents">AI agents</a>
      <a href="#integration-flow">Integrations</a>
      <a href="#platform-security">Security</a>
      <a href="#comparison">Comparison</a>
    </nav>
  );
}

export function PlatformIntroduction() {
  const { overview, audiences } = platformDepth;
  return (
    <>
      <section className="exp-section platform-depth" id="platform-overview">
        <div className="essential-shell depth-introduction" data-exp-reveal="">
          <h2>{overview.title.text}</h2>
          <div>
            {overview.paragraphs.map((p) => (
              <p key={p.source}>{p.text}</p>
            ))}
            <SourceLink href={overview.sourceUrl} />
          </div>
        </div>
      </section>
      <section className="exp-section platform-depth depth-audiences" id="audiences">
        <div className="essential-shell">
          <div className="exp-heading" data-exp-reveal="">
            <h2>{audiences.title.text}</h2>
            <p>{audiences.description.text}</p>
          </div>
          <div className="depth-audience-grid">
            {audiences.cards.map((card) => (
              <article key={card.title.text} data-exp-reveal="">
                <h3>{card.title.text}</h3>
                <p>{card.description.text.replace('partner.Spend', 'partner. Spend')}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function PlatformArchitecture() {
  const { architecture, communications } = platformDepth;
  return (
    <section
      className="exp-section platform-depth depth-architecture"
      id="platform-architecture"
    >
      <div className="essential-shell">
        <div className="exp-heading" data-exp-reveal="">
          <h2>{architecture.title.text}</h2>
          <p>{architecture.description.text}</p>
        </div>
        <div className="depth-data-fabric" data-exp-reveal="">
          <img src="/images/firstpass-mark.svg" width="34" height="42" alt="" />
          <p>{architecture.sharedData.text}</p>
        </div>
        <div className="depth-module-grid">
          {architecture.modules.map((module, i) => (
            <article
              className="depth-module"
              id={`module-${module.id}`}
              key={module.id}
              data-exp-reveal=""
            >
              <span className="depth-number" aria-hidden="true">
                0{i + 1}
              </span>
              <h3>{module.title.text}</h3>
              <p>{module.description.text}</p>
              <details className="depth-disclosure">
                <summary>Explore {module.title.text}</summary>
                <div className="depth-disclosure-body">
                  {module.features.length > 0 && (
                    <PublishedFeatures features={module.features} />
                  )}
                  {module.workflow.length > 0 && (
                    <div
                      className="depth-table-scroll"
                      role="region"
                      aria-label="Automated journey workflow"
                      tabIndex={0}
                    >
                      <table className="depth-workflow-table" role="table">
                        <caption>Automated Journey Workflow</caption>
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">
                              Trigger
                            </th>
                            <th scope="col" role="columnheader">
                              Action
                            </th>
                            <th scope="col" role="columnheader">
                              Channel
                            </th>
                            <th scope="col" role="columnheader">
                              Timing
                            </th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          {module.workflow.map((step) => (
                            <tr key={step.trigger.text} role="row">
                              <th scope="row" role="rowheader">
                                <span className="depth-cell-label" aria-hidden="true">
                                  Trigger
                                </span>
                                {step.trigger.text}
                              </th>
                              <td role="cell">
                                <span className="depth-cell-label" aria-hidden="true">
                                  Action
                                </span>
                                {step.action.text}
                              </td>
                              <td role="cell">
                                <span className="depth-cell-label" aria-hidden="true">
                                  Channel
                                </span>
                                {step.channel.text}
                              </td>
                              <td role="cell">
                                <span className="depth-cell-label" aria-hidden="true">
                                  Timing
                                </span>
                                {step.timing.text}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {module.items.length > 0 && (
                    <ul className="depth-list">
                      {module.items.map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                    </ul>
                  )}
                  {module.id === 'integrations' && (
                    <a className="depth-source-link" href="#integration-flow">
                      See the data flow and connector directory ↓
                    </a>
                  )}
                  <div className="depth-actions">
                    <a
                      className="depth-demo-link"
                      aria-label={`Request a demo of ${module.title.text}`}
                      href={moduleDemos.get(module.id) ?? '/demo'}
                    >
                      Request a demo <span aria-hidden="true">→</span>
                    </a>
                    <SourceLink href={module.sourceUrl}>Published module detail</SourceLink>
                  </div>
                </div>
              </details>
            </article>
          ))}
        </div>
        <div className="depth-channels" id="communication-channels" data-exp-reveal="">
          <h3>{communications.title.text}</h3>
          <p>{communications.description.text}</p>
          <ul>
            {communications.channels.map((channel) => (
              <li key={channel.text}>{channel.text}</li>
            ))}
          </ul>
          <SourceLink href={communications.sourceUrl}>Published channel overview</SourceLink>
        </div>
        <div className="depth-terminology" data-exp-reveal="">
          <h3>Architecture and operational agents</h3>
          <p>
            The six modules describe the platform architecture. The eight operational agents
            below describe workflows across the patient lifecycle. Explore the technical
            modules for the shared intelligence layer, and the agents for their capabilities,
            workflow steps and handoffs.
          </p>
          <div>
            <SourceLink href={architecture.sourceUrl}>Technical modules</SourceLink>
            <SourceLink href="https://firstpass.ai/beta/#agents">
              Operational agents
            </SourceLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AgentDetail({
  agent,
  onRelatedSelect,
}: {
  agent: PublishedAgent;
  onRelatedSelect?: (href: string) => void;
}) {
  return (
    <details className="depth-disclosure depth-agent-details" id={agent.id}>
      <summary>Capabilities and workflow</summary>
      <div className="depth-disclosure-body">
        <h4>Capabilities</h4>
        <PublishedFeatures features={agent.capabilities} />
        <h4>How it works</h4>
        <ol className="depth-agent-workflow">
          {agent.workflow.map((step) => (
            <li key={step.title.text}>
              <strong>{step.title.text}</strong>
              <p>{step.description.text}</p>
            </li>
          ))}
        </ol>
        <h4>Works best alongside</h4>
        <ul className="depth-related-agents">
          {agent.related.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={
                  onRelatedSelect
                    ? (event) => {
                        // Keep the page-wide smooth-scroll handler off these tab links.
                        event.stopPropagation();
                        if (
                          event.defaultPrevented ||
                          event.button !== 0 ||
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey
                        )
                          return;
                        event.preventDefault();
                        onRelatedSelect(item.href);
                      }
                    : undefined
                }
              >
                {item.title.text}
              </a>
            </li>
          ))}
        </ul>
        <div className="depth-actions">
          <a className="depth-demo-link" href={agentDemoHref(agent.id)}>
            Request an AI agent demo <span aria-hidden="true">→</span>
          </a>
          <SourceLink href={agent.sourceUrl}>Published agent detail</SourceLink>
        </div>
      </div>
    </details>
  );
}

export function PlatformConnectivity() {
  const { integrations, security } = platformDepth;
  return (
    <>
      <section className="exp-section platform-depth depth-connectivity" id="integration-flow">
        <div className="essential-shell">
          <div className="exp-heading" data-exp-reveal="">
            <h2>{integrations.title.text}</h2>
          </div>
          <ol className="depth-flow">
            {integrations.steps.map((step, i) => (
              <li key={step.title.text} data-exp-reveal="">
                <span aria-hidden="true">0{i + 1}</span>
                <h3>{step.title.text}</h3>
                <p>{step.description.text}</p>
              </li>
            ))}
          </ol>
          <details className="depth-disclosure depth-directory" id="integration-directory">
            <summary>{integrations.directoryTitle.text}</summary>
            <div className="depth-disclosure-body depth-directory-grid">
              {integrations.directory.map((group) => (
                <section key={group.title.text}>
                  <h3>{group.title.text}</h3>
                  <ul className="depth-list">
                    {group.items.map((item) => (
                      <li key={item.text}>{item.text}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </details>
          <div className="depth-actions">
            <a className="depth-demo-link" href={demoTopicHref('integrations')}>
              Request an integration assessment <span aria-hidden="true">→</span>
            </a>
            <SourceLink href={integrations.sourceUrl}>
              Published integration directory
            </SourceLink>
          </div>
        </div>
      </section>
      <section className="exp-section platform-depth" id="platform-security">
        <div className="essential-shell">
          <div className="exp-heading" data-exp-reveal="">
            <h2>Published security and BAA information</h2>
          </div>
          <div className="depth-security-overview" data-exp-reveal="">
            <PublishedFeatures features={security.features} />
          </div>
          <details className="depth-disclosure">
            <summary>Technical safeguards and Business Associate Agreement</summary>
            <div className="depth-disclosure-body depth-policy-copy">
              <ul className="depth-list">
                {security.controls.map((item) => (
                  <li key={item.text}>{item.text}</li>
                ))}
              </ul>
              <h3>{security.baaTitle.text}</h3>
              {security.baa.map((p) => (
                <p key={p.index}>{p.text}</p>
              ))}
              <SourceLink href={security.sourceUrl}>
                Read the published HIPAA policy
              </SourceLink>
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
