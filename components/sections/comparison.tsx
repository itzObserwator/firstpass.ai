'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { comparison } from '@/content/firstpass';
import { SectionHeading } from '@/components/shared/section-heading';
import { Icon } from '@/components/shared/icon';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Comparison() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.comparison-rocks',
          { yPercent: 18 },
          {
            yPercent: 0,
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section className="comparison-section" id="why" ref={root}>
      <div className="section-shell">
        <SectionHeading centered label={comparison.label} title={comparison.title} />
        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                <th scope="col">Traditional approach</th>
                <th scope="col">
                  <span>
                    <img src="/images/firstpass-mark.svg" width="10" height="18" alt="" />
                    firstpass ai
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map(([dimension, traditional, firstpass]) => (
                <tr key={dimension}>
                  <th scope="row">{dimension}</th>
                  <td>{traditional}</td>
                  <td>
                    <Icon name="check" size={16} />
                    <span>{firstpass}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <img
        className="comparison-rocks"
        src="/images/moss-rocks.webp"
        alt=""
        width="2172"
        height="724"
        loading="lazy"
      />
    </section>
  );
}
