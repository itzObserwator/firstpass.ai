'use client';
import { Suspense, lazy, memo, useCallback, useState } from 'react';
import { SceneCanvas } from './scene-canvas';
import HospitalWalkScene from './hospital-walk-scene';
const HospitalFinish = lazy(() =>
  import('./hospital-finish').then((module) => ({ default: module.HospitalFinish })),
);
function HospitalWalkModel({
  compact,
  ready,
  onReady,
  onFailure,
}: {
  compact: boolean;
  ready: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  const [prepared, setPrepared] = useState(false);
  const onPrepared = useCallback(() => setPrepared(true), []);
  return (
    <div
      className={`hospital-model ${ready ? 'is-ready' : ''}`}
      data-render-quality={compact ? 'compact' : 'full'}
      data-model-mode={ready ? 'model' : 'loading'}
      aria-hidden="true"
    >
      <SceneCanvas
        onFailure={onFailure}
        options={{
          frameloop: prepared ? 'demand' : 'never',
          shadows: true,
          dpr: compact ? 1 : [1, 1.5],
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
    </div>
  );
}

export default memo(HospitalWalkModel);
