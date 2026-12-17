import { site } from '@/content/firstpass';
import { footerNavigation } from '@/content/navigation';

export function BrandFooter({ copyright = site.footer }: { copyright?: string }) {
  return (
    <footer className="site-footer">
      <div>
        <a href="/" className="site-logo" aria-label="firstpass ai home">
          <img src="/images/firstpass-logo.svg" alt="firstpass ai" width="150" height="34" />
          <span>ai</span>
        </a>
        <nav id="footer-navigation" aria-label="Footer" tabIndex={-1}>
          {footerNavigation.map(([label, href]) => (
            <a href={href} key={label}>
              {label}
            </a>
          ))}
        </nav>
      </div>
      <p>{copyright}</p>
    </footer>
  );
}
