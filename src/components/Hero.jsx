import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ARTIST } from '../data/seed';
import { useStore } from '../store';

const InkScene = lazy(() => import('../three/InkScene'));

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

// Next drop: 1st of next month, 12:00 local.
function nextDrop() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth() + 1, 1, 12, 0, 0);
}
function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const ms = Math.max(0, nextDrop() - now);
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  return [d, h, m, s].map((v) => String(v).padStart(2, '0'));
}

function Split({ text, delay = 0 }) {
  return (
    <span className="split" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span className="split-w" key={i} aria-hidden="true">
          <span style={{ animationDelay: `${delay + i * 90}ms` }}>{w}</span>
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  const { flash } = useStore();
  const open = flash.filter((f) => f.status === 'Available').length;
  const [gl] = useState(webglOk);
  const [d, h, m, s] = useCountdown();
  const intro = sessionStorage.getItem('vb-intro') || location.search.includes('nointro') ? 0 : 2300;

  return (
    <section className="hero" style={{ '--intro': `${intro}ms` }}>
      <div className="hero-bg">
        {gl ? <Suspense fallback={null}><InkScene /></Suspense> : <div className="hero-bg-fallback" />}
      </div>

      <div className="hero-inner">
        <div className="hero-top mono">
          <span className="status-badge"><span className="pulse" />{ARTIST.bookingStatus}</span>
          <span className="hero-loc">◎ {ARTIST.studio}, {ARTIST.city}</span>
        </div>

        <h1 className="hero-title">
          <span className="line"><Split text="Quiet lines," delay={intro} /></span>
          <span className="line indent"><em><Split text="loud" delay={intro + 200} /></em> <Split text="stories." delay={intro + 290} /></span>
        </h1>

        <div className="hero-bottom">
          <div className="hero-lede-wrap">
            <p className="hero-lede">
              {ARTIST.specialty} by {ARTIST.name}. One-of-a-kind flash drops and custom pieces, tattooed slow and healed sharp.
            </p>
            <div className="hero-ctas">
              <Link to="/flash" className="btn btn-primary magnetic" data-cursor="Claim">Claim Available Flash <span className="mono">({open})</span></Link>
              <Link to="/custom" className="btn btn-ghost magnetic">Request Custom Piece</Link>
            </div>
          </div>

          <div className="hero-drop">
            <span className="mono eyebrow">Next flash drop</span>
            <div className="countdown mono" role="timer" aria-label={`${d} days ${h} hours ${m} minutes until next drop`}>
              <div><b>{d}</b><small>days</small></div><i>:</i>
              <div><b>{h}</b><small>hrs</small></div><i>:</i>
              <div><b>{m}</b><small>min</small></div><i>:</i>
              <div><b>{s}</b><small>sec</small></div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-scroll mono" aria-hidden="true"><span />Scroll</div>
    </section>
  );
}
