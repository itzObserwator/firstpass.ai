'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { site, trust } from '@/content/firstpass';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { Reveal } from '@/components/animation/reveal';

gsap.registerPlugin(useGSAP);

const nodes = [
  { x: 115, y: 210, label: trust.groups[2].title, detail: trust.groups[2].items[0] },
  { x: 230, y: 350, label: trust.groups[1].items[0], detail: trust.groups[1].items[1] },
  { x: 825, y: 55, label: trust.groups[1].title, detail: trust.groups[1].items[2] },
  { x: 870, y: 350, label: trust.groups[0].title, detail: trust.groups[0].items[0] },
];

/** Four independent spokes, with labels in HTML so the diagram remains readable. */
export default function IntelligenceNetwork() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  useGSAP(
    () => {
      if (!root.current || reduced) return;
      const scope = root.current;
      gsap.set('.intelligence-core', { scale: 0.6, opacity: 0, transformOrigin: 'center' });
      gsap.set('.intelligence-spoke', { strokeDashoffset: 1 });
      gsap.set('.intelligence-node', {
        opacity: 0,
        scale: 0.25,
        transformOrigin: 'center',
        transformBox: 'fill-box',
      });
      gsap.set('.intelligence-annotation', { opacity: 0, y: 8 });
      gsap.set('.intelligence-depth', { opacity: 0 });
      gsap.set('.intelligence-connections', { scale: 0.65, transformOrigin: '53% 50%' });
      const timeline = gsap.timeline({
        paused: true,
        defaults: { ease: 'power3.out' },
      });
      timeline
        .to('.intelligence-connections', { scale: 1, duration: 1.65 }, 0)
        .to('.intelligence-depth', { opacity: 1, duration: 1 }, 0.4)
        .to('.intelligence-core', { scale: 1, opacity: 1, duration: 0.85 }, 0)
        .to(
          '.intelligence-spoke',
          {
            strokeDashoffset: 0,
            autoRound: false,
            ease: 'none',
            duration: 1.15,
            stagger: 0.12,
          },
          0.18,
        )
        .to(
          '.intelligence-node',
          {
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.12,
            transformOrigin: 'center',
            transformBox: 'fill-box',
          },
          0.48,
        )
        .to(
          '.intelligence-annotation',
          { opacity: 1, y: 0, duration: 0.65, stagger: 0.1 },
          0.75,
        );
      // Earlier sections add pin spacing after mount. Read the current viewport
      // position on every scroll, so arrival cannot finish against stale offsets.
      timeline.eventCallback('onUpdate', () => {
        scope.dataset.renderProgress = timeline.progress().toFixed(3);
      });
      const seek = gsap.quickTo(timeline, 'progress', { duration: 0.45, ease: 'power2.out' });
      let previousProgress = -1;
      const syncEntrance = () => {
        const progress = gsap.utils.clamp(
          0,
          1,
          (innerHeight * 0.65 - scope.getBoundingClientRect().top) / (innerHeight * 0.43),
        );
        if (progress === previousProgress) return;
        previousProgress = progress;
        scope.dataset.entryProgress = progress.toFixed(3);
        seek(progress);
      };
      syncEntrance();
      // Project the entire plane, not just its outline. Nodes, depth markers,
      // labels, and every connecting edge share the same moving coordinates.
      const edges = [...scope.querySelectorAll<SVGPathElement>('.intelligence-spoke')];
      const positions = [
        ...scope.querySelectorAll<SVGGElement>('.intelligence-node-position'),
      ];
      const labels = [...scope.querySelectorAll<HTMLElement>('.intelligence-label')];
      const markers = [...scope.querySelectorAll<SVGRectElement>('.intelligence-depth rect')];
      const frame = scope.querySelector<SVGPathElement>('.intelligence-frame')!;
      const links = scope.querySelector<SVGPathElement>('.intelligence-depth-link')!;
      const depth = [
        [175, 140],
        [790, 12],
        [830, 390],
        [220, 342],
      ];
      const project = (x: number, y: number, time: number, z: number) => {
        const yaw = Math.sin(time * 0.48) * 0.3;
        const pitch = Math.sin(time * 0.39) * 0.2;
        const roll = Math.sin(time * 0.32) * 0.045;
        const dx = x - 530,
          dy = y - 210;
        const rx = dx * Math.cos(yaw) + z * Math.sin(yaw);
        const rz = -dx * Math.sin(yaw) + z * Math.cos(yaw);
        const ry = dy * Math.cos(pitch) - rz * Math.sin(pitch);
        const perspective = 1500 / (1500 + dy * Math.sin(pitch) + rz * Math.cos(pitch) - z);
        return [
          530 + (rx * Math.cos(roll) - ry * Math.sin(roll)) * perspective,
          210 + (rx * Math.sin(roll) + ry * Math.cos(roll)) * perspective,
        ];
      };
      const renderPlane = (time: number) => {
        const points = nodes.map((node) => project(node.x, node.y, time, 0));
        const back = depth.map(([x, y]) => project(x, y, time, -100));
        points.forEach(([x, y], i) => {
          edges[i].setAttribute('d', `M530 210L${x} ${y}`);
          positions[i].setAttribute(
            'transform',
            `translate(${x - nodes[i].x} ${y - nodes[i].y})`,
          );
          labels[i].style.left = `${x / 10}%`;
          labels[i].style.top = `${y / 4.2}%`;
        });
        frame.setAttribute(
          'd',
          back.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z',
        );
        markers.forEach((marker, i) => {
          const [x, y] = back[i];
          marker.setAttribute('x', `${x - 4}`);
          marker.setAttribute('y', `${y - 4}`);
          marker.setAttribute(
            'transform',
            `rotate(${-14 + Math.sin(time * 0.48) * 28} ${x} ${y})`,
          );
        });
        links.setAttribute(
          'd',
          points
            .map(
              ([x, y], i) =>
                `M${x} ${y}L${back[i === 1 ? 3 : i === 2 ? 1 : i === 3 ? 2 : 0].join(' ')}`,
            )
            .join(' '),
        );
        scope.dataset.motionTime = time.toFixed(2);
      };
      let elapsed = 0;
      let last = 0;
      const tick = () => {
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;
        renderPlane(elapsed);
      };
      const rotation = gsap.to('.intelligence-core-symbol', {
        rotation: 360,
        svgOrigin: '530 210',
        duration: 14,
        ease: 'none',
        repeat: -1,
        paused: true,
      });
      const stopTracking = () => {
        window.removeEventListener('scroll', syncEntrance);
        window.removeEventListener('resize', syncEntrance);
        gsap.ticker.remove(tick);
      };
      // Only measure the diagram while it is in view. Sync at both edges so
      // a jump or reverse scroll still restores the right entrance pose.
      let disposed = false;
      const observer = new IntersectionObserver((entries) => {
        if (disposed) return;
        const entry = entries[entries.length - 1];
        syncEntrance();
        rotation.paused(!entry.isIntersecting);
        if (entry.isIntersecting) {
          last = performance.now();
          window.addEventListener('scroll', syncEntrance, { passive: true });
          window.addEventListener('resize', syncEntrance);
          gsap.ticker.add(tick);
        } else {
          stopTracking();
        }
      });
      observer.observe(scope);
      const move = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const box = scope.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width - 0.5) * 10;
        const y = ((event.clientY - box.top) / box.height - 0.5) * 6;
        gsap.to(scope.querySelector('.intelligence-diagram'), {
          x,
          y,
          duration: 0.6,
          overwrite: 'auto',
        });
      };
      const leave = () =>
        gsap.to(scope.querySelector('.intelligence-diagram'), {
          x: 0,
          y: 0,
          duration: 0.8,
          overwrite: 'auto',
        });
      scope.addEventListener('pointermove', move);
      scope.addEventListener('pointerleave', leave);
      return () => {
        disposed = true;
        observer.disconnect();
        stopTracking();
        renderPlane(0);
        scope.removeEventListener('pointermove', move);
        scope.removeEventListener('pointerleave', leave);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div className="intelligence-architecture" ref={root}>
      <div className="intelligence-grid" aria-hidden="true" />
      <div className="intelligence-diagram">
        <svg className="intelligence-connections" viewBox="0 0 1000 420" aria-hidden="true">
          <defs>
            <radialGradient id="intelligence-satellite" cx="30%" cy="20%" r="90%">
              <stop stopColor="#b7b4c3" />
              <stop offset="1" stopColor="#777386" />
            </radialGradient>
            <radialGradient id="intelligence-orb" cx="32%" cy="24%" r="78%">
              <stop offset="0" stopColor="#c9c2f6" />
              <stop offset="0.18" stopColor="#aba1db" />
              <stop offset="0.55" stopColor="#8070b5" />
              <stop offset="1" stopColor="#51416e" />
            </radialGradient>
            <radialGradient id="intelligence-aura">
              <stop stopColor="#b8afff" stopOpacity=".45" />
              <stop offset="1" stopColor="#b8afff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="intelligence-depth">
            <path className="intelligence-frame" d="M175 140L790 12L830 390L220 342Z" />
            <path
              className="intelligence-depth-link"
              d="M115 210L175 140 M230 350L530 210 M825 55L790 12 M870 350L830 390"
            />
            {[
              [175, 140],
              [790, 12],
              [830, 390],
            ].map(([x, y]) => (
              <rect
                key={x}
                x={x - 4}
                y={y - 4}
                width="8"
                height="8"
                fill="#f4f3f7"
                stroke="#c3bfce"
                strokeWidth=".7"
                transform={`rotate(-14 ${x} ${y})`}
              />
            ))}
          </g>
          {nodes.map((node, index) => (
            <g key={node.label}>
              <path
                className={`intelligence-spoke ${index === 1 ? 'intelligence-spoke-dotted' : ''}`}
                pathLength="1"
                strokeDasharray="1"
                d={`M530 210 L${node.x} ${node.y}`}
              />
              <g className="intelligence-node-position">
                <g className="intelligence-node">
                  {index === 0 ? (
                    <path
                      d={`M${node.x} ${node.y - 8}l7 5-3 9h-9l-3-9Z`}
                      fill="url(#intelligence-orb)"
                    />
                  ) : index === 1 ? (
                    <rect
                      x={node.x - 9}
                      y={node.y - 9}
                      width="18"
                      height="18"
                      fill="#f5f4f8"
                      stroke="#bab5c8"
                      strokeWidth=".75"
                    />
                  ) : (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="7"
                      fill="url(#intelligence-satellite)"
                    />
                  )}
                </g>
              </g>
            </g>
          ))}
          <g className="intelligence-core">
            <circle
              className="intelligence-halo"
              cx="530"
              cy="210"
              r="32"
              fill="url(#intelligence-aura)"
            />
            <path
              className="intelligence-brackets"
              d="M489 190V169H510 M550 169H571V190 M571 230V251H550 M510 251H489V230"
            />
            <circle cx="530" cy="210" r="13" fill="url(#intelligence-orb)" />
            <path
              className="intelligence-core-symbol"
              d="M525 207h5v5h-5z M530 211h5v5h-5z"
              fill="#fff"
              opacity=".9"
            />
          </g>
        </svg>
        <div className="intelligence-core-label intelligence-annotation">
          <span>{site.name}</span>
          <p>{trust.description}</p>
        </div>
        {nodes.map((node, index) => (
          <div
            className={`intelligence-annotation intelligence-label intelligence-label-${index}`}
            style={{ left: `${node.x / 10}%`, top: `${node.y / 4.2}%` }}
            key={node.label}
          >
            <span>{node.label}</span>
            <small>{node.detail}</small>
          </div>
        ))}
      </div>
      <Reveal className="intelligence-mobile-description" mobileText mobileOnly>
        <p>{trust.description}</p>
      </Reveal>
    </div>
  );
}
