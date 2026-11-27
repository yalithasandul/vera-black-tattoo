import { useEffect, useRef, useState } from 'react';

// Ink-dot cursor with a lagging ring. Grows and shows a label over
// elements that carry data-cursor="Label".
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [label, setLabel] = useState('');
  const [state, setState] = useState('');
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, id;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target.closest?.('[data-cursor], a, button, input, select, textarea, label, [role="button"]');
      if (!t) { setState(''); setLabel(''); return; }
      const l = t.getAttribute('data-cursor');
      if (l) { setState('label'); setLabel(l); }
      else if (t.matches('input, textarea, select')) { setState('text'); setLabel(''); }
      else { setState('hover'); setLabel(''); }
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      id = requestAnimationFrame(loop);
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    const leave = () => setState('hidden');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={dot} className={`cursor-dot is-${state}`} aria-hidden="true" />
      <div ref={ring} className={`cursor-ring is-${state}`} aria-hidden="true">
        <span>{label}</span>
      </div>
    </>
  );
}
