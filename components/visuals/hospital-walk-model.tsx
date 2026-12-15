'use client';
import { Component, Suspense, lazy, useCallback, useState, type ReactNode } from 'react';
import { SceneCanvas } from './scene-canvas';
import HospitalWalkScene from './hospital-walk-scene';
const HospitalFinish = lazy(() =>
  import('./hospital-finish').then((module) => ({ default: module.HospitalFinish })),
);
class ModelBoundary extends Component<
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
export default function HospitalWalkModel({ compact = false }: { compact?: boolean }) {
  const [ready, setReady] = useState(false),
    [prepared, setPrepared] = useState(false),
    [failed, setFailed] = useState(false);
  const onPrepared = useCallback(() => setPrepared(true), []);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  return (
    <div
      className={`hospital-model ${ready ? 'is-ready' : ''}`}
      data-render-quality={compact ? 'compact' : 'full'}
      data-model-mode={failed ? 'static' : ready ? 'model' : 'loading'}
      aria-hidden="true"
    >
      {!failed && (
        <ModelBoundary onFailure={onFailure}>
          <SceneCanvas
            onFailure={onFailure}
            options={{
              frameloop: prepared ? 'demand' : 'never',
              shadows: true,
              dpr: compact ? 1.25 : [1, 1.5],
              camera: { position: [0, 1.65, 6], fov: compact ? 70 : 56, near: 0.08, far: 140 },
              gl: {
                antialias: true,
                powerPreference: 'low-power',
                preserveDrawingBuffer: !compact,
              },
            }}
          >
            <Suspense fallback={null}>
              <HospitalWalkScene
                compact={compact}
                onReady={onReady}
                onPrepared={onPrepared}
                onFailure={onFailure}
              />
              {!compact && <HospitalFinish />}
            </Suspense>
          </SceneCanvas>
        </ModelBoundary>
      )}
    </div>
  );
}
