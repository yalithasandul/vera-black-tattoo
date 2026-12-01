import { useEffect, useRef, useState } from 'react';
import ART from '../data/art-layers.json';
import InkDraw from './InkDraw';

// Detailed art as a stack of pre-drawn layer images (public/art/<slug>/<n>.svg).
// Each layer is rasterised once by the browser; the animation only moves and fades
// those layers (transform/opacity), so it never repaints the heavy vector paths.
//
// Session:  linework is drawn stroke by stroke (InkDraw, a tiny WebGL pass), then tones shade in.
// Pieces on screen take turns through a shared queue so they cascade instead of
// all starting together.

const GAP = 650;          // ms between consecutive pieces starting
let nextSlot = 0;
function takeSlot() {
  const now = performance.now();
  const at = Math.max(now, nextSlot);
  nextSlot = at + GAP;
  return at - now;
}

export default function TracedSvg({ slug, className = '', label, still = false, replay = 0, large = false, eager = false }) {
  const art = ART[slug];
  const host = useRef(null);
  const [near, setNear] = useState(still || eager);
  const [state, setState] = useState(still ? 'done' : 'idle'); // idle → ready → play → done
  const [inked, setInked] = useState(still); // linework finished drawing
  const [take, setTake] = useState(0);

  // Start loading layer images shortly before the piece scrolls into view.
  useEffect(() => {
    if (still) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '500px 0px' });
    io.observe(host.current);
    return () => io.disconnect();
  }, [still]);

  // Once visible and every layer is decoded, queue the session.
  useEffect(() => {
    if (still || !near) return;
    let cancelled = false, timer;
    const imgs = [...host.current.querySelectorAll('img')];
    const decoded = Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : Promise.resolve())));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      decoded.then(() => {
        if (cancelled) return;
        setState('ready');
        timer = setTimeout(() => {
          if (cancelled) return;
          setState('play');
          if (!art.layers.some((L) => L.kind === 'line' && L.order)) setInked(true);
        }, takeSlot());
      });
    }, { threshold: 0.25 });
    io.observe(host.current);
    // eager pieces also start on a scroll check, in case the observer never reports
    let poll;
    if (eager) poll = setInterval(() => {
      const r = host.current?.getBoundingClientRect();
      if (r && r.top < innerHeight * 0.8 && r.bottom > 0) { clearInterval(poll); io.disconnect(); decoded.then(() => { if (!cancelled) { setState('ready'); timer = setTimeout(() => !cancelled && setState('play'), 200); } }); }
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); clearInterval(poll); io.disconnect(); };
  }, [near, still, eager]);

  // Replay on demand (e.g. clicking the sheet).
  useEffect(() => {
    if (!replay || still) return;
    setState('ready'); setInked(false); setTake((t) => t + 1);
    const t = setTimeout(() => setState('play'), 60);
    return () => clearTimeout(t);
  }, [replay, still]);

  if (!art) return null;
  const base = `${import.meta.env.BASE_URL}art/${slug}/`;
  return (
    <div
      ref={host}
      className={`traced is-${state} ${className}`}
      style={{ aspectRatio: `${art.w} / ${art.h}` }}
      role="img"
      aria-label={label}
    >
      {near && art.layers.map((L) => {
        const src = base + (large ? L.file : L.sm || L.file);
        if (L.kind !== 'line') {
          return <div key={L.file} className="tl tl-tone" style={{ '--k': L.k }}><img src={src} alt="" decoding="async" draggable="false" /></div>;
        }
        return (
          <div key={L.file} className={`tl tl-line ${inked ? 'is-inked' : ''}`}>
            <img src={src} alt="" decoding="async" draggable="false" />
            {state === 'play' && !inked && L.order && (
              <InkDraw key={take} line={src} order={base + L.order} duration={large ? 3000 : 2300} maxDpr={2} onDone={() => setInked(true)} />
            )}
          </div>
        );
      })}
    </div>
  );
}
