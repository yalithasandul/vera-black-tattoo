import { useEffect, useRef } from 'react';
import { FlashArt } from '../art/FlashArt';

// Soft rainbow header background. Pure CSS: pre-soft radial gradients that
// only move with transform (GPU-composited), so scrolling stays smooth.
// Orange is the largest glow; the other hues sit quietly around it.
const BLOBS = ['orange', 'peach', 'rose', 'lilac', 'sky', 'mint'];

export default function Aurora() {
  const ref = useRef(null);
  // Pause the animation entirely once the hero is off-screen.
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="aurora" aria-hidden="true">
      {BLOBS.map((b) => <span key={b} className={`aurora-blob a-${b}`} />)}
      <span className="aurora-veil" />
      <div className="hero-mark"><FlashArt art="panther" /></div>
    </div>
  );
}
