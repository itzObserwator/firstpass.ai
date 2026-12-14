'use client';

import { useEffect, useState } from 'react';
import { site } from '@/content/firstpass';
import { pageNavigation } from '@/content/navigation';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/shared/icon';
import { Button } from '@/components/ui/button';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-shell">
        <a href="/" className="site-logo" aria-label="firstpass ai home">
          <img src="/images/firstpass-logo.svg" alt="firstpass ai" width="150" height="34" />
          <span>ai</span>
        </a>
        <nav
          className={open ? 'main-nav is-open' : 'main-nav'}
          aria-label="Main navigation"
          id="main-navigation"
        >
          {pageNavigation.map(([label, href]) => (
            <a
              href={href}
              key={label}
              aria-current={
                pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <Button asChild size="sm">
            <a href="/demo">
              {site.cta}
              <span className="button-disc">
                <Icon name="plus" size={11} />
              </span>
            </a>
          </Button>
          <button
            className="mobile-menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
