import { useEffect, useRef, useState } from 'react';
import { HEALED } from '../data/seed';
import Photo from './Photo';
import { Ink } from './Logo';

// The real-photo section. Same photo on both sides of the divider:
// left gets the flushed, glossy "day zero" look, right is the settled heal.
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
      <div className="healed-layer healed"><Photo src={item.photo} alt={`${item.title}, healed`} /></div>
      <div className="healed-layer fresh compare-top"><Photo src={item.photo} alt={`${item.title}, fresh`} /></div>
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
  const set = (v) => { cancelAnimationFrame(anim.current); setPos(v); };
  const view = pos > 50 ? 'fresh' : 'healed';
  return (
    <article className="healed-card" data-reveal style={{ '--d': `${index * 80}ms` }}>
      <Compare item={item} pos={pos} setPos={set} />
      <div className="healed-body">
        <div>
          <h3>{item.title}</h3>
          <p className="mono small muted">{item.placement}</p>
        </div>
        <div className="seg seg-sm">
          <button type="button" className={view === 'fresh' ? 'is-active' : ''} onClick={() => set(100)}>Fresh</button>
          <button type="button" className={view === 'healed' ? 'is-active' : ''} onClick={() => set(0)}>Healed</button>
        </div>
      </div>
    </article>
  );
}

export default function HealedGallery() {
  const [target, setTarget] = useState({ v: null, n: 0 });
  const go = (v) => setTarget((t) => ({ v, n: t.n + 1 }));
  return (
    <section id="healed" className="section healed-section">
      <div className="section-head row">
        <div>
          <span className="eyebrow mono" data-reveal>02 — Healed Work · Real Photos</span>
          <h2 data-reveal>Fresh is easy. <Ink variant={2}>Healed</Ink> is the proof.</h2>
          <p className="muted" data-reveal>Real skin, real heals. Drag across each piece: day zero on the left, settled on the right.</p>
        </div>
        <div className="seg" data-reveal>
          <button type="button" onClick={() => go(100)}>All fresh</button>
          <button type="button" onClick={() => go(50)}>Split</button>
          <button type="button" onClick={() => go(0)}>All healed</button>
        </div>
      </div>
      <div className="healed-grid">
        {HEALED.map((h, i) => <HealedCard key={h.id} item={h} index={i} target={target.v == null ? null : target.v + target.n * 1e-6} />)}
      </div>

    </section>
  );
}
