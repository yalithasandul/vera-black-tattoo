import { useEffect, useRef, useState } from 'react';

// A traced, layered SVG piece (public/art/<slug>.svg): five stacked tone layers,
// from a light wash up to solid black linework. Animated like a session:
// the outline is drawn, the blacks fill, then the shading packs in.
// The art fills the whole sheet and bleeds off the edges, like a sleeve stencil.
export default function DetailedPiece({ slug = 'celtic-wolf', w = 938, h = 1132, label = 'Celtic wolf', tag }) {
  const host = useRef(null);
  const [svg, setSvg] = useState('');
  const [take, setTake] = useState(0);
  const [inView, setInView] = useState(false);

  // Fetch the (large) SVG just before the sheet scrolls in; start the session once it's visible.
  useEffect(() => {
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      fetch(`${import.meta.env.BASE_URL}art/${slug}.svg`).then((r) => r.text()).then(setSvg).catch(() => {});
    }, { rootMargin: '600px 0px' });
    const play = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); play.disconnect(); }
    }, { threshold: 0.3 });
    load.observe(host.current);
    play.observe(host.current);
    return () => { load.disconnect(); play.disconnect(); };
  }, [slug]);

  return (
    <button
      type="button"
      ref={host}
      className={`wolf-sheet ${inView ? 'is-playing' : ''}`}
      style={{ aspectRatio: `${w} / ${h}` }}
      data-cursor="Redraw"
      aria-label={`Redraw ${label}`}
      onClick={() => setTake((t) => t + 1)}
    >
      <div key={take} className="wolf-svg" role="img" aria-label={`${label}, black and grey tattoo design`} dangerouslySetInnerHTML={{ __html: svg }} />
      {tag && <span className="wolf-sheet-tag mono">{tag}</span>}
    </button>
  );
}
