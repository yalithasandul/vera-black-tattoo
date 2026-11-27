import { useEffect, useRef, useState } from 'react';

// Traced SVG of the Celtic wolf (public/wolf.svg): five stacked tone layers,
// from a light wash up to solid black linework. Animated like a session:
// the outline is drawn, the blacks fill, then the shading packs in.
export default function WolfDrawing() {
  const host = useRef(null);
  const [svg, setSvg] = useState('');
  const [take, setTake] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}wolf.svg`).then((r) => r.text()).then((t) => alive && setSvg(t)).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);

  return (
    <button
      type="button"
      ref={host}
      className={`wolf-sheet ${inView ? 'is-playing' : ''}`}
      data-cursor="Redraw"
      aria-label="Redraw the Celtic wolf"
      onClick={() => setTake((t) => t + 1)}
    >
      <div key={take} className="wolf-svg" role="img" aria-label="Celtic wolf tattoo design, black and grey" dangerouslySetInnerHTML={{ __html: svg }} />
      <span className="wolf-sheet-tag mono">Flash 00 · Celtic wolf</span>
    </button>
  );
}
