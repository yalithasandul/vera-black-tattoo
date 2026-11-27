import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ARTIST } from '../data/seed';
import { lockScroll, scrollToEl } from '../hooks/useExperience';

const LINKS = [
  ['flash', 'Flash Drops'],
  ['custom', 'Custom Request'],
  ['healed', 'Healed Work'],
  ['faq', 'Aftercare & FAQ'],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { adminMode, setAdminMode } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [open]);

  return (
    <>
      {adminMode && (
        <div className="admin-banner">
          <span><b>Artist View</b> · demo dashboard</span>
          <span className="admin-banner-actions">
            {pathname !== '/artist' && <Link to="/artist">Open dashboard</Link>}
            <button onClick={() => { setAdminMode(false); navigate('/'); }}>Exit</button>
          </span>
        </div>
      )}
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <Link to="/" className="brand" onClick={() => scrollToEl(document.body, 0)}>
          <span className="brand-mark">V</span>
          <span className="brand-name">{ARTIST.name}</span>
        </Link>
        <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main" data-lenis-prevent={open || undefined}>
          {LINKS.map(([id, label]) => (
            <Link key={id} to={`/${id}`} className={pathname === `/${id}` ? 'is-active' : ''}>{label}</Link>
          ))}
          <Link to="/flash" className="btn btn-primary nav-cta magnetic">Book Now</Link>
        </nav>
        <button className={`burger ${open ? 'is-open' : ''}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </header>
    </>
  );
}
