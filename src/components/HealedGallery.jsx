import { useEffect, useRef, useState } from 'react';
import { HEALED } from '../data/seed';
import { ArtImage } from '../art/FlashArt';

// Drag the divider to compare. Fresh on the left, healed on the right.
function Compare({ item, pos, setPos }) {
  const box = useRef(null);
  const dragging = useRef(false);

  const at = (clientX) => {
    const r = box.current.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={box}
      className="compare"
      data-cursor="Drag"
      style={{ '--pos': `${pos}%` }}
      onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); at(e.clientX); }}
      onPointerMove={(e) => dragging.current && at(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="healed-layer healed"><ArtImage image={item.photo} art={item.art} alt={`${item.title}, healed`} /></div>
      <div className="healed-layer fresh compare-top"><ArtImage image={item.photo} art={item.art} alt={`${item.title}, fresh`} /></div>
      <span className="compare-label l mono">Fresh</span>
      <span className="compare-label r mono">{item.weeks} wks healed</span>
      <div className="compare-handle" role="slider" tabIndex={0} aria-label="Compare fresh and healed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPos(Math.max(0, pos - 5));
          if (e.key === 'ArrowRight') setPos(Math.min(100, pos + 5));
        }}>
        <span>‹ ›</span>
      </div>
    </div>
  );
}

function HealedCard({ item, target, index }) {
  const [pos, setPos] = useState(50);
  const anim = useRef();
  // Animate toward global toggle target.
  useEffect(() => {
    if (target == null) return;
    cancelAnimationFrame(anim.current);
    let p = pos;
    const step = () => {
      p += (target - p) * 0.14;
      if (Math.abs(target - p) < 0.4) { setPos(target); return; }
      setPos(p);
      anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const view = pos > 50 ? 'fresh' : 'healed';
  return (
    <article className="healed-card" data-reveal style={{ '--d': `${index * 80}ms` }}>
      <Compare item={item} pos={pos} setPos={(v) => { cancelAnimationFrame(anim.current); setPos(v); }} />
      <div className="healed-body">
        <div>
          <h3>{item.title}</h3>
          <p className="mono small muted">{item.placement}</p>
        </div>
        <div className="seg seg-sm">
          <button type="button" className={view === 'fresh' ? 'is-active' : ''} onClick={() => { cancelAnimationFrame(anim.current); setPos(100); }}>Fresh</button>
          <button type="button" className={view === 'healed' ? 'is-active' : ''} onClick={() => { cancelAnimationFrame(anim.current); setPos(0); }}>Healed</button>
        </div>
      </div>
    </article>
  );
}

export default function HealedGallery() {
  const [target, setTarget] = useState({ v: null, n: 0 });
  return (
    <section id="healed" className="section">
      <div className="section-head row">
        <div>
          <span className="eyebrow mono" data-reveal>03 — Healed Work</span>
          <h2 data-reveal>Fresh is easy. <em>Healed</em> is the proof.</h2>
          <p className="muted" data-reveal>Drag across each piece: day zero on the left, fully settled on the right.</p>
        </div>
        <div className="seg" data-reveal>
          <button type="button" onClick={() => setTarget((t) => ({ v: 100, n: t.n + 1 }))}>Show all fresh</button>
          <button type="button" onClick={() => setTarget((t) => ({ v: 50, n: t.n + 1 }))}>Split</button>
          <button type="button" onClick={() => setTarget((t) => ({ v: 0, n: t.n + 1 }))}>Show all healed</button>
        </div>
      </div>
      <div className="healed-grid">
        {HEALED.map((h, i) => <HealedCard key={h.id} item={h} index={i} target={target.v == null ? null : target.v + target.n * 1e-6} />)}
      </div>
    </section>
  );
}
