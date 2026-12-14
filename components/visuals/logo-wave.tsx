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
      setEnabled(media.matches);
      setReady(false);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return (
    <div
      ref={host}
      className={`logo-wave ${ready && enabled && !failed ? 'is-ready' : ''}`}
      aria-hidden="true"
      data-hovered="false"
      data-reveal="0"
    >
      <img
        className="logo-wave-fallback"
        src="/images/logo-wave.webp"
        alt=""
        width="1800"
        height="540"
      />
      {enabled && !failed && (
        <WaveBoundary onFailure={onFailure}>
          <LogoWaveModel onReady={onReady} onFailure={onFailure} />
        </WaveBoundary>
      )}
    </div>
  );
}
