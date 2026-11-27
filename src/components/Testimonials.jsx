import { useEffect, useRef, useState } from 'react';

const QUOTES = [
  { q: 'Three years on and my peony still looks like the day she drew it. Nobody heals fine line like Vera.', who: 'Hana K.', what: 'Night Peony · Forearm' },
  { q: 'I sent the wizard my messy idea at 2am and got back a sketch that made me cry. Zero awkward DMs.', who: 'Theo M.', what: 'Custom raven · Shoulder' },
  { q: 'Claimed the moth in under a minute during the drop. Calm studio, gentle hands, ribs were fine.', who: 'Aisha R.', what: 'Death’s-Head Moth · Ribcage' },
  { q: 'Clear deposit rules, a stencil preview before the day, and aftercare that actually works.', who: 'Diego P.', what: 'Memento Skull · Thigh' },
];

export default function Testimonials() {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  useEffect(() => {
    const id = setInterval(() => { if (!paused.current) setI((x) => (x + 1) % QUOTES.length); }, 5500);
    return () => clearInterval(id);
  }, []);
  const q = QUOTES[i];

  return (
    <section className="section quotes" onPointerEnter={() => (paused.current = true)} onPointerLeave={() => (paused.current = false)}>
      <span className="eyebrow mono" data-reveal>Kind words</span>
      <blockquote key={i} className="quote">
        <p>“{q.q}”</p>
        <footer className="mono"><b>{q.who}</b> · {q.what}</footer>
      </blockquote>
      <div className="quote-nav">
        {QUOTES.map((x, k) => (
          <button key={x.who} aria-label={`Quote ${k + 1}`} className={k === i ? 'is-active' : ''} onClick={() => setI(k)}><span /></button>
        ))}
      </div>
    </section>
  );
}
