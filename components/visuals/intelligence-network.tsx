'use client';

import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

const points: [number, number, number][] = [
  [-3.4, 0.05, 0],
  [-2.6, 1, -0.2],
  [-2.15, -1.2, 0.3],
  [2.8, 1.5, -0.2],
  [3.25, -0.85, 0.1],
];
function Graph({ reduced }: { reduced: boolean }) {
  const center = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (center.current && !reduced) {
      center.current.rotation.y = clock.elapsedTime * 0.3;
      center.current.rotation.z = Math.sin(clock.elapsedTime * 0.5) * 0.1;
    }
  });
  return (
    <group>
      {points.map((point, i) => (
        <group key={i}>
          <Line
            points={[[0, 0, 0], point]}
            color="#9aa88f"
            lineWidth={0.7}
            transparent
            opacity={0.5}
          />
          <Line
            points={[point, points[(i + 1) % points.length]]}
            color="#bdc8b4"
            lineWidth={0.5}
            transparent
            opacity={0.35}
          />
          <mesh position={point}>
            <icosahedronGeometry args={[i % 2 ? 0.085 : 0.075, i % 2 ? 0 : 2]} />
            <meshStandardMaterial
              color={i % 2 ? '#b1c09b' : '#637a56'}
              metalness={0.2}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
      <mesh ref={center}>
        <icosahedronGeometry args={[0.19, 2]} />
        <meshStandardMaterial color="#718656" metalness={0.2} roughness={0.3} />
      </mesh>
    </group>
  );
}
class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function IntelligenceNetwork() {
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '100px',
    });
    if (root.current) observer.observe(root.current);
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2');
      setSupported(!!context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setSupported(false);
    }
    return () => observer.disconnect();
  }, []);
  return (
    <div className="intelligence-network" ref={root} aria-hidden="true">
      <svg className="network-fallback" viewBox="0 0 1000 400">
        <g stroke="#9eae93" strokeWidth=".8" fill="none">
          <path d="M500 200 130 195 220 90 815 52 850 305 265 340 500 200 815 52M500 200 850 305M500 200 220 90" />
        </g>
        {[
          [500, 200],
          [130, 195],
          [220, 90],
          [815, 52],
          [850, 305],
          [265, 340],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i === 0 ? 11 : 5} fill="#849975" />
        ))}
      </svg>
      {supported && (
        <WebGLBoundary>
          <Canvas
            orthographic
            camera={{ position: [0, 0, 10], zoom: 100 }}
            dpr={[1, 1.5]}
            frameloop={visible && !reduced ? 'always' : 'demand'}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={2} />
            <directionalLight position={[2, 5, 3]} intensity={3} />
            <Graph reduced={!!reduced} />
          </Canvas>
        </WebGLBoundary>
      )}
    </div>
  );
}
