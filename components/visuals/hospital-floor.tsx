'use client';
import { MeshReflectorMaterial } from '@react-three/drei/core/MeshReflectorMaterial';
import type { BufferGeometry, MeshStandardMaterial } from 'three';

/** Desktop reflection shaders are never downloaded by the compact renderer. */
export default function HospitalFloor({
  geometry,
  material,
}: {
  geometry: BufferGeometry;
  material: MeshStandardMaterial;
}) {
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <MeshReflectorMaterial
        map={material.map}
        normalMap={material.normalMap}
        normalScale={material.normalScale}
        roughnessMap={material.roughnessMap}
        color="#ffffff"
        roughness={0.9}
        metalness={0.02}
        resolution={512}
        blur={[180, 70]}
        mixBlur={1}
        mixStrength={0.4}
        mirror={0.08}
        depthScale={0}
      />
    </mesh>
  );
}
