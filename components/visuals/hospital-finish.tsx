'use client';
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as THREE from 'three';

/** Surface contact and crevice shadows, without changing the patient camera. */
export function HospitalFinish() {
  const { gl, scene, camera, size, invalidate } = useThree();
  const pipeline = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: 2,
    });
    const composer = new EffectComposer(gl, target);
    const base = new RenderPass(scene, camera);
    const ao = new GTAOPass(scene, camera, 512, 512);
    ao.blendIntensity = 0.6;
    ao.updateGtaoMaterial({
      radius: 0.45,
      distanceExponent: 1.5,
      thickness: 0.3,
      distanceFallOff: 0.9,
      scale: 1,
      samples: 12,
      screenSpaceRadius: false,
    });
    ao.updatePdMaterial({ radius: 5, samples: 8 });
    // Transparent room glazing must not become an opaque obstacle in the normal pass.
    const render = ao.render.bind(ao);
    ao.render = (...args: Parameters<typeof render>) => {
      const hidden: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh) || !object.visible) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        if (materials.some((m) => m.transparent && m.opacity < 0.5)) {
          object.visible = false;
          hidden.push(object);
        }
      });
      try {
        render(...args);
      } finally {
        hidden.forEach((object) => {
          object.visible = true;
        });
      }
    };
    const output = new OutputPass();
    composer.addPass(base);
    composer.addPass(ao);
    composer.addPass(output);
    return { composer, base, ao, output };
  }, [gl, scene, camera]);
  useEffect(() => {
    pipeline.composer.setPixelRatio(Math.min(gl.getPixelRatio(), 1.25));
    pipeline.composer.setSize(size.width, size.height);
    // Half-resolution AO keeps detailed geometry practical on desktop GPUs.
    pipeline.ao.setSize(Math.round(size.width * 0.65), Math.round(size.height * 0.65));
    invalidate();
  }, [pipeline, size.width, size.height, gl, invalidate]);
  useEffect(
    () => () => {
      pipeline.ao.dispose();
      pipeline.output.dispose();
      pipeline.composer.dispose();
    },
    [pipeline],
  );
  useFrame((_, delta) => pipeline.composer.render(delta), 1);
  return null;
}
