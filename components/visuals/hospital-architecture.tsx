'use client';
import { useEffect, useMemo, type RefObject } from 'react';
import { RoundedBox, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { hospitalTextures } from './hospital-materials';
import HospitalClinicalDetail, { ImagingGantry } from './hospital-clinical-detail';

type V3 = [number, number, number];
const metal = '#929b9f';
function Block({
  at,
  size,
  color = '#f5f4ef',
  radius = 0.015,
  metallic = false,
  map,
}: {
  at: V3;
  size: V3;
  color?: string;
  radius?: number;
  metallic?: boolean;
  map?: THREE.Texture;
}) {
  return (
    <RoundedBox
      position={at}
      args={size}
      radius={Math.min(radius, ...size.map((s) => s / 3))}
      smoothness={3}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        map={map}
        roughness={metallic ? 0.28 : map ? 0.7 : 0.58}
        bumpMap={map}
        bumpScale={map ? 0.008 : 0}
        metalness={metallic ? 0.72 : 0.02}
      />
    </RoundedBox>
  );
}
function Rod({
  from,
  to,
  radius = 0.018,
  color = metal,
}: {
  from: V3;
  to: V3;
  radius?: number;
  color?: string;
}) {
  const a = new THREE.Vector3(...from),
    b = new THREE.Vector3(...to),
    direction = b.clone().sub(a);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  );
  return (
    <mesh position={a.add(b).multiplyScalar(0.5)} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, direction.length(), 10]} />
      <meshStandardMaterial color={color} metalness={0.65} roughness={0.28} />
    </mesh>
  );
}
function Plaque({
  at,
  text,
  sub = '',
  width = 2.2,
}: {
  at: V3;
  text: string;
  sub?: string;
  width?: number;
}) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f8f7f3';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = '#5145ed';
    ctx.fillRect(0, 0, 15, 256);
    ctx.fillStyle = '#303944';
    ctx.font = '500 69px Arial';
    ctx.fillText(text, 65, sub ? 115 : 150, 910);
    if (sub) {
      ctx.fillStyle = '#7e858a';
      ctx.font = '32px Arial';
      ctx.fillText(sub, 68, 183, 900);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, sub]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group position={at}>
      <Block
        at={[0, 0, -0.025]}
        size={[width + 0.03, width / 4 + 0.03, 0.045]}
        color="#bcc3c8"
        metallic
      />
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[width, width / 4]} />
        <meshStandardMaterial map={map} roughness={0.55} />
      </mesh>
    </group>
  );
}
function Monitor({ at, turn = 0 }: { at: V3; turn?: number }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Block
        at={[0, 0.015, 0]}
        size={[0.34, 0.025, 0.23]}
        color="#525a60"
        radius={0.025}
        metallic
      />
      <Rod from={[0, 0.03, -0.035]} to={[0, 0.28, -0.035]} radius={0.035} color="#697278" />
      <Block at={[0, 0.47, 0]} size={[0.69, 0.42, 0.035]} color="#26323b" radius={0.025} />
      <Block
        at={[0, 0.47, 0.021]}
        size={[0.64, 0.365, 0.005]}
        color="#e9eef2"
        radius={0.005}
      />
      <Block
        at={[-0.23, 0.47, 0.026]}
        size={[0.12, 0.35, 0.002]}
        color="#e3dff5"
        radius={0.001}
      />
      {[0.56, 0.48, 0.4].map((y, i) => (
        <Block
          key={y}
          at={[0.055, y, 0.026]}
          size={[0.34 - i * 0.045, 0.028, 0.002]}
          color={i === 0 ? '#8577c6' : '#bdc8d0'}
          radius={0.001}
        />
      ))}
      <Block at={[0, 0.01, 0.42]} size={[0.45, 0.025, 0.15]} color="#dedfdf" radius={0.012} />
      {Array.from({ length: 5 }, (_, i) => (
        <Rod
          key={i}
          from={[-0.19, 0.025, 0.37 + i * 0.024]}
          to={[0.19, 0.025, 0.37 + i * 0.024]}
          radius={0.003}
          color="#a5abad"
        />
      ))}
      <Block
        at={[0.36, 0.02, 0.42]}
        size={[0.065, 0.035, 0.11]}
        color="#d6d9d9"
        radius={0.025}
      />
    </group>
  );
}
function Seat({ at, turn = 0, fabric }: { at: V3; turn?: number; fabric: THREE.Texture }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Block
        at={[0, 0.47, 0]}
        size={[0.57, 0.105, 0.58]}
        color="#d8e0e0"
        map={fabric}
        radius={0.055}
      />
      <group rotation={[-0.12, 0, 0]}>
        <Block
          at={[0, 0.83, -0.23]}
          size={[0.57, 0.6, 0.065]}
          color="#d8e0e0"
          map={fabric}
          radius={0.055}
        />
      </group>
      {[-0.26, 0.26].map((x) => (
        <group key={x}>
          <Rod from={[x, 0.04, -0.2]} to={[x, 0.45, -0.2]} />
          <Rod from={[x, 0.04, 0.21]} to={[x, 0.45, 0.21]} />
          <Rod from={[x, 0.67, -0.17]} to={[x, 0.67, 0.26]} radius={0.023} />
          <Rod from={[x, 0.44, 0.16]} to={[x, 0.67, 0.16]} radius={0.015} />
        </group>
      ))}
    </group>
  );
}
function ExamBed({ at }: { at: V3 }) {
  return (
    <group position={at}>
      <Block at={[0, 0.72, 0]} size={[0.78, 0.17, 1.9]} color="#8aadb5" radius={0.055} />
      <Block at={[0, 0.83, -0.69]} size={[0.62, 0.1, 0.38]} color="#f7f6ef" radius={0.045} />
      <Block at={[0, 0.816, 0.12]} size={[0.64, 0.008, 1.35]} color="#eaece9" radius={0.001} />
      <Block at={[0, 0.56, 0]} size={[0.76, 0.06, 1.83]} color="#bbc0bd" metallic />
      {[-0.29, 0.29].map((x) =>
        [-0.7, 0.7].map((z) => (
          <group key={`${x}-${z}`}>
            <Rod from={[x, 0.1, z]} to={[x, 0.57, z]} radius={0.025} />
            <mesh position={[x, 0.08, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} />
              <meshStandardMaterial color="#4b5459" />
            </mesh>
          </group>
        )),
      )}
      <Rod from={[-0.28, 0.2, -0.7]} to={[-0.28, 0.2, 0.7]} />
      <Rod from={[0.28, 0.2, -0.7]} to={[0.28, 0.2, 0.7]} />
    </group>
  );
}
function Cabinet({ at, wood }: { at: V3; wood: THREE.Texture }) {
  return (
    <group position={at}>
      <Block at={[0, 0.44, 0]} size={[1.7, 0.84, 0.58]} color="#fff" map={wood} />
      <Block at={[0, 0.88, 0]} size={[1.78, 0.055, 0.64]} color="#efeeea" />
      {[-0.55, 0, 0.55].map((x) => (
        <group key={x}>
          <Block at={[x, 0.44, 0.303]} size={[0.53, 0.75, 0.025]} color="#e2e6e5" />
          <Rod
            from={[x + 0.14, 0.35, 0.33]}
            to={[x + 0.14, 0.53, 0.33]}
            radius={0.008}
            color="#737e83"
          />
        </group>
      ))}
      <Block
        at={[0.48, 0.935, 0]}
        size={[0.45, 0.035, 0.36]}
        color="#aeb8bc"
        radius={0.05}
        metallic
      />
      <Rod from={[0.48, 0.95, -0.16]} to={[0.48, 1.17, -0.16]} radius={0.013} />
      <Rod from={[0.48, 1.17, -0.16]} to={[0.48, 1.17, -0.02]} radius={0.013} />
    </group>
  );
}
function Glazing({ at, width, turn = 0 }: { at: V3; width: number; turn?: number }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <mesh position={[0, 1.72, 0]}>
        <planeGeometry args={[width, 2.95]} />
        <meshPhysicalMaterial
          color="#d1e0e4"
          transparent
          opacity={0.16}
          roughness={0.1}
          metalness={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {[-width / 2, width / 2].map((x) => (
        <Block key={x} at={[x, 1.72, 0]} size={[0.045, 3.1, 0.055]} color="#9fa8ab" metallic />
      ))}
      {[0.19, 3.25].map((y) => (
        <Block key={y} at={[0, y, 0]} size={[width, 0.045, 0.055]} color="#a9b2b7" metallic />
      ))}
      {[1.05, 1.13].map((y) => (
        <Block key={y} at={[0, y, 0.007]} size={[width, 0.027, 0.006]} color="#dbe3e1" />
      ))}
    </group>
  );
}
function Separator({ z, title, sub }: { z: number; title: string; sub: string }) {
  return (
    <group>
      {[-4.65, 4.65].map((x) => (
        <Block key={x} at={[x, 1.64, z]} size={[5, 3.28, 0.2]} color="#e8e8e3" />
      ))}
      <Block at={[0, 3.17, z]} size={[4.34, 0.34, 0.22]} color="#e9e9e3" />
      {[-2.13, 2.13].map((x) => (
        <group key={x}>
          <Block at={[x, 1.5, z + 0.13]} size={[0.075, 3, 0.07]} color="#a8b2b6" metallic />
          <Rod from={[x * 0.92, 1, z + 0.15]} to={[x * 0.92, 1.4, z + 0.15]} radius={0.017} />
        </group>
      ))}
      <Plaque at={[0, 2.9, z + 0.14]} text={title} sub={sub} width={2.1} />
    </group>
  );
}
export default function HospitalArchitecture({
  roof,
  rightWall,
}: {
  roof: RefObject<THREE.Group | null>;
  rightWall: RefObject<THREE.Group | null>;
}) {
  const maps = useMemo(hospitalTextures, []);
  useEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps]);
  return (
    <>
      <Block at={[0, -0.2, -9]} size={[14.2, 0.34, 34.2]} color="#c8c9c5" radius={0.08} />
      <mesh position={[0, -0.015, -9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 34]} />
        <MeshReflectorMaterial
          map={maps.stone}
          bumpMap={maps.stone}
          bumpScale={0.008}
          color="#f0f1ee"
          roughness={0.62}
          roughnessMap={maps.stoneRoughness}
          metalness={0.13}
          resolution={512}
          blur={[180, 70]}
          mixBlur={1}
          mixStrength={0.65}
          mirror={0.12}
          depthScale={0}
        />
      </mesh>
      <Block at={[-7, 1.7, -9]} size={[0.18, 3.4, 34]} color="#f5f4ef" map={maps.paint} />
      <Block at={[0, 1.7, -26]} size={[14, 3.4, 0.18]} color="#eef2ed" map={maps.paint} />
      <group ref={rightWall}>
        <Block at={[7, 0.32, -9]} size={[0.18, 0.64, 34]} color="#e3e6e4" />
        {[4, 0, -4, -8, -12, -16, -20, -24].map((z) => (
          <group key={z}>
            <mesh position={[6.97, 1.95, z]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[3.8, 2.55]} />
              <meshStandardMaterial
                color="#eef3f3"
                emissive="#cbdbe1"
                emissiveIntensity={0.25}
              />
            </mesh>
            <Block
              at={[6.9, 1.95, z + 1.96]}
              size={[0.11, 2.65, 0.065]}
              color="#aab4b8"
              metallic
            />
            <Block at={[6.9, 1.95, z]} size={[0.08, 0.055, 3.9]} color="#abb5b9" metallic />
            <Block at={[6.75, 0.65, z]} size={[0.4, 0.065, 3.9]} color="#d1d7d5" />
          </group>
        ))}
      </group>
      <group ref={roof}>
        <Block at={[0, 3.55, -9]} size={[14, 0.14, 34]} color="#f6f7f0" map={maps.paint} />
        {[-5, -2, 1, 4].map((x) => (
          <Block key={x} at={[x, 3.465, -9]} size={[0.025, 0.015, 34]} color="#b9c1c0" />
        ))}
        {[4, 0, -4, -8, -12, -16, -20, -24].map((z) => (
          <group key={z}>
            <Block at={[0, 3.455, z]} size={[13.8, 0.02, 0.025]} color="#bbc3c1" />
            <mesh position={[0, 3.44, z]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.4, 0.22]} />
              <meshStandardMaterial color="#fff" emissive="#fff2db" emissiveIntensity={1.7} />
            </mesh>
            {[-4, 4].map((x) => (
              <Block key={x} at={[x, 3.44, z]} size={[0.62, 0.025, 0.37]} color="#c6cdca" />
            ))}
          </group>
        ))}
      </group>
      {/* Continuous protective handrail and coved skirting are scaled like a real hospital. */}
      <Rod from={[-6.82, 0.88, 6]} to={[-6.82, 0.88, -25]} radius={0.032} color="#aab3b5" />
      <Block at={[-6.87, 0.09, -9]} size={[0.09, 0.18, 34]} color="#b7c1bf" radius={0.04} />
      {[3, -2, -8, -16, -22].map((z) => (
        <group key={z}>
          <Block at={[-6.87, 0.93, z]} size={[0.11, 0.07, 0.16]} color="#929e9f" metallic />
          <Block at={[-6.83, 1.45, z]} size={[0.07, 0.22, 0.14]} color="#e0e5e3" />
        </group>
      ))}
      {/* Reception: oak slats, stone cap, recessed plinth, terminals and visitor seats. */}
      <RoundedBox
        position={[-1.8, 0.51, -2.8]}
        args={[3.8, 1.02, 1.22]}
        radius={0.16}
        smoothness={5}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#fff" map={maps.oak} roughness={0.64} />
      </RoundedBox>
      <Block
        at={[-1.8, 1.04, -2.8]}
        size={[3.93, 0.095, 1.34]}
        color="#f3f2ed"
        radius={0.09}
      />
      <Block at={[-1.8, 0.085, -2.17]} size={[3.32, 0.12, 0.03]} color="#3d4449" />
      <Block at={[-1.8, 0.17, -2.16]} size={[3.3, 0.018, 0.02]} color="#a997e9" />
      {Array.from({ length: 24 }, (_, i) => (
        <Block
          key={i}
          at={[-3.4 + i * 0.14, 0.57, -2.177]}
          size={[0.009, 0.7, 0.018]}
          color="#88725d"
          radius={0.003}
        />
      ))}
      <Plaque
        at={[-1.8, 0.63, -2.147]}
        text="RECEPTION"
        sub="Patient registration & check-in"
        width={1.8}
      />
      <Monitor at={[-2.65, 1.1, -2.82]} turn={Math.PI} />
      <Block at={[-0.6, 1.1, -2.45]} size={[0.2, 0.11, 0.26]} color="#4d5361" radius={0.025} />
      <Plaque
        at={[-4.6, 2.35, -5.85]}
        text="Welcome to Firstpass"
        sub="Connected care starts here"
        width={3.25}
      />
      {[-0.4, -1.45, -2.5, -3.55].map((z) => (
        <Seat key={z} at={[-5.7, 0, z]} turn={Math.PI / 2} fabric={maps.fabric} />
      ))}
      <Block
        at={[-5.6, 0.4, 1.05]}
        size={[0.75, 0.045, 0.75]}
        color="#fff"
        map={maps.oak}
        radius={0.035}
      />
      <Rod from={[-5.6, 0.03, 1.05]} to={[-5.6, 0.38, 1.05]} radius={0.08} />
      <Block at={[-5.6, 0.02, 1.05]} size={[0.5, 0.04, 0.5]} color="#a3acad" metallic />
      <Separator z={-6} title="OPD CONSULTATION" sub="Consultation rooms 01–04  →" />
      {/* Glazed OPD suite with exam couch, basin, task light and cabinetry. */}
      <Glazing at={[2.6, 0, -11.3]} width={4.6} turn={Math.PI / 2} />
      <Block
        at={[4.7, 0.77, -10.8]}
        size={[2.1, 0.07, 0.85]}
        color="#fff"
        map={maps.oak}
        radius={0.04}
      />
      {[-0.82, 0.82].map((x) => (
        <Block
          key={x}
          at={[4.7 + x, 0.38, -10.8]}
          size={[0.045, 0.75, 0.64]}
          color="#8e989b"
          metallic
        />
      ))}
      <Monitor at={[4.2, 0.82, -10.8]} />
      <Seat at={[4.5, 0, -9.5]} fabric={maps.fabric} />
      <Seat at={[4.9, 0, -11.8]} fabric={maps.fabric} turn={Math.PI} />
      <ExamBed at={[5.7, 0, -12.65]} />
      <Cabinet at={[3.55, 0, -13.55]} wood={maps.oak} />
      <Plaque
        at={[4.8, 2.4, -13.85]}
        text="CONSULTATION 01"
        sub="Outpatient care"
        width={2.9}
      />
      <Rod from={[6.5, 0.1, -12.8]} to={[6.5, 1.7, -12.8]} radius={0.025} />
      <Rod from={[6.5, 1.7, -12.8]} to={[6.05, 1.6, -12.8]} radius={0.025} />
      <mesh position={[6.05, 1.57, -12.8]} rotation={[0, 0, 0.35]}>
        <cylinderGeometry args={[0.12, 0.15, 0.08, 24]} />
        <meshStandardMaterial color="#eef1ef" metalness={0.2} roughness={0.45} />
      </mesh>
      <Separator z={-14} title="DIAGNOSTICS" sub="Imaging suite & patient preparation  ←" />
      {/* Imaging gantry: deep cylindrical bore, shell, control display and segmented couch. */}
      <ImagingGantry />
      <Block
        at={[-4.3, 0.74, -19.95]}
        size={[0.72, 0.11, 3.35]}
        color="#9aadb0"
        radius={0.055}
      />
      <Block at={[-4.3, 0.81, -21]} size={[0.53, 0.06, 0.35]} color="#f3f1e9" radius={0.025} />
      <Block at={[-4.3, 0.4, -20]} size={[0.43, 0.63, 1.7]} color="#d5dcd9" radius={0.045} />
      {[-0.28, 0.28].map((x) => (
        <Rod
          key={x}
          from={[-4.3 + x, 0.66, -21.2]}
          to={[-4.3 + x, 0.66, -18.5]}
          radius={0.017}
        />
      ))}
      <Cabinet at={[-5.8, 0, -25.5]} wood={maps.oak} />
      <Block at={[-6, 0.82, -19.5]} size={[0.9, 0.065, 0.65]} color="#f0f2ef" />
      <Monitor at={[-6, 0.86, -19.5]} />
      <Plaque
        at={[-4.6, 2.7, -25.85]}
        text="DIAGNOSTIC IMAGING"
        sub="Patient preparation & scan suite"
        width={3.5}
      />
      <Plaque
        at={[0, 2.2, -25.85]}
        text="firstpass ai"
        sub="The connected patient experience"
        width={2.8}
      />
      <HospitalClinicalDetail />
      {/* Adjacent hospital departments retain architectural depth along the corridor. */}
      <Glazing at={[-4.6, 0, -10.1]} width={4.3} />
      <Plaque
        at={[-4.8, 2.5, -13.85]}
        text="PATIENT SERVICES"
        sub="Care coordination"
        width={2.5}
      />
      <Block at={[-4.7, 0.78, -12]} size={[2, 0.07, 0.8]} color="#fff" map={maps.oak} />
      <Monitor at={[-4.9, 0.83, -12]} />
      <Seat at={[-4.5, 0, -11]} fabric={maps.fabric} />
      <Glazing at={[4.8, 0, -18.8]} width={3.9} />
      <Plaque
        at={[4.8, 2.5, -25.85]}
        text="PHARMACY & BILLING"
        sub="Collection and checkout"
        width={3.4}
      />
      <Cabinet at={[5.5, 0, -25.5]} wood={maps.oak} />
      <Block at={[4.5, 0.85, -23.1]} size={[3, 0.12, 0.9]} color="#fff" map={maps.oak} />
      <Monitor at={[4.2, 0.93, -23.1]} />
    </>
  );
}
