const textSelector =
  'h2,h3,h4,p,dt,dd,li,blockquote,figcaption,.cover-phase-heading > span,.cover-phase-feature > span';
type TextEntry = {
  state: 'waiting' | 'revealing' | 'ready';
  animation?: Animation;
};

/** One shared observer; text and layout remain intact for copying and assistive technology. */
export function createPageTextReveals(scope: HTMLElement) {
  let alive = true;
  const entries = new Map<HTMLElement, TextEntry>();
  const show = (node: HTMLElement, entry: TextEntry) => {
    observer.unobserve(node);
    entry.animation?.cancel();
    entry.animation = undefined;
    entry.state = 'ready';
    node.dataset.pageText = 'ready';
  };
  const observer = new IntersectionObserver(
    (changes) => {
      if (!alive) return;
      for (const change of changes) {
        const node = change.target as HTMLElement;
        const entry = entries.get(node);
        if (!change.isIntersecting || !entry || entry.state !== 'waiting') continue;
        observer.unobserve(node);
        entry.state = 'revealing';
        node.dataset.pageText = 'revealing';
        const animation = node.animate(
          [
            { opacity: 0, transform: 'translateY(16px)', filter: 'blur(4px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0px)' },
          ],
          {
            duration: 750,
            delay: node.matches('p,dd,figcaption') ? 90 : 0,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both',
          },
        );
        entry.animation = animation;
        animation.onfinish = () => {
          if (alive && entry.animation === animation) show(node, entry);
        };
      }
    },
    { threshold: 0, rootMargin: `0px 0px -${Math.round(innerHeight * 0.12)}px 0px` },
  );

  for (const node of scope.querySelectorAll<HTMLElement>(textSelector)) {
    if (
      !node.textContent?.trim() ||
      node.closest(
        '.essential-hero-description,.essential-hero-actions,[aria-hidden="true"],svg',
      )
    )
      continue;
    // Reveal a quote/attribution as one readable block, and avoid nested paragraph/list fades.
    if (
      node.parentElement?.closest('blockquote,figcaption') ||
      node.querySelector(textSelector)
    )
      continue;
    // A tab selection must show its result immediately, even on a slow device.
    if (node.closest('[data-immediate-text]')) {
      node.dataset.pageText = 'ready';
      continue;
    }
    entries.set(node, { state: 'waiting' });
    node.dataset.pageText = 'waiting';
    observer.observe(node);
  }
  const replay = (container: HTMLElement) => {
    for (const [node, entry] of entries) {
      if (!container.contains(node)) continue;
      entry.animation?.cancel();
      entry.animation = undefined;
      entry.state = 'waiting';
      node.dataset.pageText = 'waiting';
      observer.unobserve(node);
      observer.observe(node);
    }
  };
  const mutations = new MutationObserver((changes) => {
    for (const { target } of changes) {
      if (
        target instanceof HTMLElement &&
        target.getAttribute('role') === 'tabpanel' &&
        target.dataset.active === 'true'
      )
        replay(target);
    }
  });
  mutations.observe(scope, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-active'],
  });
  const onToggle = (event: Event) => {
    if (event.target instanceof HTMLDetailsElement && event.target.open) replay(event.target);
  };
  const onFocus = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    const node = event.target.closest<HTMLElement>('[data-page-text]');
    const entry = node && entries.get(node);
    if (node && entry) show(node, entry);
  };
  scope.addEventListener('toggle', onToggle, true);
  scope.addEventListener('focusin', onFocus);
  return () => {
    alive = false;
    observer.disconnect();
    mutations.disconnect();
    scope.removeEventListener('toggle', onToggle, true);
    scope.removeEventListener('focusin', onFocus);
    for (const node of scope.querySelectorAll<HTMLElement>(
      '[data-immediate-text] [data-page-text]',
    ))
      delete node.dataset.pageText;
    for (const [node, entry] of entries) {
      entry.animation?.cancel();
      delete node.dataset.pageText;
    }
  };
}
