import { ContactFooter } from '@/components/sections/contact-footer';
import { ExperienceMotion } from './experience-motion';
import { DemoRequestPage } from './demo-request-page';
import {
  PlatformIntroduction,
  PlatformArchitecture,
  PlatformConnectivity,
  PlatformSections,
} from './platform-depth';
import { StoriesContext } from './stories-context';
import {
  PlatformCover,
  CapabilitySequence,
  JourneySequence,
  AgentConstellation,
  ConnectedGroups,
  StoryCover,
  StorySequence,
} from './experience-visuals';
import { ScrollProvider } from '@/components/animation/scroll-provider';
import { Reveal } from '@/components/animation/reveal';
import { SiteHeader } from '@/components/sections/site-header';
import { BrandFooter } from '@/components/shared/brand-footer';
import { Icon } from '@/components/shared/icon';
import { type PageDefinition, demoDestination } from '@/content/site-pages';
import { privacyDestination } from '@/content/navigation';
import { platformDepth } from '@/content/platform-depth';
import {
  essentialPages,
  productionCopyright,
  type EssentialPage,
  type EssentialSection,
} from '@/content/essential-pages';

function Title({ title }: { title: string }) {
  const sentence = title.indexOf('. ');
  const words = title.split(' ');
  const cut =
    sentence > 0
      ? sentence + 1
      : words.slice(0, Math.ceil(words.length * 0.46)).join(' ').length;

  return (
    <>
      <span className="essential-title-muted">{title.slice(0, cut)}</span>{' '}
      <span>{title.slice(cut).trim()}</span>
    </>
  );
}
function CopyBlocks({ section }: { section: EssentialSection }) {
  const blocks = section.blocks || [];
  if (blocks[0]?.tag === 'TH') {
    const rows = [];
    for (let i = 3; i < blocks.length; i += 3) rows.push(blocks.slice(i, i + 3));
    return (
      <div className="essential-comparison-scroll">
        <table className="essential-comparison paired-comparison" role="table">
          <caption className="sr-only">{section.heading?.text}</caption>
          <thead role="rowgroup">
            <tr role="row">
              {blocks.slice(0, 3).map((b, i) => (
                <th role="columnheader" scope="col" key={i}>
                  {b.text}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row, i) => (
              <tr role="row" key={i}>
                {row.map((b, j) =>
                  j === 0 ? (
                    <th role="rowheader" scope="row" key={j}>
                      {b.text}
                    </th>
                  ) : (
                    <td role="cell" key={j}>
                      <span className="comparison-label" aria-hidden="true">
                        {blocks[j].text}
                      </span>
                      {b.text}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  const groups: (typeof blocks)[] = [];
  for (const block of blocks) {
    if (block.tag === 'LI' && groups.at(-1)?.[0].tag === 'LI') groups.at(-1)!.push(block);
    else groups.push([block]);
  }
  return (
    <div className="essential-copy">
      {groups.map((group, i) =>
        group[0].tag === 'LI' ? (
          <ul key={i}>
            {group.map((b, j) => (
              <li key={j}>{b.text}</li>
            ))}
          </ul>
        ) : ['H2', 'H3', 'H4'].includes(group[0].tag) ? (
          <h3 key={i}>{group[0].text}</h3>
        ) : (
          <p key={i}>{group[0].text}</p>
        ),
      )}
    </div>
  );
}
function PageSection({
  section,
  page,
  index,
}: {
  section: EssentialSection;
  page: EssentialPage;
  index: number;
}) {
  const content = (
    <>
      {section.cards && (
        <div className="essential-grid">
          {section.cards.map((card, i) => (
            <article className="essential-card" key={card.title.text}>
              <span className="essential-card-number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{card.title.text}</h3>
              {card.description && <p>{card.description.text}</p>}
              {card.features && (
                <dl className="essential-features">
                  {card.features.map((feature, i) => (
                    <div key={i}>
                      <dt>{feature.title.text}</dt>
                      <dd>{feature.description.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {card.items.length > 0 && (
                <ul>
                  {card.items.map((item, j) => (
                    <li key={j}>{item.text}</li>
                  ))}
                </ul>
              )}
              {card.href && (
                <a
                  className="essential-text-link"
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read more
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </article>
          ))}
        </div>
      )}
      {section.detail && (
        <details className="essential-details">
          <summary>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {section.detailLabel}
          </summary>
          <div className="essential-details-body">
            {section.detail.map((block, i) => {
              const heading =
                block.source === 'analytics'
                  ? block.index === 1
                  : block.text === section.heading?.text ||
                    /^(Live Event Stream|Journey Stitching|Predictive Risk Engine|Temporal Context|Proactive Outreach|Real-Time Journey|Closed-Loop Follow|Sentiment Engine|Experience Scoring|Segment-Level|HIPAA-Safe)/.test(
                      block.text,
                    );
              return heading ? <h3 key={i}>{block.text}</h3> : <p key={i}>{block.text}</p>;
            })}
          </div>
        </details>
      )}
      {section.quotes && (
        <div className="essential-grid essential-stories">
          {section.quotes.map((quote, i) => (
            <figure className="essential-quote" key={i}>
              <blockquote>{quote.quote.text}</blockquote>
              <figcaption>
                {quote.attribution.map((a, j) => (
                  <div key={j}>{a.text}</div>
                ))}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {section.blocks && <CopyBlocks section={section} />}
      {section.items && (
        <div className="essential-demo">
          <div className="essential-copy">
            <ul>
              {section.items.map((item, i) => (
                <li key={i}>{item.text}</li>
              ))}
            </ul>
          </div>
          <a className="button button-primary" href={demoDestination}>
            Request a demo
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </>
  );
  const heading = (
    <>
      <h2>{section.heading?.text}</h2>
      {section.description && <p>{section.description.text}</p>}
    </>
  );
  return (
    <section
      className={`essential-section ${section.collapsible ? 'essential-section-compact' : ''}`}
      id={section.id}
    >
      <div className="essential-shell">
        {section.collapsible ? (
          <details
            className="essential-details essential-topic"
            open={section.id === 'comparison'}
          >
            <summary>
              <div className="essential-topic-heading">
                <span className="essential-topic-label">{section.detailLabel}</span>
                {heading}
              </div>
            </summary>
            <div className="essential-details-body">{content}</div>
          </details>
        ) : (
          <>
            {section.heading && <div className="essential-section-heading">{heading}</div>}
            {content}
          </>
        )}
      </div>
    </section>
  );
}

function SecurityResources() {
  return (
    <nav
      className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
      aria-label="Security resources"
    >
      <a className="essential-text-link" href={platformDepth.security.sourceUrl}>
        HIPAA policy <span aria-hidden="true">↗</span>
      </a>
      <a className="essential-text-link" href={privacyDestination}>
        Privacy policy <span aria-hidden="true">↗</span>
      </a>
      <a className="button button-primary min-h-11 px-5" href={demoDestination}>
        Request a demo
        <Icon name="plus" size={13} />
      </a>
    </nav>
  );
}

function PublishedSafeguards() {
  return (
    <section className="essential-section" id="safeguards" aria-labelledby="safeguards-title">
      <div className="essential-shell">
        <div className="essential-section-heading">
          <h2 id="safeguards-title">Safeguards in the published HIPAA policy</h2>
        </div>
        <div className="essential-grid">
          {platformDepth.security.features.map(({ title, description }) => (
            <article className="essential-card" key={title.index}>
              <h3>{title.text}</h3>
              <p>{description.text}</p>
            </article>
          ))}
        </div>
        <a className="essential-text-link mt-5" href="/platform#platform-security">
          Technical safeguards and BAA <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

/** Source-selected editorial pages. No Three.js scenes or fabricated product previews. */
export function ProductPage({ page: definition }: { page: PageDefinition }) {
  const page = essentialPages.find((p) => p.path === definition.path)!;
  if (page.kind === 'demo') return <DemoRequestPage />;
  const policy = page.kind === 'publication';
  const security = page.path === '/security';
  const platform = page.path === '/platform';
  const stories = page.path === '/client-stories';
  const visual = platform || stories;
  const HeroShell = visual ? 'div' : Reveal;
  return (
    <ScrollProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div id="top" />
      <SiteHeader />
      <ExperienceMotion enabled={visual}>
        <main
          id="main"
          tabIndex={-1}
          className={`essential-page ${policy ? 'essential-publication' : ''} ${visual ? 'experience-page' : ''}`}
          data-page-kind={page.kind}
        >
          <section className="essential-hero" aria-labelledby="page-title">
            <HeroShell className="essential-shell">
              {!visual && (
                <nav className="essential-breadcrumb" aria-label="Breadcrumb">
                  <a href="/">Home</a>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{page.eyebrow}</span>
                </nav>
              )}
              {!security && <span className="essential-kicker">{page.eyebrow}</span>}
              <h1 id="page-title" aria-label={page.title}>
                <Title title={page.title} />
              </h1>
              <p className="essential-hero-description">
                {security
                  ? `The published HIPAA policy covers ${page.description.toLowerCase()}, audit logging and the ${platformDepth.security.baaTitle.text}.`
                  : page.description}
              </p>
              {security && <SecurityResources />}
              {!policy && (
                <div className="essential-hero-actions">
                  <a className="button button-primary" href="/demo">
                    Request a demo
                    <Icon name="plus" size={13} />
                  </a>
                  <a
                    className="essential-text-link"
                    href={platform ? '#platform-sections' : `#${page.sections[0].id}`}
                  >
                    {platform ? 'Explore the platform' : 'Read the stories'}
                    <Icon name="down" size={14} />
                  </a>
                </div>
              )}
              {platform && (
                <PlatformCover section={page.sections.find((s) => s.id === 'journey')!} />
              )}
              {stories && <StoryCover section={page.sections[0]} />}
              {page.flow && (
                <div className="essential-flow" data-count={page.flow.length}>
                  {page.flow.map((step, i) => (
                    <article key={step.title.text}>
                      <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <h2>{step.title.text}</h2>
                      <p>{step.description.text}</p>
                    </article>
                  ))}
                </div>
              )}
            </HeroShell>
          </section>
          {platform && <PlatformSections />}
          {security && <PublishedSafeguards />}
          {platform && <PlatformIntroduction />}
          {stories && <StoriesContext />}
          {page.sections.map((section, index) => {
            if (platform && section.id === 'capabilities')
              return <CapabilitySequence key={section.id} section={section} />;
            if (platform && section.id === 'journey')
              return (
                <div key={section.id}>
                  <JourneySequence section={section} />
                  <PlatformArchitecture />
                </div>
              );
            if (platform && section.id === 'agents')
              return <AgentConstellation key={section.id} section={section} />;
            if (platform && section.id === 'integrations')
              return (
                <div key={section.id}>
                  <ConnectedGroups section={section} />
                  <PlatformConnectivity />
                </div>
              );
            if (stories)
              return (
                <StorySequence key={section.id} section={section} reportUrl={page.reportUrl} />
              );
            if (!visual)
              return (
                <Reveal key={section.id}>
                  <PageSection section={section} page={page} index={index} />
                </Reveal>
              );
            return (
              <div key={section.id} data-exp-reveal={visual ? '' : undefined}>
                <PageSection section={section} page={page} index={index} />
              </div>
            );
          })}
          {page.reportUrl && !stories && (
            <div className="essential-shell essential-report">
              <a
                className="essential-text-link"
                href={page.reportUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                KLAS Research
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
        </main>
      </ExperienceMotion>
      {visual ? (
        <div className="closing-reference experience-shared-footer" data-page-kind={page.kind}>
          <div className="section-shell">
            <ContactFooter>
              <BrandFooter copyright={productionCopyright} />
            </ContactFooter>
          </div>
        </div>
      ) : (
        <div className="essential-footer">
          <div className="essential-footer-cta essential-shell">
            <h2>{essentialPages.find((p) => p.kind === 'demo')!.title}</h2>
            <p>{essentialPages.find((p) => p.kind === 'demo')!.description}</p>
            <div className="essential-footer-actions">
              <a className="button button-primary" href={demoDestination}>
                Request a demo<span aria-hidden="true">↗</span>
              </a>
              <a className="essential-text-link" href="/platform">
                Explore the Platform<span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <div className="section-shell">
            <BrandFooter copyright={productionCopyright} />
          </div>
          <img
            className="essential-footer-waves"
            src="/images/footer-abstract-waves.svg"
            width="1920"
            height="700"
            alt=""
            loading="lazy"
          />
        </div>
      )}
    </ScrollProvider>
  );
}
