import { useEffect, useRef, useState } from 'react';

// Inline a layered SVG from public/art/<slug>.svg and play the session animation
// (outline draws → blacks fill → greys shade in) once it scrolls into view.
const cache = {};

export default function TracedSvg({ slug, className = '', label }) {
  const host = useRef(null);
  const [svg, setSvg] = useState(cache[slug] || '');
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = host.current;
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      if (cache[slug]) { setSvg(cache[slug]); return; }
      fetch(`${import.meta.env.BASE_URL}art/${slug}.svg`).then((r) => r.text()).then((t) => { cache[slug] = t; setSvg(t); }).catch(() => {});
    }, { rootMargin: '600px 0px' });
    const vis = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlay(true); vis.disconnect(); } }, { threshold: 0.3 });
    load.observe(el); vis.observe(el);
    return () => { load.disconnect(); vis.disconnect(); };
  }, [slug]);

  return (
    <div
      ref={host}
      className={`traced ${play && svg ? 'is-playing' : ''} ${className}`}
      role="img"
      aria-label={label}
    >
      <div className="wolf-svg" dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}
