import { type PageDefinition, pageByPath } from '@/content/site-pages';
import { site } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';
import { PageScene } from './page-scene';

function titleLines(page: PageDefinition) {
  if (page.kind === 'platform') return ['The Patient', 'Experience Operating System™'];
  if (page.kind === 'agent') {
    const words = page.title.split(' ');
    return words.length > 2
      ? [words.slice(0, -2).join(' '), words.slice(-2).join(' ')]
      : ['', page.title];
  }
  const sentence = page.title.indexOf('. ');
  if (sentence > 8) return [page.title.slice(0, sentence + 1), page.title.slice(sentence + 2)];
  const words = page.title.split(' ');
  if (words.length < 4) return ['', page.title];
  const split = Math.ceil(words.length * 0.48);
  return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
}

export function PageHero({ page }: { page: PageDefinition }) {
  const parent = page.parent ? pageByPath(page.parent) : undefined;
  const [lead, ending] = titleLines(page);
  const compact =
    page.kind === 'publication' ||
    ['/pricing', '/resources', '/testimonials'].includes(page.path);
  return (
    <section
      className={`subpage-hero ${compact ? 'subpage-hero-editorial' : ''} subpage-hero-${page.kind}`}
      aria-labelledby="subpage-title"
    >
      <nav className="subpage-breadcrumb subpage-shell" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        {parent && (
          <>
            <a href={parent.path}>
              {parent.kind === 'agents'
                ? 'AI Agents'
                : parent.kind === 'solutions'
                  ? 'Solutions'
                  : parent.eyebrow}
            </a>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{page.eyebrow}</span>
      </nav>
      <div className="subpage-hero-copy subpage-shell">
        <span className="subpage-kicker">{page.eyebrow}</span>
        <h1 id="subpage-title" aria-label={page.title}>
          {lead && (
            <span className="subpage-title-line is-muted" aria-hidden="true">
              {lead.split(' ').map((word, i) => (
                <span className="subpage-hero-word" key={i}>
                  {word.replace('™', '')}
                  {word.includes('™') && <sup>™</sup>}{' '}
                </span>
              ))}
            </span>
          )}
          <span className="subpage-title-line" aria-hidden="true">
            {ending.split(' ').map((word, i) => (
              <span className="subpage-hero-word" key={i}>
                {word.replace('™', '')}
                {word.includes('™') && <sup>™</sup>}{' '}
              </span>
            ))}
          </span>
        </h1>
        <p className="subpage-description">{page.description}</p>
        {page.kind !== 'publication' && (
          <div className="subpage-hero-actions">
            <a
              className="button button-primary"
              href={page.kind === 'demo' ? '#explore' : '/demo'}
            >
              {site.cta}
              <span className="button-disc">
                <Icon name="plus" size={11} />
              </span>
            </a>
            <a className="subpage-explore-link" href="#explore">
              {page.path === '/pricing'
                ? 'Explore plans'
                : page.path === '/resources'
                  ? 'Read the stories'
                  : 'Explore'}
              <span className="subpage-scroll-disc" aria-hidden="true">
                <Icon name="down" size={14} />
              </span>
            </a>
          </div>
        )}
      </div>
      <PageScene page={page} />
    </section>
  );
}
