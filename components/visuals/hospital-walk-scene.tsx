'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Lightformer } from '@react-three/drei/core/Lightformer';
import { HospitalEnvironment } from './hospital-environment';
import * as THREE from 'three';
import { HospitalBlenderAsset } from './hospital-blender-asset';

type V3 = [number, number, number];
const poses: { p: number; at: V3; look: V3 }[] = [
  { p: 0, at: [0, 1.65, 6], look: [-1.1, 1.35, -2.8] },
  { p: 0.23, at: [0.2, 1.65, 0.8], look: [-1.8, 1.3, -2.8] },
  { p: 0.36, at: [0.2, 1.65, -5], look: [4, 1.35, -10.7] },
  { p: 0.53, at: [3.1, 1.65, -8.7], look: [4.7, 1.3, -11.7] },
  { p: 0.58, at: [3, 1.65, -8.1], look: [0.2, 1.4, -13] },
  { p: 0.62, at: [0.2, 1.65, -8.2], look: [-2.9, 1.4, -19] },
  { p: 0.7, at: [0.2, 1.65, -12.3], look: [-2.9, 1.4, -19] },
  { p: 0.85, at: [-2.5, 1.65, -17.4], look: [-4.3, 1.4, -21.8] },
  { p: 1, at: [-3.7, 1.65, -18.5], look: [-4.3, 1.4, -21.8] },
];
/** Broad window light casts local shadows inside the roofed rooms. */
function WindowDaylight({ compact }: { compact: boolean }) {
  const bays = useMemo(
    () =>
      (
        [
          { at: [6.5, 3.0, 1.8], toward: [-3, 0.5, -2.8] },
          { at: [6.5, 3.0, -9.0], toward: [3.9, 0.5, -12.0] },
          { at: [-0.8, 3.1, -19.0], toward: [-4.3, 0.6, -22.2] },
        ] as { at: V3; toward: V3 }[]
      ).map(({ at, toward }) => {
        const target = new THREE.Object3D();
        target.position.set(...toward);
        return { at, target };
      }),
    [],
  );
  return bays.map(({ at, target }, index) => (
    <group key={index}>
      <primitive object={target} />
      <spotLight
        position={at}
        target={target}
        color="#fff4e3"
        intensity={index === 0 ? 48 : 24}
        angle={0.95}
        penumbra={0.8}
        distance={18}
        decay={2}
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.018}
        shadow-radius={3}
      />
    </group>
  ));
}
export default function HospitalWalkScene({
  compact = false,
  onReady,
  onPrepared,
  onFailure,
}: {
  compact?: boolean;
  onReady: () => void;
  onPrepared: () => void;
  onFailure: () => void;
}) {
  const { camera, scene, invalidate, gl } = useThree();
  // The model and lights are static. Only the visitor's camera moves. This
  // effect mounts after the GLB resolves and runs again when a resize changes
  // the lighting preset. Other resizes keep the same light-space shadow maps.
  useLayoutEffect(() => {
    const shadows = gl.shadowMap;
    const previous = shadows.autoUpdate;
    shadows.autoUpdate = false;
    shadows.needsUpdate = true;
    invalidate();
    return () => {
      shadows.autoUpdate = previous;
      shadows.needsUpdate = true;
    };
  }, [gl, compact, invalidate]);
  useEffect(() => {
    let cancelled = false;
    // Compile while the still image is visible. Parallel shader compilation avoids
    // blocking interaction on the first full hospital render.
    gl.compileAsync(scene, camera)
      .then(async () => {
        if (compact) {
          const textures = new Set<THREE.Texture>();
          scene.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            const materials = Array.isArray(object.material)
              ? object.material
              : [object.material];
            for (const material of materials) {
              const maps = material as THREE.MeshStandardMaterial;
              for (const texture of [
                maps.map,
                maps.normalMap,
                maps.roughnessMap,
                maps.metalnessMap,
                maps.emissiveMap,
                maps.alphaMap,
                maps.aoMap,
              ]) {
                if (texture) textures.add(texture);
              }
            }
          });
          // Upload one texture per task, leaving input/rendering opportunities
          // between uploads instead of one long first-frame GPU upload.
          for (const texture of textures) {
            if (cancelled) return;
            const scheduler = (
              globalThis as typeof globalThis & { scheduler?: { yield: () => Promise<void> } }
            ).scheduler;
            if (scheduler?.yield) await scheduler.yield();
            else await new Promise<void>((resolve) => setTimeout(resolve, 0));
            if (cancelled) return;
            gl.initTexture(texture);
          }
        }
        if (!cancelled) onPrepared();
      })
      .catch(() => {
        if (!cancelled) onFailure();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, compact, onPrepared, onFailure]);
  const target = useRef(0),
    current = useRef(0),
    first = useRef(true);
  const end = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const root = gl.domElement.closest('.hero-section') as HTMLElement;
    const update = () => {
      target.current = Number(root.dataset.walkProgress || 0);
      invalidate();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    root.addEventListener('patient-walk', update);
    gl.domElement.addEventListener('webglcontextlost', lost);
    update();
    return () => {
      root.removeEventListener('patient-walk', update);
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, invalidate, onFailure]);
  useFrame(({ size }, delta) => {
    if (first.current) {
      const root = gl.domElement.closest('.hero-section') as HTMLElement;
      target.current = Number(root.dataset.walkProgress || 0);
      current.current = target.current;
    }
    current.current = THREE.MathUtils.damp(
      current.current,
      target.current,
      8,
      Math.min(delta, 0.05),
    );
    const p = current.current;
    let i = poses.findIndex(
      (pose, index) => index < poses.length - 1 && p <= poses[index + 1].p,
    );
    if (i < 0) i = poses.length - 2;
    const a = poses[i],
      b = poses[i + 1];
    let t = THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1);
    t = t * t * (3 - 2 * t);
    camera.position.set(...a.at).lerp(end.set(...b.at), t);
    look.set(...a.look).lerp(end.set(...b.look), t);
    // Pan toward the reception sign only while a tall, narrow camera crops the desk.
    // Ease back onto the original path before the turn into Consultation.
    const portrait = 1 - THREE.MathUtils.smoothstep(size.width / size.height, 0.46, 0.78);
    look.x -= 1.85 * portrait * (1 - THREE.MathUtils.smoothstep(p, 0, 0.23));
    camera.lookAt(look);
    const host = gl.domElement.closest('.hospital-model') as HTMLElement;
    host.dataset.cameraZ = camera.position.z.toFixed(3);
    host.dataset.cameraX = camera.position.x.toFixed(3);
    host.dataset.cameraY = camera.position.y.toFixed(3);
    host.dataset.progress = p.toFixed(3);
    host.dataset.roofOpen = '0.000';
    if (first.current) {
      first.current = false;
      onReady();
    }
    if (Math.abs(p - target.current) > 0.0001) invalidate();
  });
  return (
    <>
      <color attach="background" args={['#f1f1ed']} />
      <fog attach="fog" args={['#eeefeb', 55, 110]} />
      <ambientLight intensity={0.22} />
      <hemisphereLight args={['#edf4ff', '#b8b9ae', 0.85]} />
      <directionalLight
        position={[9, 12, 3]}
        intensity={2.1}
        color="#fff6ea"
        castShadow
        shadow-mapSize={compact ? [1024, 1024] : [2048, 2048]}
        shadow-normalBias={0.025}
      >
        <orthographicCamera attach="shadow-camera" args={[-22, 22, 20, -20, 0.1, 80]} />
      </directionalLight>
      <WindowDaylight compact={compact} />
      {[2, -6, -14, -22].map((z) => (
        <pointLight
          key={z}
          position={[2.5, 3.1, z]}
          intensity={13}
          distance={12}
          color="#faf5e9"
          decay={2}
        />
      ))}
      {(
        [
          [-4.5, 2.6, -2.8],
          [4.8, 2.7, -11.5],
          [-4.2, 2.8, -21],
        ] as V3[]
      ).map((position, i) => (
        <pointLight
          key={`room-${i}`}
          position={position}
          intensity={8}
          distance={7}
          color="#f4f1ff"
          decay={2}
        />
      ))}
      <HospitalEnvironment>
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[8, 3, -9]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[32, 5, 1]}
        />
        <Lightformer form="rect" intensity={0.8} position={[-5, 4, 3]} scale={[7, 8, 1]} />
      </HospitalEnvironment>
      <HospitalBlenderAsset compact={compact} />
    </>
  );
}
