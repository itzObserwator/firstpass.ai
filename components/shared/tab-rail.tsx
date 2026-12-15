'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Keep tab semantics intact; navigation buttons pan the rail without selecting a panel. */
export function TabRail({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  useEffect(() => {
    const list = root.current?.querySelector<HTMLElement>('[role="tablist"]');
    if (!list) return;
    const measure = () => {
      const previous = list.scrollLeft > 2;
      const next = list.scrollWidth - list.clientWidth - list.scrollLeft > 2;
      setEdges((old) =>
        old.previous === previous && old.next === next ? old : { previous, next },
      );
    };
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    for (const tab of list.children) resize.observe(tab);
    list.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, []);
  const pan = (direction: number) => {
    const list = root.current?.querySelector<HTMLElement>('[role="tablist"]');
    if (!list) return;
    list.scrollBy({
      left: direction * list.clientWidth * 0.75,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  return (
    <div
      ref={root}
      className="capability-tab-rail"
      data-previous={edges.previous}
      data-next={edges.next}
    >
      <div
        className="tab-rail-viewport"
        onFocusCapture={(event) => {
          const tab = event.target as HTMLElement;
          if (tab.getAttribute('role') !== 'tab') return;
          const list = tab.closest<HTMLElement>('[role="tablist"]');
          if (!list) return;
          const item = tab.getBoundingClientRect(),
            box = list.getBoundingClientRect();
          const delta =
            item.left < box.left
              ? item.left - box.left - 4
              : item.right > box.right
                ? item.right - box.right + 4
                : 0;
          if (delta) list.scrollBy({ left: delta, behavior: 'instant' });
        }}
      >
        {children}
      </div>
      <div className="tab-rail-controls" hidden={!edges.previous && !edges.next}>
        <span>Swipe to explore</span>
        <div role="group" aria-label="Capability tab scrolling">
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={`Scroll capabilities ${direction < 0 ? 'left' : 'right'}`}
              disabled={direction < 0 ? !edges.previous : !edges.next}
              onClick={() => pan(direction)}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d={direction < 0 ? 'm11 4-5 5 5 5' : 'm7 4 5 5-5 5'}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
