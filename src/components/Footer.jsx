import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { useToast } from './Toast';
import { ARTIST } from '../data/seed';
import Logo from './Logo';

export default function Footer() {
  const { adminMode, setAdminMode } = useStore();
  const toast = useToast();
  const navigate = useNavigate();

  const toggle = () => {
    const next = !adminMode;
    setAdminMode(next);
    toast(next ? 'Artist View enabled' : 'Back to client view', 'info');
    navigate(next ? '/artist' : '/');
    window.scrollTo(0, 0);
  };

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <p className="footer-name" data-reveal><Logo size="xl" name={ARTIST.name} /></p>
          <p className="muted">{ARTIST.specialty}<br />{ARTIST.studio} · {ARTIST.city}</p>
        </div>
        <div className="footer-links">
          <Link to="/flash">Flash Drops</Link>
          <Link to="/custom">Custom Request</Link>
          <Link to="/healed">Healed Work</Link>
          <Link to="/faq">Aftercare & FAQ</Link>
        </div>
        <div className="mono muted small">
          Tue–Sat · 10:00–19:00<br />By appointment only<br />18+ with valid ID
        </div>
      </div>
      <div className="footer-bottom">
        <span className="mono small muted">© 2026 {ARTIST.name}. Demo site.</span>
        <label className="switch-row">
          <span className="mono small">Artist View (Demo)</span>
          <button role="switch" aria-checked={adminMode} className={`switch ${adminMode ? 'is-on' : ''}`} onClick={toggle}>
            <span />
          </button>
        </label>
      </div>
    </footer>
  );
}
