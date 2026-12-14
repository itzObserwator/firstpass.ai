'use client';
import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
type V3 = [number, number, number];
function Part({
  at,
  size,
  color = '#e9ece9',
  metal = 0,
  radius = 0.015,
}: {
  at: V3;
  size: V3;
  color?: string;
  metal?: number;
  radius?: number;
}) {
  return (
    <RoundedBox
      position={at}
      args={size}
      radius={Math.min(radius, ...size.map((v) => v / 3))}
      smoothness={3}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} metalness={metal} roughness={metal ? 0.28 : 0.47} />
    </RoundedBox>
  );
}
function Pipe({
  at,
  length,
  radius = 0.014,
  turn = 0,
  color = '#a0abad',
}: {
  at: V3;
  length: number;
  radius?: number;
  turn?: number;
  color?: string;
}) {
  return (
    <mesh position={at} rotation={[0, 0, turn]} castShadow>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.25} />
    </mesh>
  );
}
export function ImagingGantry() {
  const shell = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 1.35,
      h = 1.36,
      r = 0.4;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
    const bore = new THREE.Path();
    bore.absarc(0, 0.04, 0.77, 0, Math.PI * 2, true);
    shape.holes.push(bore);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.9,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.075,
      bevelThickness: 0.065,
      curveSegments: 48,
    });
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => shell.dispose(), [shell]);
  return (
    <group position={[-4.3, 1.46, -22.2]}>
      <mesh geometry={shell} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#e9eae5"
          roughness={0.28}
          metalness={0.07}
          clearcoat={0.22}
          clearcoatRoughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.04, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.765, 0.765, 1.05, 80, 1, true]} />
        <meshStandardMaterial
          color="#a2abae"
          side={THREE.DoubleSide}
          roughness={0.35}
          metalness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.04, 0.975]}>
        <torusGeometry args={[0.825, 0.026, 16, 96]} />
        <meshStandardMaterial color="#9487bf" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.04, 0.956]}>
        <torusGeometry args={[0.771, 0.009, 12, 96]} />
        <meshStandardMaterial color="#eff2ef" emissive="#d5d9e5" emissiveIntensity={0.35} />
      </mesh>
      <Part at={[0, -1.31, 0.1]} size={[2.5, 0.19, 1.2]} color="#b9c3c1" radius={0.07} />
      <Part
        at={[1.085, 0.36, 0.984]}
        size={[0.2, 0.25, 0.028]}
        color="#34464d"
        radius={0.02}
      />
      <Part
        at={[1.085, 0.38, 1.002]}
        size={[0.14, 0.13, 0.004]}
        color="#839d9f"
        radius={0.004}
      />
      {[0.98, 1.06, 1.14].map((x, i) => (
        <mesh key={x} position={[x, 0.11, 0.99]}>
          <circleGeometry args={[0.022, 16]} />
          <meshStandardMaterial
            color={i === 2 ? '#9d5a58' : '#a8b4b4'}
            metalness={0.2}
            roughness={0.5}
          />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <Part
          key={i}
          at={[-1.1 + i * 0.2, 1.08, 0.984]}
          size={[0.1, 0.007, 0.005]}
          color="#a2abaa"
          radius={0.001}
        />
      ))}
      {[-1.24, 1.24].map((x) =>
        [-1.13, 1.13].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0.985]}>
            <circleGeometry args={[0.012, 12]} />
            <meshStandardMaterial color="#929b9a" metalness={0.8} roughness={0.3} />
          </mesh>
        )),
      )}
      <Part at={[-1.085, -0.65, 0.982]} size={[0.2, 0.08, 0.007]} color="#c8ceca" />
    </group>
  );
}
function Trolley() {
  return (
    <group position={[3.25, 0, -12.7]}>
      {[-0.28, 0.28].map((x) =>
        [-0.2, 0.2].map((z) => (
          <group key={`${x}-${z}`}>
            <Pipe at={[x, 0.5, z]} length={0.8} radius={0.014} />
            <mesh position={[x, 0.065, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
              <meshStandardMaterial color="#49575b" roughness={0.6} />
            </mesh>
          </group>
        )),
      )}
      {[0.22, 0.53, 0.87].map((y) => (
        <group key={y}>
          <Part
            at={[0, y, 0]}
            size={[0.63, 0.027, 0.48]}
            color="#c2cbcb"
            metal={0.8}
            radius={0.022}
          />
          <Part
            at={[0, y + 0.03, -0.235]}
            size={[0.62, 0.06, 0.012]}
            color="#afbbbd"
            metal={0.7}
          />
        </group>
      ))}
      <Part at={[-0.12, 0.945, 0]} size={[0.2, 0.11, 0.22]} color="#f4f2e8" radius={0.02} />
      {[0.11, 0.21].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.99, -0.1]}>
            <cylinderGeometry args={[0.026, 0.032, 0.2, 16]} />
            <meshPhysicalMaterial color="#a3bdc4" transparent opacity={0.65} roughness={0.2} />
          </mesh>
          <Part
            at={[x, 1.1, -0.1]}
            size={[0.045, 0.025, 0.045]}
            color="#d3dfdc"
            radius={0.009}
          />
        </group>
      ))}
    </group>
  );
}
function Curtain() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.35, 2.15, 100, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * Math.PI * 10) * 0.045);
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position={[6.47, 1.48, -12.3]} rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#a9bfc2" side={THREE.DoubleSide} roughness={0.95} />
      </mesh>
      <Pipe at={[0, 1.15, 0]} length={2.55} radius={0.024} turn={Math.PI / 2} />
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-1.14 + i * 0.19, 1.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.035, 0.006, 8, 14]} />
          <meshStandardMaterial color="#b8c3c5" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}
function WallVitals() {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const x = c.getContext('2d')!;
    x.fillStyle = '#213238';
    x.fillRect(0, 0, 512, 384);
    x.strokeStyle = '#91b7ad';
    x.lineWidth = 3;
    for (let row = 0; row < 3; row++) {
      x.beginPath();
      for (let i = 0; i < 410; i++) {
        const spike = i % 91;
        const y =
          70 +
          row * 100 +
          Math.sin(i * 0.07) * 2 +
          (spike > 34 && spike < 45 ? Math.sin(((spike - 34) / 11) * Math.PI * 2) * 22 : 0);
        if (!i) x.moveTo(i + 20, y);
        else x.lineTo(i + 20, y);
      }
      x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  const cable = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.17, -0.18, 0),
        new THREE.Vector3(0.25, -0.5, 0.03),
        new THREE.Vector3(0.05, -0.75, 0.02),
        new THREE.Vector3(-0.12, -0.45, 0.02),
      ]),
    [],
  );
  return (
    <group position={[5.1, 1.5, -13.67]}>
      <Part at={[0, 0, 0]} size={[0.48, 0.36, 0.07]} color="#d6ddda" radius={0.035} />
      <mesh position={[0, 0.01, 0.039]}>
        <planeGeometry args={[0.41, 0.28]} />
        <meshStandardMaterial map={map} roughness={0.45} />
      </mesh>
      <mesh>
        <tubeGeometry args={[cable, 35, 0.006, 8, false]} />
        <meshStandardMaterial color="#758689" roughness={0.8} />
      </mesh>
    </group>
  );
}
export default function HospitalClinicalDetail() {
  return (
    <>
      <Trolley />
      <Curtain />
      <WallVitals />
      <group position={[-6.72, 0.88, -4.6]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.4, 24]} />
          <meshStandardMaterial color="#9a4440" roughness={0.4} />
        </mesh>
        <Part at={[0, 0.23, 0]} size={[0.11, 0.055, 0.06]} color="#697478" metal={0.8} />
        <Part
          at={[0.003, 0.03, 0.083]}
          size={[0.07, 0.17, 0.005]}
          color="#deddd2"
          radius={0.003}
        />
      </group>
      {[-3.5, -10, -19].map((z) => (
        <group key={z} position={[-6.85, 0.32, z]} rotation={[0, Math.PI / 2, 0]}>
          <Part at={[0, 0, 0]} size={[0.2, 0.1, 0.008]} color="#d7ddda" />
          {[-0.05, 0.05].map((x) => (
            <Part
              key={x}
              at={[x, 0, 0.007]}
              size={[0.025, 0.035, 0.004]}
              color="#8b9797"
              radius={0.002}
            />
          ))}
        </group>
      ))}
    </>
  );
}
