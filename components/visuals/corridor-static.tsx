'use client';
import { useId } from 'react';

const depths = [0, -4.8, -9.6, -14.4];
const names = [
  ['ICU', 'LAB', 'CONSULTATION', 'DIAGNOSTICS'],
  ['OPD', 'RADIOLOGY', 'PHARMACY', 'RECOVERY'],
];

/** Geometric static view of the same corridor for touch, reduced motion and no WebGL. */
export function CorridorStatic({ portrait = false }: { portrait?: boolean }) {
  const frameWidth = portrait ? 700 : 1600;
  const frameHeight = portrait ? 1240 : 940;
  const focal = portrait ? 450 : 900;
  const centerY = portrait ? 560 : 470;
  const project = (x: number, y: number, z: number) => [
    frameWidth / 2 + (x * focal) / (5.6 - z),
    centerY - ((y - 0.45) * focal) / (5.6 - z),
  ];
  const poly = (vertices: number[][]) =>
    vertices.map(([x, y, z]) => project(x, y, z).join(',')).join(' ');
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={`corridor-static ${portrait ? 'corridor-static-mobile' : 'corridor-static-desktop'}`}
      viewBox={`0 0 ${frameWidth} ${frameHeight}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${id}-floor`}
          x1="800"
          y1="480"
          x2="800"
          y2="940"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#f8f9fd" />
          <stop offset="1" stopColor="#e8ecf4" />
        </linearGradient>
        <linearGradient id={`${id}-left`} x1="0" x2="800" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e9edf5" />
          <stop offset="1" stopColor="#fafbff" />
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="800" x2="1600" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fafbff" />
          <stop offset="1" stopColor="#e4e9f3" />
        </linearGradient>
      </defs>
      <rect width={frameWidth} height={frameHeight} fill="#f9faff" />
      <polygon
        points={poly([
          [-3.7, -1.65, 4],
          [3.7, -1.65, 4],
          [3.7, -1.65, -32],
          [-3.7, -1.65, -32],
        ])}
        fill={`url(#${id}-floor)`}
      />
      <polygon
        points={poly([
          [-3.7, 1.85, 4],
          [3.7, 1.85, 4],
          [3.7, 1.85, -32],
          [-3.7, 1.85, -32],
        ])}
        fill="#f2f4f9"
      />
      {[-1, 1].map((side, index) => (
        <g key={side}>
          <polygon
            points={poly([
              [side * 3.7, -1.65, 4],
              [side * 3.7, 1.85, 4],
              [side * 3.7, 1.85, -32],
              [side * 3.7, -1.65, -32],
            ])}
            fill={`url(#${id}-${side < 0 ? 'left' : 'right'})`}
          />
          {[...depths].reverse().map((z, i) => {
            const name = names[index][3 - i],
              x = side * 3.58;
            const plate = project(side * 3.47, 0.02, z);
            const scale = 900 / (5.6 - z);
            return (
              <g key={z}>
                <polygon
                  points={poly([
                    [x, -1.6, z + 0.95],
                    [x, 1.22, z + 0.95],
                    [x, 1.22, z - 0.95],
                    [x, -1.6, z - 0.95],
                  ])}
                  fill="#cad2df"
                  stroke="#b8c4d6"
                  strokeWidth="2"
                />
                <polygon
                  points={poly([
                    [side * 3.53, -1.55, z + 0.86],
                    [side * 3.53, 1.16, z + 0.86],
                    [side * 3.53, 1.16, z - 0.86],
                    [side * 3.53, -1.55, z - 0.86],
                  ])}
                  fill="#e5eaf3"
                />
                <polygon
                  points={poly([
                    [side * 3.49, 0.43, z + 0.71],
                    [side * 3.49, 1.02, z + 0.71],
                    [side * 3.49, 1.02, z - 0.71],
                    [side * 3.49, 0.43, z - 0.71],
                  ])}
                  fill="#d5e1ee"
                  stroke="#bbc9dc"
                />
                <polygon
                  points={poly([
                    [side * 3.46, -0.17, z + 0.55],
                    [side * 3.46, 0.2, z + 0.55],
                    [side * 3.46, 0.2, z - 0.55],
                    [side * 3.46, -0.17, z - 0.55],
                  ])}
                  fill="#25365b"
                  stroke="#aab6cf"
                  strokeWidth="2"
                />
                <text
                  className="corridor-static-plate"
                  x={plate[0]}
                  y={plate[1] + scale * 0.07}
                  textAnchor="middle"
                  fill="#fff"
                  fontFamily="Inter,Arial,sans-serif"
                  fontWeight="500"
                  fontSize={scale * (name.length > 5 ? 0.09 : portrait ? 0.27 : 0.17)}
                >
                  {name}
                </text>
                <path
                  d={`M${project(side * 3.4, -0.35, z + 0.65).join(',')}L${project(side * 3.4, -0.85, z + 0.65).join(',')}`}
                  stroke="#a5b3ca"
                  strokeWidth={Math.max(1, scale * 0.025)}
                  strokeLinecap="round"
                />
                <path
                  d={`M${project(side * 3.43, -0.63, z - 1.2).join(',')}L${project(side * 3.43, -0.63, z - 3.4).join(',')}`}
                  stroke="#b7c2d6"
                  strokeWidth={Math.max(1, scale * 0.035)}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </g>
      ))}
      {[0, -3, -6, -9, -12, -16, -21, -27].map((z) => (
        <g key={z}>
          <path
            d={`M${project(-3.7, 1.84, z).join(',')}L${project(3.7, 1.84, z).join(',')}`}
            stroke="#dce2ed"
          />
          <polygon
            points={poly([
              [-0.85, 1.83, z + 0.25],
              [0.85, 1.83, z + 0.25],
              [0.85, 1.83, z - 0.25],
              [-0.85, 1.83, z - 0.25],
            ])}
            fill="#fff"
          />
          <path
            d={`M${project(-3.7, -1.64, z).join(',')}L${project(3.7, -1.64, z).join(',')}`}
            stroke="#dfe5f0"
          />
        </g>
      ))}
    </svg>
  );
}
