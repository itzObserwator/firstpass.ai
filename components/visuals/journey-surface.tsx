'use client';

import { useId, useState } from 'react';
import { dashboard } from '@/content/firstpass';

/** Identical artwork on the original, travelling and resting background card. */
export function JourneySurface({
  className = '',
  metric = false,
  stage = 'Intake complete',
}: {
  className?: string;
  metric?: boolean;
  stage?: string;
}) {
  const patternId = `journey-ribbon-${useId().replace(/:/g, '')}`;
  // The reference is a schematic signal ribbon, not a historical chart.
  // Shape coordinates are decorative; all displayed values come from Firstpass.
  // Horizontal position follows the patient journey, not the completion percentage.
  const stages = dashboard.journey;
  const rails = [
    { x: 17, upper: 42, lower: 65 },
    { x: 67, upper: 54, lower: 84 },
    { x: 121, upper: 30, lower: 73 },
    { x: 175, upper: 32, lower: 82 },
    { x: 231, upper: 22, lower: 61 },
    { x: 290, upper: 16, lower: 50 },
  ];
  const points = rails.map(({ x, upper, lower }) => ({ x, y: (upper + lower) / 2 }));
  const upperPath = rails.map(({ x, upper }, i) => `${i ? 'L' : 'M'}${x},${upper}`).join(' ');
  const lowerPath = rails.map(({ x, lower }, i) => `${i ? 'L' : 'M'}${x},${lower}`).join(' ');
  const band = `${upperPath} ${[...rails]
    .reverse()
    .map(({ x, lower }) => `L${x},${lower}`)
    .join(' ')} Z`;
  const activeIndex = Math.max(
    0,
    stages.findIndex(([label]) => label === stage),
  );
  const [hover, setHover] = useState<{ stage: string; index: number } | null>(null);
  const selectedIndex = hover?.stage === stage ? hover.index : activeIndex;
  const active = points[selectedIndex];
  const selectedValue = `${stages[selectedIndex][1]}%`;
  const selectedLabel = stages[selectedIndex][0];
  return (
    <div
      className={`journey-surface-material ${metric ? 'is-signal-surface' : ''} ${className}`}
      aria-hidden="true"
    >
      {metric ? (
        <div
          className="journey-surface-metric"
          data-metric-value={selectedValue}
          onPointerMove={(event) => {
            if (event.pointerType === 'touch') return;
            const box = event.currentTarget.querySelector('svg')!.getBoundingClientRect();
            const x = ((event.clientX - box.left) / box.width) * 300;
            const nearest = points.reduce(
              (best, point, index) =>
                Math.abs(point.x - x) < Math.abs(points[best].x - x) ? index : best,
              0,
            );
            setHover((previous) =>
              previous?.stage === stage && previous.index === nearest
                ? previous
                : { stage, index: nearest },
            );
          }}
          onPointerLeave={() => setHover(null)}
        >
          <div className="surface-metric-heading">
            <span />
            <span>{selectedLabel}</span>
          </div>
          <svg className="surface-metric-ribbon" viewBox="0 0 300 112" fill="none">
            <defs>
              <pattern
                id={patternId}
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(32)"
              >
                <path d="M0 0V7" stroke="currentColor" strokeWidth="1.5" opacity=".64" />
              </pattern>
            </defs>
            <path d={band} fill={`url(#${patternId})`} />
            <path d={upperPath} stroke="currentColor" strokeOpacity=".86" strokeWidth=".95" />
            <path d={lowerPath} stroke="currentColor" strokeOpacity=".86" strokeWidth=".95" />
            {rails.flatMap(({ x, upper, lower }, index) =>
              [upper, lower].map((y, edge) => (
                <circle
                  key={`${index}-${edge}`}
                  cx={x}
                  cy={y}
                  r={index === selectedIndex ? 2.6 : 2.1}
                  fill="currentColor"
                  opacity={index === selectedIndex ? 1 : 0.85}
                />
              )),
            )}
            <g
              className="surface-metric-badge"
              style={{
                transform: `translate(${active.x.toFixed(1)}px, ${active.y.toFixed(1)}px)`,
              }}
            >
              <rect x="-21" y="-12" width="42" height="25" rx="12.5" fill="white" />
              <text
                x="0"
                y="4.5"
                textAnchor="middle"
                fill="#202033"
                fontSize="12"
                fontWeight="650"
                fontFamily="inherit"
              >
                {selectedValue}
              </text>
            </g>
          </svg>
          <div className="surface-metric-axis">
            <span>{stages[0][0]}</span>
            <span>{stages.at(-1)![0]}</span>
          </div>
        </div>
      ) : (
        <svg className="journey-surface-orbits" viewBox="0 0 240 260" fill="none">
          <g stroke="currentColor" strokeWidth="0.6">
            <ellipse cx="120" cy="130" rx="88" ry="34" transform="rotate(-24 120 130)" />
            <ellipse cx="120" cy="130" rx="73" ry="27" transform="rotate(24 120 130)" />
            <ellipse cx="120" cy="130" rx="57" ry="20" transform="rotate(-24 120 130)" />
            <path d="M27 130h186M120 97v66" strokeDasharray="1 5" />
          </g>
          <circle cx="120" cy="130" r="3" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}
