'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { SceneCanvas } from './scene-canvas';
import * as THREE from 'three';
import {
  createLogoWave,
  wavePoint,
  waveVertex,
  waveFragment,
  WAVE_BUNDLES,
  WAVE_STRANDS,
} from './logo-wave-geometry';
function Flow({ onReady, onFailure }: { onReady: () => void; onFailure: () => void }) {
  const { camera, size, gl, invalidate, raycaster } = useThree();
  const active = useRef(false),
    visible = useRef(false),
    first = useRef(true);
  const geometry = useMemo(() => createLogoWave(), []);
  const shader = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWidth: { value: 0.045 },
      uRest: { value: new THREE.Color('#9eacd9') },
      uBlue: { value: new THREE.Color('#5145ed') },
      uReveal: { value: 0 },
      uRevealPoint: { value: new THREE.Vector3(-40, 0, 0) },
    }),
    [],
  );
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = size.width / 23;
    cam.updateProjectionMatrix();
    uniforms.uWidth.value = (23 / size.width) * 3.1;
    invalidate();
  }, [camera, size, uniforms, invalidate]);
  useEffect(() => {
    const host = gl.domElement.closest('.logo-wave') as HTMLElement;
    const section = host.closest('#capabilities')!;
    const leave = () => {
      if (!active.current) return;
      active.current = false;
      host.dataset.hovered = 'false';
      if (visible.current) invalidate();
    };
    const updateVisibility = (inView: boolean) => {
      visible.current = inView && !document.hidden;
      if (visible.current) {
        invalidate();
      } else {
        // Clear hover without rendering a fade on an offscreen canvas.
        leave();
        uniforms.uReveal.value = 0;
        host.dataset.reveal = '0.000';
      }
    };
    const observer = new IntersectionObserver((entries) => {
      updateVisibility(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(host);
    const visibility = () => {
      const box = host.getBoundingClientRect();
      updateVisibility(box.bottom > 0 && box.top < innerHeight);
    };
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      point = new THREE.Vector3();
    const move = (event: Event) => {
      if (!visible.current) return;
      const e = event as PointerEvent;
      if (
        (e.target as Element).closest(
          '.pillar-copy, .pillar-float-card, .branch-note, .pillar-surface-destination',
        ) ||
        !section.closest('.is-surface-settled')
      ) {
        leave();
        return;
      }
      const box = gl.domElement.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      ) {
        leave();
        return;
      }
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - box.left) / box.width) * 2 - 1,
          (-(e.clientY - box.top) / box.height) * 2 + 1,
        ),
        camera,
      );
      if (!raycaster.ray.intersectPlane(plane, point)) {
        leave();
        return;
      }
      const t = (point.x + 13.5) / 27;
      let nearest = Infinity;
      for (let b = 0; b < WAVE_BUNDLES; b++)
        for (let i = 0; i < WAVE_STRANDS; i++) {
          nearest = Math.min(
            nearest,
            Math.abs(
              wavePoint(t, (i / (WAVE_STRANDS - 1)) * 2 - 1, b, uniforms.uTime.value).y -
                point.y,
            ),
          );
        }
      if (nearest > 0.18) {
        leave();
        return;
      }
      active.current = true;
      uniforms.uRevealPoint.value.copy(point);
      host.dataset.hovered = 'true';
      invalidate();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('scroll', leave, { passive: true });
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      observer.disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('scroll', leave);
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [camera, gl, invalidate, onFailure, raycaster, uniforms]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (visible.current) uniforms.uTime.value += dt;
    uniforms.uReveal.value = THREE.MathUtils.damp(
      uniforms.uReveal.value,
      active.current ? 1 : 0,
      6,
      dt,
    );
    if (shader.current) {
      shader.current.uniforms.uTime.value = uniforms.uTime.value;
      shader.current.uniforms.uWidth.value = uniforms.uWidth.value;
      shader.current.uniforms.uReveal.value = uniforms.uReveal.value;
      shader.current.uniforms.uRevealPoint.value.copy(uniforms.uRevealPoint.value);
      shader.current.uniformsNeedUpdate = true;
    }
    const host = gl.domElement.closest('.logo-wave') as HTMLElement;
    host.dataset.reveal = uniforms.uReveal.value.toFixed(3);
    host.dataset.phase = uniforms.uTime.value.toFixed(3);
    if (first.current) {
      first.current = false;
      onReady();
    }
    if (visible.current) invalidate();
  });
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        vertexShader={waveVertex}
        fragmentShader={waveFragment}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
export default function LogoWaveModel(props: { onReady: () => void; onFailure: () => void }) {
  return (
    <SceneCanvas
      onFailure={props.onFailure}
      options={{
        orthographic: true,
        camera: { position: [0, 0, 15], zoom: 65, near: 0.1, far: 50 },
        dpr: [1, 1.75],
        frameloop: 'demand',
        gl: { alpha: true, antialias: true, preserveDrawingBuffer: true },
      }}
    >
      <Flow {...props} />
    </SceneCanvas>
  );
}
