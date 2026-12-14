'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

type V3 = [number, number, number];
function Block({
  position,
  size,
  color = '#f3f5fa',
  metalness = 0,
  roughness = 0.8,
}: {
  position: V3;
  size: V3;
  color?: string;
  metalness?: number;
  roughness?: number;
}) {
  return (
    <mesh position={position} receiveShadow castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}
function Plate({ side, z, label }: { side: number; z: number; label: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#233555';
    c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = '#8d9db7';
    c.lineWidth = 6;
    c.strokeRect(12, 12, 1000, 232);
    c.fillStyle = '#fafbff';
    let size = 168;
    c.font = `500 ${size}px Arial`;
    while (c.measureText(label).width > 870) {
      size -= 4;
      c.font = `500 ${size}px Arial`;
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 512, 137);
    for (const x of [28, 996])
      for (const y of [28, 228]) {
        c.beginPath();
        c.arc(x, y, 6, 0, Math.PI * 2);
        c.fillStyle = '#bdc9db';
        c.fill();
      }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [label]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group
      position={[side * 3.44, 0.02, z]}
      rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
    >
      <Block
        position={[0, 0, -0.025]}
        size={[1.17, 0.37, 0.055]}
        color="#a8b4c9"
        metalness={0.55}
        roughness={0.4}
      />
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[1.12, 0.32]} />
        <meshStandardMaterial map={texture} roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  );
}
function Door({ side, z, label }: { side: number; z: number; label: string }) {
  return (
    <group>
      <Block
        position={[side * 3.61, -0.18, z]}
        size={[0.1, 2.88, 2.04]}
        color="#c3ccda"
        metalness={0.25}
      />
      <Block position={[side * 3.55, -0.2, z]} size={[0.085, 2.72, 1.86]} color="#e1e7ed" />
      <Block
        position={[side * 3.48, 0.73, z]}
        size={[0.025, 0.78, 1.55]}
        color="#cedde8"
        metalness={0.15}
        roughness={0.35}
      />
      <Block
        position={[side * 3.48, -0.29, z + 0.82]}
        size={[0.04, 2.62, 0.035]}
        color="#aebbd0"
        metalness={0.55}
      />
      <Block
        position={[side * 3.48, -0.29, z - 0.82]}
        size={[0.04, 2.62, 0.035]}
        color="#aebbd0"
        metalness={0.55}
      />
      <mesh position={[side * 3.35, -0.59, z + 0.62]}>
        <cylinderGeometry args={[0.027, 0.027, 0.53, 10]} />
        <meshStandardMaterial color="#aab7cb" metalness={0.7} roughness={0.3} />
      </mesh>
      {[-0.79, -0.39].map((y) => (
        <Block
          key={y}
          position={[side * 3.41, y, z + 0.62]}
          size={[0.15, 0.035, 0.035]}
          color="#b6c1d2"
          metalness={0.65}
        />
      ))}
      <Plate side={side} z={z} label={label} />
    </group>
  );
}
function Wall({ side }: { side: number }) {
  const labels =
    side < 0
      ? ['ICU', 'LAB', 'CONSULTATION', 'DIAGNOSTICS']
      : ['OPD', 'RADIOLOGY', 'PHARMACY', 'RECOVERY'];
  return (
    <group>
      <Block
        position={[side * 3.76, 0.1, -12]}
        size={[0.22, 3.5, 38]}
        color={side < 0 ? '#f0f3f9' : '#e8edf5'}
      />
      <Block position={[side * 3.62, -1.51, -12]} size={[0.035, 0.18, 36]} color="#c9d2e1" />
      {[0, -4.8, -9.6, -14.4].map((z, i) => (
        <group key={z}>
          <Door side={side} z={z} label={labels[i]} />
          <mesh position={[side * 3.42, -0.63, z - 2.5]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 2.35, 12]} />
            <meshStandardMaterial color="#b7c3d5" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Procedural hospital geometry. Camera and wall groups respond to one scroll signal. */
export default function CorridorScene({
  onReady,
  onFailure,
}: {
  onReady: () => void;
  onFailure: () => void;
}) {
  const left = useRef<THREE.Group>(null),
    right = useRef<THREE.Group>(null);
  const goal = useRef(0),
    current = useRef(0),
    first = useRef(true);
  const { camera, invalidate, gl } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.12, -12);
    camera.updateProjectionMatrix();
    const hero = gl.domElement.closest('.hero-section') as HTMLElement;
    const sync = () => {
      goal.current = Number(hero?.dataset.corridorProgress || 0);
      invalidate();
    };
    const lose = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    hero?.addEventListener('corridor-depth', sync);
    gl.domElement.addEventListener('webglcontextlost', lose);
    sync();
    return () => {
      hero?.removeEventListener('corridor-depth', sync);
      gl.domElement.removeEventListener('webglcontextlost', lose);
    };
  }, [camera, invalidate, gl, onFailure]);
  useFrame((_, delta) => {
    current.current = THREE.MathUtils.damp(
      current.current,
      goal.current,
      6,
      Math.min(delta, 0.05),
    );
    const p = current.current;
    camera.position.z = 5.6 - p * 1.6;
    camera.lookAt(0, 0.12, -12);
    if (left.current) left.current.position.x = -p * 0.9;
    if (right.current) right.current.position.x = p * 0.9;
    const host = gl.domElement.closest('.hero-corridor') as HTMLElement;
    if (host) {
      host.dataset.modelProgress = p.toFixed(3);
      host.dataset.cameraZ = camera.position.z.toFixed(3);
      host.dataset.wallSpread = (p * 0.9).toFixed(3);
    }
    if (first.current) {
      first.current = false;
      onReady();
    }
    if (Math.abs(p - goal.current) > 0.0002) invalidate();
  });
  return (
    <>
      <color attach="background" args={['#f5f7fc']} />
      <fog attach="fog" args={['#f4f7fc', 23, 46]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={['#ffffff', '#c9d4e9', 1.8]} />
      <directionalLight
        position={[-3, 5, 5]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.025}
      >
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.1, 40]} />
      </directionalLight>
      <Block
        position={[0, -1.73, -12]}
        size={[7.6, 0.16, 38]}
        color="#e6ebf4"
        roughness={0.48}
      />
      <Block position={[0, 1.94, -12]} size={[7.6, 0.16, 38]} color="#f6f8fc" />
      <group ref={left}>
        <Wall side={-1} />
      </group>
      <group ref={right}>
        <Wall side={1} />
      </group>
      {[2, -1, -4, -7, -10, -13, -16, -20, -24, -28].map((z) => (
        <group key={z}>
          <Block position={[0, 1.845, z]} size={[1.72, 0.025, 0.5]} color="#fff" />
          <mesh position={[0, 1.82, z]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.65, 0.43]} />
            <meshStandardMaterial color="#fff" emissive="#f5f7ff" emissiveIntensity={1.1} />
          </mesh>
          <pointLight
            position={[0, 1.5, z]}
            color="#f7f9ff"
            intensity={4.5}
            distance={6}
            decay={2}
          />
          <Block position={[0, 1.845, z + 1.4]} size={[7.4, 0.009, 0.012]} color="#d9e0ed" />
          <Block position={[0, -1.642, z + 1.4]} size={[7.4, 0.006, 0.009]} color="#d4deed" />
        </group>
      ))}
      {[-1.2, 1.2].map((x) => (
        <Block key={x} position={[x, 1.845, -12]} size={[0.012, 0.009, 37]} color="#dde4ee" />
      ))}
      <Block position={[0, 0.05, -30]} size={[7.3, 3.4, 0.1]} color="#f6f9ff" />
      <mesh position={[0, 0.12, -29.9]}>
        <planeGeometry args={[3.8, 2.7]} />
        <meshBasicMaterial color="#fff" />
      </mesh>
    </>
  );
}
