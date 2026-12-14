'use client';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
function Sculpture({ onReady, onFailure }: { onReady: () => void; onFailure: () => void }) {
  const { scene: original } = useGLTF('/models/firstpass-dna-v1.glb', '/models/draco/');
  const { camera, size, gl, invalidate, raycaster } = useThree();
  const active = useRef(false),
    first = useRef(true);
  const uniforms = useMemo(
    () => ({
      uRevealPoint: { value: new THREE.Vector3(-40, 0, 0) },
      uReveal: { value: 0 },
      uPulse: { value: 0 },
      uViolet: { value: new THREE.Color('#7760d6') },
    }),
    [],
  );
  const scene = useMemo(() => {
    const clone = original.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const mat = new THREE.MeshPhysicalMaterial({
        // The uploaded asset uses two-sided surfaces; retain that topology.
        side: THREE.DoubleSide,
        color: '#e3e0ed',
        roughness: 0.24,
        metalness: 0.24,
        clearcoat: 0.85,
        clearcoatRoughness: 0.2,
      });
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = 'varying vec3 vDNAWorld;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvDNAWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
        shader.fragmentShader =
          'varying vec3 vDNAWorld; uniform vec3 uRevealPoint; uniform float uReveal; uniform float uPulse; uniform vec3 uViolet;\n' +
          shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float d = length((vDNAWorld - uRevealPoint).xy);
          float reveal = (1.0 - smoothstep(0.3, 3.2, d)) * uReveal;
          float ring = exp(-pow((d - uPulse * 3.2) * 2.5, 2.0)) * uReveal * 0.22;
          diffuseColor.rgb = mix(diffuseColor.rgb, uViolet, reveal * 0.94);
          diffuseColor.rgb += vec3(0.12, 0.08, 0.25) * ring;
        `,
        );
      };
      object.material = mat;
    });
    return clone;
  }, [original, uniforms]);
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = size.width / 23;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  useEffect(() => {
    const host = gl.domElement.closest('.dna-helix') as HTMLElement;
    const section = host.closest('#capabilities')!;
    const leave = () => {
      active.current = false;
      host.dataset.hovered = 'false';
      invalidate();
    };
    const move = (event: Event) => {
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
      const hit = raycaster.intersectObject(scene, true)[0];
      if (!hit) {
        leave();
        return;
      }
      if (!active.current) uniforms.uPulse.value = 0;
      active.current = true;
      uniforms.uRevealPoint.value.copy(hit.point);
      host.dataset.hovered = 'true';
      invalidate();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', leave, { passive: true });
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', leave);
      gl.domElement.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose();
      });
    };
  }, [camera, gl, invalidate, onFailure, raycaster, scene, uniforms]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uReveal.value = THREE.MathUtils.damp(
      uniforms.uReveal.value,
      active.current ? 1 : 0,
      6,
      dt,
    );
    uniforms.uPulse.value = Math.min(1, uniforms.uPulse.value + dt * 0.85);
    const host = gl.domElement.closest('.dna-helix') as HTMLElement;
    host.dataset.reveal = uniforms.uReveal.value.toFixed(3);
    if (first.current) {
      first.current = false;
      onReady();
    }
    if (
      active.current
        ? uniforms.uReveal.value < 0.999 || uniforms.uPulse.value < 1
        : uniforms.uReveal.value > 0.001
    )
      invalidate();
  });
  return <primitive object={scene} dispose={null} />;
}
export default function DNAModel(props: { onReady: () => void; onFailure: () => void }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 15], zoom: 65, near: 0.1, far: 50 }}
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[-5, 8, 7]} intensity={3.5} color="#f8f5ff" />
        <directionalLight position={[7, -3, 4]} intensity={1.3} color="#b9a5f5" />
        <Environment resolution={64}>
          <Lightformer form="rect" intensity={3} position={[-4, 6, 7]} scale={[16, 4, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[4, -4, 2]} scale={[10, 2, 1]} />
        </Environment>
        <Sculpture {...props} />
      </Suspense>
    </Canvas>
  );
}
