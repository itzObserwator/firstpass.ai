'use client';
import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import CorridorScene from './corridor-scene';
import { CorridorStatic } from './corridor-static';

class CorridorBoundary extends Component<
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

/** Real Three.js corridor on desktop; projected geometry remains available without WebGL. */
export function HospitalCorridor() {
  const reduced = useMotionPreference();
  const [enabled, setEnabled] = useState(false),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(min-width:801px) and (hover:hover) and (pointer:fine)');
    const update = () => {
      if (reduced || !media.matches) {
        setEnabled(false);
        setReady(false);
        return;
      }
      try {
        const probe = document.createElement('canvas');
        const context = probe.getContext('webgl2');
        setEnabled(Boolean(context));
        context?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        setEnabled(false);
      }
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [reduced]);
  const active = enabled && !reduced && !failed;
  return (
    <div
      className={`hero-corridor ${active && ready ? 'is-model-ready' : ''}`}
      data-model-mode={active ? (ready ? 'model' : 'loading') : 'static'}
      aria-hidden="true"
    >
      <CorridorStatic />
      <CorridorStatic portrait />
      {active && (
        <div className="corridor-model-layer">
          <CorridorBoundary onFailure={onFailure}>
            <Canvas
              frameloop="demand"
              shadows
              camera={{ position: [0, 0.45, 5.6], fov: 52, near: 0.1, far: 65 }}
              dpr={[1, 1.5]}
              gl={{ alpha: false, antialias: true, powerPreference: 'low-power' }}
            >
              <CorridorScene onReady={onReady} onFailure={onFailure} />
            </Canvas>
          </CorridorBoundary>
        </div>
      )}
    </div>
  );
}
