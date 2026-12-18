'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { comparison, site, story } from '@/content/firstpass';

gsap.registerPlugin(useGSAP);

/** The raised brand column arrives first; the legacy column emerges behind it. */
export function Comparison() {
  const root = useRef<HTMLElement>(null);
  const [lead, ending] = comparison.title.split('. ');
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      // A phone shows both answers immediately. Revert inline opacity and transforms
      // when rotating out of the wide, animated layout.
      const media = gsap.matchMedia(section);
      media.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
        timeline
          .fromTo(
            '.comparison-reference-eyebrow',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.4 },
            0,
          )
          .fromTo(
            '.comparison-title-line > span',
            { opacity: 0, y: 28, filter: 'blur(8px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75, stagger: 0.12 },
            0.08,
          )
          .fromTo(
            '.comparison-reference-description',
            { opacity: 0, y: 10, filter: 'blur(5px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7 },
            0.2,
          )
          .fromTo(
            '.comparison-waves',
            { yPercent: 16, scale: 1.04 },
            { yPercent: 0, scale: 1, duration: 1.5 },
            0,
          )
          .fromTo(
            '.comparison-assembly',
            { y: 110, x: 55, opacity: 0, filter: 'blur(14px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9 },
            0.25,
          )
          .fromTo(
            '.comparison-highlight',
            { scaleY: 0.84, y: 35, opacity: 0 },
            { scaleY: 1, y: 0, opacity: 1, duration: 0.75, transformOrigin: 'center bottom' },
            0.35,
          )
          .fromTo(
            '.comparison-feature, .comparison-check',
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.025 },
            0.65,
          )
          .fromTo(
            '.comparison-sheet',
            { clipPath: 'inset(0 19% 0 0 round 17px)' },
            { clipPath: 'inset(0 0% 0 0 round 17px)', duration: 0.7 },
            1,
          )
          .fromTo(
            '.comparison-legacy',
            { x: -75, opacity: 0, filter: 'blur(5px)' },
            { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.025 },
            1,
          )
          .to('.comparison-assembly', { x: 0, duration: 0.7 }, 1);
        const seek = gsap.quickTo(timeline, 'progress', { duration: 0.6, ease: 'power2.out' });
        const sync = () => {
          const progress = gsap.utils.clamp(
            0,
            1,
            (innerHeight * 0.82 - section.getBoundingClientRect().top) / (innerHeight * 0.76),
          );
          section.dataset.revealProgress = progress.toFixed(3);
          seek(progress);
        };
        const resize = new ResizeObserver(sync);
        resize.observe(section);
        window.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('resize', sync);
        sync();
        return () => {
          resize.disconnect();
          delete section.dataset.revealProgress;
          window.removeEventListener('scroll', sync);
          window.removeEventListener('resize', sync);
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section
      className="comparison-section comparison-reference"
      id="why"
      ref={root}
      aria-labelledby="comparison-title"
    >
      <div className="section-shell">
        <div className="comparison-reference-heading">
          <span className="comparison-reference-eyebrow">{comparison.label}</span>
          <h2 id="comparison-title">
            <span className="comparison-mobile-title">
              One platform for the patient journey
            </span>
            <span className="comparison-title-line">
              <span>{lead}.</span>
            </span>
            <span className="comparison-title-line">
              <span>{ending}</span>
            </span>
          </h2>
          <p className="comparison-reference-description">{story.statement}</p>
        </div>
        <div className="comparison-assembly">
          <div className="comparison-sheet" aria-hidden="true" />
          <div className="comparison-highlight" aria-hidden="true" />
          <div className="comparison-table-wrap">
            <table className="comparison-table paired-comparison" role="table">
              <caption className="sr-only">Platform comparison preview</caption>
              <colgroup>
                <col className="comparison-col-feature" />
                <col className="comparison-col-brand" />
                <col className="comparison-col-legacy" />
              </colgroup>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col" className="comparison-feature-heading">
                    Dimension
                  </th>
                  <th role="columnheader" scope="col" className="comparison-brand-heading">
                    <span>
                      <img src="/images/firstpass-mark.svg" alt="" width="15" height="21" />
                      {site.name}
                    </span>
                  </th>
                  <th role="columnheader" scope="col" className="comparison-legacy">
                    Traditional approach
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {comparison.rows.map(([dimension, traditional, firstpass]) => (
                  <tr role="row" key={dimension}>
                    <th role="rowheader" scope="row" className="comparison-feature">
                      {dimension}
                    </th>
                    <td role="cell" className="comparison-check">
                      {firstpass}
                    </td>
                    <td role="cell" className="comparison-legacy">
                      {traditional}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <img
        className="comparison-waves"
        src="/images/comparison-abstract-waves.svg"
        alt=""
        width="1920"
        height="700"
        loading="lazy"
      />
    </section>
  );
}
