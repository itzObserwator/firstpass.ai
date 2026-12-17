'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/firstpass';
import { pageNavigation } from '@/content/navigation';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/shared/icon';
import { Button } from '@/components/ui/button';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector('a')?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    const leave = (event: Event) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !menu.current?.contains(target) &&
        !toggle.current?.contains(target)
      )
        setOpen(false);
    };
    const mobile = window.matchMedia('(max-width: 800px)');
    const close = () => setOpen(false);
    mobile.addEventListener('change', close);
    document.addEventListener('keydown', escape);
    document.addEventListener('focusin', leave);
    document.addEventListener('pointerdown', leave);
    return () => {
      mobile.removeEventListener('change', close);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('focusin', leave);
      document.removeEventListener('pointerdown', leave);
    };
  }, [open]);
  // Opening the mobile menu places its links after the toggle in tab order.
  const navigation = (
    <nav
      ref={menu}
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
  );
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-shell">
        <a href="/" className="site-logo" aria-label="firstpass ai home">
          <img src="/images/firstpass-logo.svg" alt="firstpass ai" width="150" height="34" />
          <span>ai</span>
        </a>
        {!open && navigation}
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
            ref={toggle}
            type="button"
            className="mobile-menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
        {open && navigation}
      </div>
    </header>
  );
}
