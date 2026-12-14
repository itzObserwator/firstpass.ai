'use client';

import { useMotionPreference } from '@/hooks/use-motion-preference';

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import * as THREE from 'three';
import { GrowthTrail } from '@/lib/growth-trail';
import { GrowthWave } from '@/lib/growth-wave';
import { growthMaskShader } from './growth-mask';
import { createGrassGeometry, grassVertexShader, grassFragmentShader } from './grass-geometry';
import { createWildflowers, flowerVertexShader, flowerFragmentShader } from './wildflowers';

gsap.registerPlugin(useGSAP);
type TerrainVariant = 'rocks' | 'branch';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 uPointer;
  void main() {
    vUv = uv;
    vec3 point = position;
    // A tiny foreground camera shift; the dashboard is on its own depth layer.
    point.x += uPointer.x * sin(uv.y * 3.14159) * 0.035;
    point.y += uPointer.y * (0.2 + abs(uv.x - 0.5)) * 0.025;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  ${growthMaskShader}
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform sampler2D uTrail;
  uniform vec3 uGrassMid;
  uniform vec3 uGrassRoot;
  uniform float uPreserveWood;
  float random(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 point) {
    vec2 cell = floor(point);
    vec2 f = fract(point);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(random(cell), random(cell + vec2(1.0, 0.0)), f.x),
      mix(random(cell + vec2(0.0, 1.0)), random(cell + vec2(1.0)), f.x), f.y);
  }
  void main() {
    vec4 photo = texture2D(uMap, vUv);
    if (photo.a < 0.005) discard;
    // A natural green undergrowth layer supports the individual grass blades.
    float chroma = max(photo.r, max(photo.g, photo.b)) - min(photo.r, min(photo.g, photo.b));
    float vegetation = smoothstep(0.005, 0.065, photo.g - photo.b)
      * smoothstep(0.025, 0.12, chroma);
    vegetation *= mix(1.0, smoothstep(-0.02, 0.04, photo.g - photo.r * 0.94), uPreserveWood);
    vec2 edgeWarp = vec2(noise(vUv * vec2(67.0, 23.0)), noise(vUv * vec2(53.0, 19.0) + 4.7)) - 0.5;
    float trail = texture2D(uTrail, clamp(vUv + edgeWarp * vec2(0.022, 0.055), 0.0, 1.0)).a;
    float coarse = noise(vUv * vec2(210.0, 74.0));
    float fine = noise(vUv * vec2(870.0, 300.0));
    float colonies = smoothstep(0.52, 0.76, coarse * 0.65 + fine * 0.35);
    vec4 wave = growthWave(vUv);
    float reveal = smoothstep(0.08 + coarse * 0.14, 0.40 + coarse * 0.22, trail) * wave.x;
    float grey = dot(photo.rgb, vec3(0.299, 0.587, 0.114));
    vec3 bareRock = mix(vec3(grey * 0.90), photo.rgb, 0.025);
    // Keep the wood's original grain and colour completely stationary.
    vec3 bareWood = mix(photo.rgb, vec3(grey) * vec3(0.94, 0.82, 0.68), vegetation);
    bareRock = mix(bareRock, bareWood, uPreserveWood);
    vec3 undergrowth = uGrassMid * (0.28 + grey * 1.8) * (0.65 + fine * 0.7);
    undergrowth = mix(undergrowth, photo.rgb, vegetation);
    float cushions = noise(vUv * vec2(135.0, 47.0) + noise(vUv * vec2(330.0, 110.0)) * 1.7);
    vec3 mossBed = mix(uGrassRoot * 0.5, uGrassMid, smoothstep(0.22, 0.8, cushions))
      * (0.30 + grey * 1.15) * (0.6 + fine * 0.8);
    undergrowth = mix(undergrowth, mossBed, uPreserveWood);
    float affected = mix(max(vegetation, colonies), 0.72 + colonies * 0.25, uPreserveWood);
    vec3 color = mix(bareRock, undergrowth, reveal * affected);
    gl_FragColor = vec4(color, photo.a);
    #include <colorspace_fragment>
  }
`;

function TerrainMesh({
  variant,
  onReady,
  onHover,
  onTrail,
  onWave,
}: {
  variant: TerrainVariant;
  onReady: () => void;
  onHover: (value: boolean) => void;
  onTrail: (value: boolean) => void;
  onWave: (peak: number, count: number) => void;
}) {
  const branch = variant === 'branch';
  const texture = useTexture(
    branch ? '/images/bare-branch-v2.webp' : '/images/moss-rocks.webp',
  );
  const { viewport, size, camera, raycaster, invalidate, gl } = useThree();
  const mesh = useRef<THREE.Mesh>(null);
  const trail = useMemo(
    () => new GrowthTrail(branch ? { minRadius: 140, maxRadius: 220, decay: 4.6 } : {}),
    [branch],
  );
  const wave = useMemo(() => new GrowthWave(), []);
  const grass = useMemo(
    () =>
      createGrassGeometry(
        texture.image as HTMLImageElement,
        branch ? { surfaceWrap: true, count: 38000 } : {},
      ),
    [texture, branch],
  );
  const flowers = useMemo(() => createWildflowers(grass), [grass]);
  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uPreserveWood: { value: branch ? 1 : 0 },
      uTrail: { value: trail.texture },
      uWave: { value: wave.texture },
      uGrassRoot: { value: new THREE.Color(branch ? '#172609' : '#294318') },
      uGrassMid: { value: new THREE.Color(branch ? '#587921' : '#7eaa36') },
      uGrassTip: { value: new THREE.Color(branch ? '#b0c65a' : '#b8d65b') },
      uPetalRoot: { value: new THREE.Color('#7851a7') },
      uPetalTip: { value: new THREE.Color('#c0a1e0') },
      uPlane: { value: new THREE.Vector2(viewport.width * 1.01, viewport.height * 1.01) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
    }),
    [texture, trail, wave, branch],
  );

  useEffect(() => {
    trail.resize(size.width, size.height);
    wave.resize(size.width, size.height);
    uniforms.uPlane.value.set(viewport.width * 1.01, viewport.height * 1.01);
    invalidate();
  }, [
    trail,
    wave,
    size.width,
    size.height,
    viewport.width,
    viewport.height,
    uniforms,
    invalidate,
  ]);

  useEffect(() => {
    trail.texture.needsUpdate = true;
    return () => trail.dispose();
  }, [trail]);

  useEffect(() => () => grass.dispose(), [grass]);
  useEffect(() => () => flowers.dispose(), [flowers]);
  useEffect(() => () => wave.dispose(), [wave]);

  useFrame((_, delta) => {
    if (!trail.active) return;
    uniforms.uTime.value += Math.min(delta, 0.05);
    trail.update(delta);
    wave.update(delta);
    onWave(wave.peak, wave.emissionCount);
    onTrail(trail.active);
    invalidate();
  });

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    invalidate();
    const frame = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(frame);
  }, [texture, invalidate, onReady]);

  useGSAP(
    () => {
      const hero = gl.domElement.closest('section');
      const sourceImage = texture.image as HTMLImageElement;
      const hitCanvas = document.createElement('canvas');
      hitCanvas.width = 768;
      hitCanvas.height = Math.round((768 * sourceImage.height) / sourceImage.width);
      const hitContext = hitCanvas.getContext('2d', { willReadFrequently: true })!;
      hitContext.drawImage(sourceImage, 0, 0, hitCanvas.width, hitCanvas.height);
      const alpha = hitContext.getImageData(0, 0, hitCanvas.width, hitCanvas.height).data;
      const pointerPosition = new THREE.Vector2();
      let hovering = false;
      const leave = () => {
        if (!hovering) return;
        trail.hover(null);
        if (hovering) onHover(false);
        hovering = false;
        if (!branch)
          gsap.to(uniforms.uPointer.value, {
            x: 0,
            y: 0,
            duration: 1.2,
            overwrite: true,
            onUpdate: invalidate,
          });
        invalidate();
      };
      const move = (event: Event) => {
        const pointer = event as PointerEvent;
        if (pointer.pointerType === 'touch' || !hero || !mesh.current) return;
        if (
          branch &&
          pointer.target instanceof Element &&
          pointer.target.closest(
            '.pillar-surface-destination, .journey-surface-metric, .pillar-copy, .pillar-float-card, .branch-note',
          )
        ) {
          leave();
          return;
        }
        const box = gl.domElement.getBoundingClientRect();
        pointerPosition.set(
          ((pointer.clientX - box.left) / box.width) * 2 - 1,
          1 - ((pointer.clientY - box.top) / box.height) * 2,
        );
        raycaster.setFromCamera(pointerPosition, camera);
        const uv = raycaster.intersectObject(mesh.current)[0]?.uv;
        if (!uv) {
          if (hovering) leave();
          return;
        }
        const x = THREE.MathUtils.clamp(
          Math.floor(uv.x * hitCanvas.width),
          0,
          hitCanvas.width - 1,
        );
        const y = THREE.MathUtils.clamp(
          Math.floor((1 - uv.y) * hitCanvas.height),
          0,
          hitCanvas.height - 1,
        );
        // The transparent middle is the dashboard, not an interactive rock.
        if (alpha[(y * hitCanvas.width + x) * 4 + 3] < (hovering ? 24 : 100)) {
          if (hovering) leave();
          return;
        }
        if (!trail.active) wave.reset();
        trail.hover(uv);
        wave.emit(uv, !hovering);
        if (!hovering) onHover(true);
        hovering = true;
        onTrail(true);
        if (!branch)
          gsap.to(uniforms.uPointer.value, {
            x: pointerPosition.x * 0.5,
            y: pointerPosition.y * 0.5,
            duration: 1.2,
            overwrite: true,
            onUpdate: invalidate,
          });
        invalidate();
      };
      hero?.addEventListener('pointermove', move, { passive: true });
      hero?.addEventListener('pointerleave', leave);
      window.addEventListener('scroll', leave, { passive: true });
      window.addEventListener('blur', leave);
      return () => {
        hero?.removeEventListener('pointermove', move);
        hero?.removeEventListener('pointerleave', leave);
        window.removeEventListener('scroll', leave);
        window.removeEventListener('blur', leave);
        gsap.killTweensOf(uniforms.uPointer.value);
      };
    },
    {
      dependencies: [
        branch,
        uniforms,
        gl,
        camera,
        raycaster,
        texture,
        trail,
        wave,
        invalidate,
        onHover,
        onTrail,
        onWave,
      ],
      revertOnUpdate: true,
    },
  );

  return (
    <group>
      <mesh ref={mesh}>
        <planeGeometry args={[viewport.width * 1.01, viewport.height * 1.01]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={grass} frustumCulled={false} renderOrder={1}>
        <shaderMaterial
          transparent
          depthWrite
          alphaToCoverage
          forceSinglePass
          side={THREE.DoubleSide}
          uniforms={uniforms}
          vertexShader={grassVertexShader}
          fragmentShader={grassFragmentShader}
          toneMapped={false}
        />
      </mesh>
      {!branch && (
        <mesh geometry={flowers} frustumCulled={false} renderOrder={2}>
          <shaderMaterial
            transparent
            depthWrite
            alphaToCoverage
            forceSinglePass
            side={THREE.DoubleSide}
            uniforms={uniforms}
            vertexShader={flowerVertexShader}
            fragmentShader={flowerFragmentShader}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

class TerrainBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Hover-grown grass blades. Touch, reduced motion and missing WebGL use the photo. */
export default function HeroTerrain({ variant = 'rocks' }: { variant?: TerrainVariant }) {
  const branch = variant === 'branch';
  const terrainImage = branch ? '/images/bare-branch-v2.webp' : '/images/moss-rocks.webp';
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => {
    setReady(false);
    setSupported(false);
  }, []);
  const onHover = useCallback(
    (value: boolean) => root.current?.setAttribute('data-hovered', String(value)),
    [],
  );
  const onTrail = useCallback(
    (value: boolean) => root.current?.setAttribute('data-trail-active', String(value)),
    [],
  );
  const onWave = useCallback((peak: number, count: number) => {
    root.current?.setAttribute('data-wave-peak', peak.toFixed(3));
    root.current?.setAttribute('data-wave-count', String(count));
  }, []);
  useEffect(() => {
    setFinePointer(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2');
      setSupported(!!context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setSupported(false);
    }
  }, [reduced]);
  return (
    <div
      ref={root}
      className={`${branch ? 'branch-terrain' : 'hero-terrain'} ${supported && finePointer && !reduced ? 'is-animated' : ''} ${ready && supported && finePointer && !reduced ? 'is-ready' : ''}`}
      aria-hidden="true"
      data-hovered="false"
      data-trail-active="false"
      data-wave-peak="0"
      data-wave-count="0"
    >
      <img
        className={branch ? 'branch-terrain-fallback' : 'hero-terrain-fallback'}
        src={terrainImage}
        alt=""
        width="2172"
        height="724"
        fetchPriority="high"
      />
      {supported && finePointer && !reduced && (
        <TerrainBoundary onError={onError}>
          <Canvas
            orthographic
            camera={{ position: [0, 0, 5], zoom: 100 }}
            dpr={[1, 2]}
            frameloop="demand"
            gl={{ alpha: true, antialias: true }}
          >
            <Suspense fallback={null}>
              <TerrainMesh
                variant={variant}
                onReady={onReady}
                onHover={onHover}
                onTrail={onTrail}
                onWave={onWave}
              />
            </Suspense>
          </Canvas>
        </TerrainBoundary>
      )}
    </div>
  );
}
