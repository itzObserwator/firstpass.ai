'use client';
import { useLayoutEffect, useMemo, type ReactNode } from 'react';
import { createPortal, useThree } from '@react-three/fiber';
import { CubeCamera, HalfFloatType, Scene, WebGLCubeRenderTarget } from 'three';

/** One local light capture; no HDR, EXR, gain-map or WebGPU loaders are needed. */
export function HospitalEnvironment({ children }: { children: ReactNode }) {
  const { gl, scene, invalidate } = useThree();
  const capture = useMemo(() => {
    const target = new WebGLCubeRenderTarget(128, { type: HalfFloatType });
    return { target, scene: new Scene(), camera: new CubeCamera(1, 1000, target) };
  }, []);
  useLayoutEffect(() => {
    const previous = scene.environment;
    const intensity = scene.environmentIntensity;
    const autoClear = gl.autoClear;
    try {
      gl.autoClear = true;
      capture.camera.update(gl, capture.scene);
    } finally {
      gl.autoClear = autoClear;
    }
    scene.environment = capture.target.texture;
    scene.environmentIntensity = 0.65;
    invalidate();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = intensity;
      capture.target.dispose();
    };
  }, [capture, gl, scene, invalidate]);
  return createPortal(children, capture.scene);
}
