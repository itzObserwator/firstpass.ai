'use client';

import type { RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

type HoverPlane = {
  element: HTMLElement;
  depth: number;
  turn: number;
  pose: { x: number; y: number; lift: number };
};

/** Each card has its own damped pose; scroll reveals retain their transforms. */
export function useReelHover(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        '(hover: hover) and (pointer: fine) and (min-width: 801px) and (prefers-reduced-motion: no-preference)',
        () => {
          const scene = root.current!;
          const anchor = scene.querySelector<HTMLElement>('.pillar-surface-anchor')!;
          const surface = scene.querySelector<HTMLElement>('.pillar-surface-destination')!;
          const planes: HoverPlane[] = [
            { element: surface, depth: 0.5, turn: 1, pose: { x: 0, y: 0, lift: 0 } },
            ...Array.from(
              scene.querySelectorAll<HTMLElement>(
                '.pillar-float-card, .branch-note, .pillar-copy',
              ),
            ).map((element) => ({
              element,
              depth: element.matches('.pillar-copy') ? 0.75 : 1.3,
              turn: 1,
              pose: { x: 0, y: 0, lift: 0 },
            })),
          ];
          let hovered: HTMLElement | null = null;
          let hoverBox: DOMRect | null = null;
          const clamp = gsap.utils.clamp(-1, 1);
          function paint({ element, depth, turn, pose }: HoverPlane) {
            const rx = -pose.y * 9 * turn;
            const ry = pose.x * 14 * turn;
            const angle = Math.hypot(rx, ry);
            // GSAP normalizes individual transforms to inline 'none' while
            // preparing the scroll reveal. Explicitly restore our independent
            // hover layer after that normalization, without touching transform.
            element.style.rotate = 'var(--reel-turn, 0deg)';
            element.style.translate =
              'var(--reel-x, 0px) var(--reel-y, 0px) var(--reel-z, 0px)';
            element.style.setProperty('--reel-z', `${(pose.lift * 3).toFixed(3)}px`);
            element.style.setProperty(
              '--reel-turn',
              angle < 0.001
                ? '0deg'
                : `${rx.toFixed(4)} ${ry.toFixed(4)} 0 ${angle.toFixed(4)}deg`,
            );
            element.style.setProperty('--reel-x', `${(pose.x * 7 * depth).toFixed(3)}px`);
            element.style.setProperty(
              '--reel-y',
              `${(pose.y * 5 * depth - pose.lift).toFixed(3)}px`,
            );
            element.style.setProperty('--reel-light-x', `${(50 + pose.x * 35).toFixed(2)}%`);
            element.style.setProperty('--reel-light-y', `${(50 + pose.y * 35).toFixed(2)}%`);
            element.dataset.pointerActive = String(element === hovered);
          }
          function reset() {
            hovered = null;
            hoverBox = null;
            for (const plane of planes)
              gsap.to(plane.pose, {
                x: 0,
                y: 0,
                lift: 0,
                duration: 0.35,
                ease: 'power2.out',
                overwrite: true,
                onUpdate: () => paint(plane),
              });
          }
          function move(event: PointerEvent) {
            if (event.pointerType === 'touch' || !scene.closest('.is-surface-settled')) return;
            const box = anchor.getBoundingClientRect();
            let next =
              event.target instanceof Element
                ? event.target.closest<HTMLElement>(
                    '.pillar-float-card, .branch-note, .pillar-copy, .pillar-surface-destination',
                  )
                : null;
            // Keep a small edge tolerance so a lifted card cannot toggle hover off.
            if (
              !next &&
              hovered &&
              hoverBox &&
              event.clientX >= hoverBox.left - 8 &&
              event.clientX <= hoverBox.right + 8 &&
              event.clientY >= hoverBox.top - 8 &&
              event.clientY <= hoverBox.bottom + 8
            )
              next = hovered;
            if (next !== hovered) {
              hovered = next;
              hoverBox = next?.getBoundingClientRect() ?? null;
            }
            const globalX = clamp(
              (event.clientX - box.left - box.width / 2) / (innerWidth * 0.4),
            );
            const globalY = clamp(
              (event.clientY - box.top - box.height / 2) / (innerHeight * 0.45),
            );
            for (const plane of planes) {
              const active = plane.element === hovered;
              const follow = plane.element === surface ? 1 : 0.35;
              const x =
                active && hoverBox
                  ? clamp(((event.clientX - hoverBox.left) / hoverBox.width) * 2 - 1) * 0.9 +
                    globalX * 0.1
                  : globalX * follow;
              const y =
                active && hoverBox
                  ? clamp(((event.clientY - hoverBox.top) / hoverBox.height) * 2 - 1) * 0.9 +
                    globalY * 0.1
                  : globalY * follow;
              gsap.to(plane.pose, {
                x,
                y,
                lift: active ? 5 : 0,
                duration: 0.22,
                ease: 'power2.out',
                overwrite: true,
                onUpdate: () => paint(plane),
              });
            }
          }
          scene.addEventListener('pointermove', move, { passive: true });
          scene.addEventListener('pointerleave', reset);
          window.addEventListener('blur', reset);
          window.addEventListener('scroll', reset, { passive: true });
          return () => {
            scene.removeEventListener('pointermove', move);
            scene.removeEventListener('pointerleave', reset);
            window.removeEventListener('blur', reset);
            window.removeEventListener('scroll', reset);
            for (const plane of planes) {
              gsap.killTweensOf(plane.pose);
              for (const property of [
                '--reel-turn',
                '--reel-x',
                '--reel-y',
                '--reel-z',
                '--reel-light-x',
                '--reel-light-y',
              ])
                plane.element.style.removeProperty(property);
              plane.element.style.removeProperty('rotate');
              plane.element.style.removeProperty('translate');
              delete plane.element.dataset.pointerActive;
            }
          };
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );
}
