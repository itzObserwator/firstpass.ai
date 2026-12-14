import records from '@/content/live/pages.json';
import { sitePages, type PageDefinition } from '@/content/site-pages';
import { closing } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';
import { ContentPanels } from './content-panels';

type Block = { id: string; tag: string; text: string; rows?: string[][]; href?: string };
type Section = {
  id: string;
  sourceUrl: string;
  title: string;
  sample: boolean;
  blocks: Block[];
  links: { label: string; href: string }[];
};
const pages = records as Record<string, Section[]>;
export const hasLiveContent = (path: string) => Boolean(pages[path]?.length);

function SourceBlock({ block, page }: { block: Block; page: PageDefinition }) {
  const { tag, text, id, href } = block;
  const attr = { 'data-content-unit': id };
  if (tag === 'H1' || tag === 'H2' || (tag === 'P' && text === page.description)) return null;
  if (tag === 'TABLE' && block.rows)
    return (
      <div
        className="live-table-scroll"
        role="region"
        aria-label="Comparison"
        tabIndex={0}
        {...attr}
      >
        <table>
          <thead>
            <tr>
              {block.rows[0].map((cell, i) => (
                <th scope="col" key={i}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.slice(1).map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th scope="row" key={j}>
                      {cell}
                    </th>
                  ) : (
                    <td key={j}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if (tag === 'BLOCKQUOTE') return <blockquote {...attr}>{text}</blockquote>;
  if (['H3', 'H4', 'H5'].includes(tag))
    return (
      <h3 {...attr}>
        {href ? (
          <a href={href}>
            {text}
            <span className="live-link-disc" aria-hidden="true">
              <Icon name="plus" size={12} />
            </span>
          </a>
        ) : (
          text
        )}
      </h3>
    );
  if (tag === 'LI') {
    const lines = text.split('\n');
    if (/^\d+\s*\/\s*\d+/.test(lines[0]) && lines.length > 2)
      return (
        <details className="live-workflow-step" {...attr}>
          <summary>
            <span>
              {lines[0]}
              {'\n'}
            </span>
            <strong>
              {lines[1]}
              {'\n'}
            </strong>
            <Icon name="plus" size={15} />
          </summary>
          <div>
            <p>{lines.slice(2).join('\n')}</p>
          </div>
        </details>
      );
    if (lines.length > 2 && lines[0].length < 100)
      return (
        <article className="live-outcome" {...attr}>
          <h3>
            {lines[0]}
            {'\n'}
          </h3>
          <p>{lines.slice(1).join('\n')}</p>
        </article>
      );
    return (
      <div
        className={`live-list-item ${page.kind === 'publication' ? 'live-list-legal' : ''}`}
        {...attr}
      >
        <span aria-hidden="true">
          <Icon name={page.kind === 'publication' ? 'plus' : 'check'} size={14} />
        </span>
        <p>{text}</p>
      </div>
    );
  }
  if (tag === 'TEXT')
    return (
      <span
        className={`live-token ${text === 'Most popular' ? 'live-popular' : ''} ${/^(\$[\d,]+|Custom)$/.test(text) ? 'live-number' : ''}`}
        {...attr}
      >
        {href ? <a href={href}>{text}</a> : text}
      </span>
    );
  return (
    <p
      className={/^[\d$][\d,.+% /Mx]+$/.test(text) ? 'live-reported-value' : undefined}
      {...attr}
    >
      {text}
    </p>
  );
}

function groupsFor(section: Section, page: PageDefinition) {
  const groups: Block[][] = [];
  let group: Block[] = [];
  for (const block of section.blocks) {
    if (
      ['H1', 'H2'].includes(block.tag) ||
      (block.tag === 'P' && block.text === page.description)
    )
      continue;
    if (
      (block.tag === 'H3' ||
        (page.path === '/testimonials' &&
          block.tag === 'P' &&
          /^[\d$][\d,.+% /Mx]+$/.test(block.text))) &&
      group.length
    ) {
      const badge = group.at(-1)?.text === 'Most popular' ? group.pop() : undefined;
      groups.push(group);
      group = badge ? [badge] : [];
    }
    group.push(block);
  }
  if (group.length) groups.push(group);
  return groups;
}

function SectionBlocks({ section, page }: { section: Section; page: PageDefinition }) {
  const groups = groupsFor(section, page);
  const plans = page.path === '/pricing' && section.title === 'Plans';
  const resources = page.path === '/resources' && section.title === 'Blogs';
  const quotes = section.blocks.some((b) => b.tag === 'BLOCKQUOTE');
  const content = groups.map((blocks, index) => (
    <article
      className={`${plans ? 'live-plan' : resources ? 'live-resource-item' : quotes ? 'live-quote' : 'live-content-item'} ${blocks.some((b) => b.text === 'Most popular') ? 'is-featured' : ''}`}
      key={index}
    >
      {resources && (
        <div className="live-resource-art" aria-hidden="true">
          <img
            src={
              [
                '/images/bare-branch-v2.webp',
                '/images/blue-rocks.webp',
                '/images/integration-landscape-v1.webp',
              ][index % 3]
            }
            alt=""
            width="600"
            height="400"
            loading="lazy"
          />
        </div>
      )}
      <div className="live-item-copy">
        {blocks.map((block) => (
          <SourceBlock key={block.id} block={block} page={page} />
        ))}
      </div>
      {plans && (
        <a className="button button-primary live-card-action" href="/demo">
          {blocks.some((b) => b.text === 'Enterprise')
            ? 'Talk to a solutions expert'
            : 'Request a demo'}
          <span className="button-disc">
            <Icon name="plus" size={11} />
          </span>
        </a>
      )}
    </article>
  ));
  if (plans)
    return (
      <ContentPanels
        labels={groups.map((blocks) => blocks.find((b) => b.tag === 'H3')?.text || 'Plan')}
      >
        {content}
      </ContentPanels>
    );
  return (
    <div
      className={`live-section-content ${resources ? 'live-resources' : quotes ? 'live-quotes' : groups.length > 1 ? 'live-feature-rows' : 'live-content-prose'}`}
    >
      {content}
    </div>
  );
}

export function LiveContent({
  page,
  primary = false,
}: {
  page: PageDefinition;
  primary?: boolean;
}) {
  const source = pages[page.path];
  if (!source?.length) return null;
  const seen = new Set<string>();
  const sections = source.filter((section) => {
    // Duplicate shared closing copy remains in the actual homepage closing component.
    if (
      section.title === closing.title &&
      section.blocks.length === 1 &&
      !['contact', 'demo', 'publication'].includes(page.kind)
    )
      return false;
    const texts = section.blocks
      .filter((b) => !['H1', 'H2'].includes(b.tag) && b.text !== page.description)
      .map((b) => b.text);
    const duplicate =
      texts.length > 0 && texts.every((t) => seen.has(t)) && seen.has(section.title);
    const useful = texts.length > 0 || ![page.title, 'Overview'].includes(section.title);
    texts.forEach((t) => seen.add(t));
    seen.add(section.title);
    return useful && !duplicate;
  });
  const prelude = (s: Section) =>
    !s.sample &&
    (s.title === page.title || !s.blocks.some((b) => ['H1', 'H2'].includes(b.tag)));
  const related = sitePages.filter(
    (p) =>
      p.parent === page.path ||
      (page.path === '/platform' &&
        ['/platform-overview', '/platform-architecture'].includes(p.path)),
  );
  return (
    <div
      className={`live-content live-content-${page.kind} live-path-${page.path.split('/').at(-1)}`}
      id={primary ? 'explore' : 'details'}
    >
      {related.length > 0 && (
        <nav className="live-module-links subpage-shell" aria-label="Platform modules">
          {related.map((p) => (
            <a href={p.path} key={p.path}>
              {p.eyebrow}
              <Icon name="plus" size={12} />
            </a>
          ))}
        </nav>
      )}
      <div className="subpage-shell live-content-layout">
        <div className="live-contents">
          <details open={page.kind === 'publication'}>
            <summary>
              Explore this page
              <Icon name="plus" size={13} />
            </summary>
            <nav aria-label="Page contents">
              {sections
                .filter((s) => !prelude(s))
                .map((s) => (
                  <a href={`#${s.id}`} key={s.id}>
                    {s.title === page.title ? 'Overview' : s.title}
                  </a>
                ))}
            </nav>
          </details>
          {page.kind === 'publication' && (
            <a className="live-original" href={source[0].sourceUrl}>
              Published policy
            </a>
          )}
        </div>
        <div className="live-sections">
          {sections.map((section) => {
            const resource = page.path === '/resources' && section.title === 'Blogs';
            const quotes = section.blocks.some((b) => b.tag === 'BLOCKQUOTE');
            const workflow = section.blocks.some(
              (b) => b.tag === 'LI' && /^\d+\s*\/\s*\d+/.test(b.text),
            );
            const plans = page.path === '/pricing' && section.title === 'Plans';
            const intro = prelude(section);
            return (
              <section
                className={`live-section ${section.sample ? 'live-sample' : ''} ${intro ? 'live-prelude' : ''} ${quotes ? 'live-testimonial' : ''} ${workflow ? 'live-workflow' : ''} ${plans ? 'live-section-plans' : ''} ${resource ? 'live-section-resources' : ''}`}
                id={section.id}
                key={section.id}
                data-page-reveal
              >
                {!intro && !section.sample && (
                  <div className="live-section-heading">
                    <span className="subpage-kicker">{page.eyebrow}</span>
                    <h2>{section.title === page.title ? 'Overview' : section.title}</h2>
                  </div>
                )}
                {section.sample ? (
                  <details className="live-sample-disclosure">
                    <summary>
                      Illustrative screen with sample data
                      <Icon name="plus" size={15} />
                    </summary>
                    <SectionBlocks section={section} page={page} />
                  </details>
                ) : (
                  <SectionBlocks section={section} page={page} />
                )}
                {section.links.length > 0 && (
                  <details className="live-related">
                    <summary>
                      Explore Firstpass
                      <Icon name="plus" size={13} />
                    </summary>
                    <nav aria-label={`${section.title} related pages`}>
                      {section.links.map((link) => (
                        <a href={link.href} key={link.href}>
                          {link.label}
                        </a>
                      ))}
                    </nav>
                  </details>
                )}
              </section>
            );
          })}
        </div>
        {page.path === '/testimonials' && (
          <p className="live-attribution">
            Published client stories and reported figures from{' '}
            <a href="https://firstpass.ai/#/testimonials">Firstpass</a>.{' '}
            <a href="https://vectramind.com/KLAS_Research_FirstLook_Report_2026/">
              Read the KLAS Research report
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
