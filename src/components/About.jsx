import { useEffect, useRef, useState } from 'react';
import { ARTIST } from '../data/seed';
import { ArtImage } from '../art/FlashArt';

const STATS = [
  { n: 9, suffix: '', label: 'Years tattooing' },
  { n: 2400, suffix: '+', label: 'Pieces healed' },
  { n: 4.9, suffix: '★', label: 'Avg. client rating', dec: 1 },
  { n: 100, suffix: '%', label: 'Single-use needles' },
];

const PROCESS = [
  { t: 'Claim or request', d: 'Grab a flash piece in two minutes, or send a custom brief through the wizard.' },
  { t: 'Stencil preview', d: 'You get your stencil on Instagram a few days before, sized to your placement.' },
  { t: 'Session', d: 'Slow, steady hands in a private room. Breaks whenever you want them.' },
  { t: 'Heal & touch up', d: 'Free touch-up within 3 months. Send a healed photo and it joins the wall.' },
];

function Counter({ n, suffix, dec = 0 }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1600);
        setV(n * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [n]);
  return <b ref={ref}>{dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')}<small>{suffix}</small></b>;
}

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="about-grid">
        <div className="about-portrait" data-reveal="clip">
          <ArtImage image="https://images.unsplash.com/photo-1475695752828-6d2b0a83cf8a?auto=format&fit=crop&w=900&q=70" art="dagger" alt={`${ARTIST.name} at work`} />
          <span className="about-portrait-tag mono">Studio 2B — Hollow Pine</span>
        </div>
        <div className="about-copy">
          <span className="eyebrow mono" data-reveal>The artist</span>
          <h2 data-reveal>I draw slowly so the <em>lines</em> can age well.</h2>
          <p data-reveal>
            I’m {ARTIST.name}. I trained in blackwork in Berlin, then fell for single-needle fine line in a tiny Portland walk-up.
            Every flash sheet is drawn by hand, inked once, then retired. Custom work is limited to a handful of clients each month,
            so each piece gets the time it deserves.
          </p>
          <div className="stats-row" data-reveal>
            {STATS.map((s) => (
              <div className="about-stat" key={s.label}>
                <Counter {...s} />
                <span className="mono">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ol className="process">
        {PROCESS.map((p, i) => (
          <li key={p.t} data-reveal style={{ '--d': `${i * 90}ms` }}>
            <span className="mono process-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{p.t}</h3>
            <p className="muted">{p.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
