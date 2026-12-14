'use client';
import { Component, Suspense, useCallback, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import HospitalWalkScene from './hospital-walk-scene';
import { HospitalFinish } from './hospital-finish';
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
export default function HospitalWalkModel() {
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  return (
    <div
      className={`hospital-model ${ready ? 'is-ready' : ''}`}
      data-model-mode={failed ? 'static' : ready ? 'model' : 'loading'}
      aria-hidden="true"
    >
      {!failed && (
        <ModelBoundary onFailure={onFailure}>
          <Canvas
            frameloop="demand"
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [0, 1.65, 6], fov: 56, near: 0.08, far: 140 }}
            gl={{ antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true }}
          >
            <Suspense fallback={null}>
              <HospitalWalkScene onReady={onReady} onFailure={onFailure} />
              <HospitalFinish />
            </Suspense>
          </Canvas>
        </ModelBoundary>
      )}
    </div>
  );
}
