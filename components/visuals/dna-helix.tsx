'use client';
import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
const DNAModel = dynamic(() => import('./dna-model'), { ssr: false });
class DNABoundary extends Component<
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
export default function DNAHelix() {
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
      className={`dna-helix ${ready && enabled && !failed ? 'is-ready' : ''}`}
      aria-hidden="true"
      data-hovered="false"
      data-reveal="0"
    >
      <img
        className="dna-fallback"
        src="/images/dna-helix.webp"
        alt=""
        width="1800"
        height="540"
      />
      {enabled && !failed && (
        <DNABoundary onFailure={onFailure}>
          <DNAModel onReady={onReady} onFailure={onFailure} />
        </DNABoundary>
      )}
    </div>
  );
}
