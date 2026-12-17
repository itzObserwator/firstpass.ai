import { SiteHeader } from '@/components/sections/site-header';
import { BrandFooter } from '@/components/shared/brand-footer';
import { productionCopyright } from '@/content/essential-pages';

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="essential-page">
        <section className="essential-hero">
          <div className="essential-shell">
            <span className="essential-kicker">404 · firstpass ai</span>
            <h1>Page not found</h1>
            <p className="essential-hero-description">This page could not be found.</p>
            <div className="essential-hero-actions">
              <a className="button button-primary" href="/">
                Back to Firstpass
              </a>
              <a className="essential-text-link" href="/platform">
                Explore the platform →
              </a>
            </div>
          </div>
        </section>
      </main>
      <div className="essential-footer section-shell">
        <BrandFooter copyright={productionCopyright} />
      </div>
      <img
        className="essential-footer-waves"
        src="/images/footer-abstract-waves.svg"
        alt=""
        width="1920"
        height="700"
      />
    </>
  );
}
