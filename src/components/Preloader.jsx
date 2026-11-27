import { useEffect, useState } from 'react';
import { FlashArt } from '../art/FlashArt';
import { lockScroll } from '../hooks/useExperience';

// Once per session: the needle draws a moth while a counter runs to 100.
export default function Preloader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem('vb-intro') && !location.search.includes('nointro'));
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!show) return;
    lockScroll(true);
    let released = false;
    const release = () => { if (!released) { released = true; lockScroll(false); } };
    const start = performance.now();
    const dur = 1900;
    let id;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else {
        setOut(true);
        setTimeout(() => { setShow(false); release(); sessionStorage.setItem('vb-intro', '1'); }, 900);
      }
    };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); release(); };
  }, [show]);

  if (!show) return null;
  return (
    <div className={`preloader ${out ? 'is-out' : ''}`} aria-hidden="true">
      <div className="pre-art"><FlashArt art="moth" /></div>
      <div className="pre-meta mono">
        <span>Vera Black — Flash & Custom</span>
        <span className="pre-count">{String(n).padStart(3, '0')}</span>
      </div>
      <div className="pre-bar"><span style={{ transform: `scaleX(${n / 100})` }} /></div>
    </div>
  );
}
