/** Independent foreground / midground / defocused rear planes from the video. */
export function HeroPluses() {
  return (
    <div className="hero-pluses" aria-hidden="true">
      {['left', 'right'].map((side) => (
        <div className={`plus-side plus-side-${side}`} key={side}>
          <div className="plus-element plus-far">
            <img src="/images/hero-plus-violet-v2.webp" alt="" width={850} height={850} />
          </div>
          <div className="plus-element plus-rear">
            <img src="/images/hero-plus-white-v2.webp" alt="" width={850} height={850} />
          </div>
          <div className="plus-element plus-middle">
            <img src="/images/hero-plus-violet-v2.webp" alt="" width={850} height={850} />
          </div>
          <div className="plus-element plus-front">
            <img
              src="/images/hero-plus-white-v2.webp"
              alt=""
              width={850}
              height={850}
              fetchPriority="high"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
