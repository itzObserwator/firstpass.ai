'use client';
import { lazy, useEffect, useMemo } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import * as THREE from 'three';

export const HOSPITAL_MODEL = '/models/firstpass-hospital-v4.glb';
const decoder = new DRACOLoader().setDecoderPath('/models/draco/');
const HospitalFloor = lazy(() => import('./hospital-floor'));
/** The rendered architecture is the actual Blender export, not a second JS model. */
export function HospitalBlenderAsset({ compact = false }: { compact?: boolean }) {
  const gltf = useLoader(GLTFLoader, HOSPITAL_MODEL, (loader) =>
    loader.setDRACOLoader(decoder),
  );
  const { gl, invalidate } = useThree();
  const asset = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.updateMatrixWorld(true);
    const result: {
      scene: THREE.Group;
      floorGeometry: THREE.BufferGeometry | null;
      floorMaterial: THREE.MeshStandardMaterial | null;
    } = { scene, floorGeometry: null, floorMaterial: null };
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      object.castShadow = !mats.some((mat) => mat.transparent && mat.opacity < 0.5);
      object.receiveShadow = true;
      if (!compact && object.name === 'WEB_Floor_Stone') {
        const floorGeometry = object.geometry.clone().applyMatrix4(object.matrixWorld);
        // Reflector's local plane is XY; reuse the Blender-authored floor geometry.
        floorGeometry.rotateX(Math.PI / 2);
        result.floorGeometry = floorGeometry;
        result.floorMaterial = mats[0] as THREE.MeshStandardMaterial;
        object.visible = false;
      }
    });
    return result;
  }, [gltf.scene, compact]);
  useEffect(() => {
    const host = gl.domElement.closest('.hospital-model') as HTMLElement;
    host.dataset.assetSource = 'blender-glb';
    host.dataset.assetFile = HOSPITAL_MODEL;
    invalidate();
    return () => asset.floorGeometry?.dispose();
  }, [asset, gl, invalidate]);
  return (
    <>
      <primitive object={asset.scene} dispose={null} />
      {asset.floorGeometry && asset.floorMaterial && (
        <HospitalFloor geometry={asset.floorGeometry} material={asset.floorMaterial} />
      )}
    </>
  );
}
