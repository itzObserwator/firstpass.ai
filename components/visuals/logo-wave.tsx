'use client';
import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
const LogoWaveModel = dynamic(() => import('./logo-wave-model'), { ssr: false });
class WaveBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
/** Decorative model only: the existing cards retain every product interaction. */
export default function LogoWave() {
  const host = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  useEffect(() => {
    const media = matchMedia(
      '(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const update = () => {
      // Keep the image fallback until this below-fold section approaches.
      setEnabled(false);
      setReady(false);
      observer.disconnect();
      if (media.matches && host.current) observer.observe(host.current);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && media.matches) {
          setEnabled(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    update();
    media.addEventListener('change', update);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
    };
  }, []);
  return (
    <div
      ref={host}
      className={`logo-wave ${ready && enabled && !failed ? 'is-ready' : ''}`}
      aria-hidden="true"
      data-hovered="false"
      data-reveal="0"
    >
      <picture>
        <source
          media="(max-width: 800px)"
          srcSet="/images/logo-wave-mobile.webp"
          width="900"
          height="600"
        />
        <img
          className="logo-wave-fallback"
          src="/images/logo-wave.webp"
          alt=""
          width="1800"
          height="540"
          loading="lazy"
          decoding="async"
        />
      </picture>
      {enabled && !failed && (
        <WaveBoundary onFailure={onFailure}>
          <LogoWaveModel onReady={onReady} onFailure={onFailure} />
        </WaveBoundary>
      )}
    </div>
  );
}
