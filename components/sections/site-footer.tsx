import { closing, future, site, dashboard } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Reveal } from '@/components/animation/reveal';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/shared/icon';

// Route to the source site's existing CTA; no guessed contact details or fake form.
const demoUrl = 'https://firstpass.ai/beta/#demo';

export function SiteFooter() {
  return (
    <>
      <section className="section future-section">
        <div className="section-shell">
          <SectionHeading centered label={future.label} title={future.title} />
          <Reveal className="future-copy">
            <p>{future.description}</p>
            <strong>{future.ending}</strong>
          </Reveal>
        </div>
      </section>
      <section className="closing-section" id="demo">
        <div className="section-shell">
          <Reveal className="closing-heading">
            <span className="eyebrow">{closing.label}</span>
            <h2>
              <span>Replace fragmented tools</span>
              <span className="inline-nature">
                <img
                  src="/images/moss-branch.webp"
                  alt=""
                  width="2172"
                  height="724"
                  loading="lazy"
                />
              </span>
              <br />
              with one AI-powered
              <br className="mobile-break" /> operating system.
            </h2>
            <div className="closing-actions">
              <Button variant="secondary" asChild>
                <a href={demoUrl} target="_blank" rel="noreferrer">
                  {closing.secondary}
                </a>
              </Button>
              <Button asChild>
                <a href={demoUrl} target="_blank" rel="noreferrer">
                  {closing.primary}
                  <span className="button-disc">
                    <Icon name="plus" size={12} />
                  </span>
                </a>
              </Button>
            </div>
          </Reveal>
          <div className="closing-activity">
            <div>
              <span>Agent activity</span>
              <span className="sample-label">Illustrative sample</span>
            </div>
            <div className="closing-activity-grid">
              {dashboard.feed.slice(0, 4).map(([category, text]) => (
                <Reveal key={text}>
                  <span className="activity-icon">
                    <Icon name="activity" size={16} />
                  </span>
                  <strong>{category}</strong>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <footer className="site-footer">
            <div>
              <a href="#top" className="site-logo" aria-label="firstpass ai home">
                <img
                  src="/images/firstpass-logo.svg"
                  alt="firstpass ai"
                  width="150"
                  height="34"
                />
                <span>ai</span>
              </a>
              <nav aria-label="Footer">
                {site.nav.map(([label, href]) => (
                  <a href={href} key={label}>
                    {label}
                  </a>
                ))}
                <a href="#trust">Security</a>
                <a href="#demo">Contact</a>
              </nav>
            </div>
            <p>{site.footer}</p>
          </footer>
        </div>
      </section>
    </>
  );
}
