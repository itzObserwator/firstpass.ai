'use client';
import { Component, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createRoot, extend } from '@react-three/fiber';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  ShaderMaterial,
  SpotLight,
} from 'three';

// Both decorative scenes use external DOM controls, so they do not need Fiber's pointer-event layer.
// Explicit registration avoids Canvas's extend(THREE), which retains every Three.js constructor.
extend({
  AmbientLight,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  ShaderMaterial,
  SpotLight,
});
type Options = NonNullable<Parameters<ReturnType<typeof createRoot>['configure']>[0]>;
class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Fiber's documented createRoot API, with a responsive canvas and owned lifecycle. */
export function SceneCanvas({
  children,
  options,
  onFailure,
}: {
  children: ReactNode;
  options: Options;
  onFailure: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef({ children, options, onFailure });
  const update = useRef<(() => void) | undefined>(undefined);
  current.current = { children, options, onFailure };
  useLayoutEffect(() => {
    const element = canvas.current!;
    const root = createRoot(element);
    let disposed = false;
    const render = () => {
      if (disposed) return;
      const box = host.current!.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const latest = current.current;
      void root
        .configure({
          ...latest.options,
          onCreated(state) {
            state.gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
            latest.options.onCreated?.(state);
          },
          size: { width: box.width, height: box.height, top: box.top, left: box.left },
        })
        .then(() => {
          if (!disposed)
            root.render(
              <SceneBoundary onFailure={current.current.onFailure}>
                {current.current.children}
              </SceneBoundary>,
            );
        })
        .catch(() => {
          if (!disposed) current.current.onFailure();
        });
    };
    update.current = render;
    const observer = new ResizeObserver(render);
    observer.observe(host.current!);
    render();
    return () => {
      disposed = true;
      observer.disconnect();
      update.current = undefined;
      root.unmount();
    };
  }, []);
  useLayoutEffect(() => {
    update.current?.();
  }, [children, options]);
  return (
    <div ref={host} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas ref={canvas} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}
