'use client';

import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, Sphere } from '@react-three/drei';
import * as THREE from 'three';

const nodes: [number, number, number][] = [
  [0, 1.55, 0], [1.4, .65, .4], [1.2, -.9, -.5], [0, -1.5, .4],
  [-1.4, -.7, -.2], [-1.3, .8, .5], [.4, .4, 1.3], [-.45, -.3, -1.3],
];

function Network({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current && !reduced) group.current.rotation.y += delta * .12;
  });
  return <Float speed={reduced ? 0 : 1.4} rotationIntensity={.08} floatIntensity={.25}>
    <group ref={group} rotation={[.15, .3, -.12]}>
      <Sphere args={[.82, 48, 48]}>
        <meshPhysicalMaterial color="#277cf6" metalness={.25} roughness={.2} clearcoat={1} />
      </Sphere>
      <mesh rotation={[Math.PI / 2.6, .1, 0]}>
        <torusGeometry args={[1.85, .012, 12, 120]} />
        <meshBasicMaterial color="#87b5f1" transparent opacity={.65} />
      </mesh>
      <mesh rotation={[-.3, .6, .7]}>
        <torusGeometry args={[1.85, .012, 12, 120]} />
        <meshBasicMaterial color="#87b5f1" transparent opacity={.5} />
      </mesh>
      {nodes.map((point, i) => <group key={i}>
        <Line points={[[0, 0, 0], point]} color="#8bbbf0" lineWidth={1} transparent opacity={.5} />
        <Sphere position={point} args={[i % 3 === 0 ? .17 : .1, 24, 24]}>
          <meshStandardMaterial color={i % 3 === 0 ? '#77f2c2' : '#568fea'} metalness={.15} roughness={.25} />
        </Sphere>
      </group>)}
    </group>
  </Float>;
}

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function CareNetwork() {
  const [supported, setSupported] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2');
      setSupported(!!context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { setSupported(false); }
  }, []);
  return <div className="network" aria-hidden="true">
    <div className="network-fallback"><span /><i /><b /></div>
    {supported && <WebGLBoundary><Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.6], fov: 45 }} gl={{ antialias: true, alpha: true }} frameloop={reduced ? 'demand' : 'always'}>
      <ambientLight intensity={1.8} />
      <directionalLight position={[4, 5, 3]} intensity={4} />
      <pointLight position={[-3, -2, 2]} intensity={8} color="#79efcb" />
      <Network reduced={reduced} />
    </Canvas></WebGLBoundary>}
  </div>;
}
