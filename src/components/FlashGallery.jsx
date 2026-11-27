import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { CATEGORIES } from '../data/seed';
import { ArtImage } from '../art/FlashArt';
import { Badge, hrs, money } from './ui';
import ClaimDrawer from './ClaimDrawer';
import { useToast } from './Toast';
import { Ink } from './Logo';

function FlashCard({ item, onClaim, index }) {
  const claimed = item.status === 'Claimed';
  const toast = useToast();
  const tilt = (e) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
  };
  const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
  return (
    <article className={`flash-card ${claimed ? 'is-claimed' : ''}`} style={{ '--i': index }} onPointerMove={claimed ? undefined : tilt} onPointerLeave={untilt}>
      <button
        data-cursor={claimed ? 'Taken' : 'Claim'}
        className="flash-hit"
        aria-label={claimed ? `${item.title} is claimed` : `Claim ${item.title}`}
        aria-disabled={claimed}
        onClick={() => (claimed ? toast(`“${item.title}” has already been claimed`, 'error') : onClaim(item))}
      >
        <div className="flash-media">
          <span className="flash-shine" aria-hidden="true" />
          <span className="flash-no mono">No. {String(index + 1).padStart(2, '0')}</span>
          <ArtImage image={item.image} art={item.art} alt={item.title} />
          <span className="flash-badge"><Badge status={item.status} /></span>
          {!claimed && <span className="flash-claim mono">Claim →</span>}
        </div>
        <div className="flash-body">
          <div className="flash-top">
            <h3 className="flash-title">{item.title}</h3>
            <span className="mono flash-price">{money(item.price)}</span>
          </div>
          <div className="flash-meta mono">
            <span>{hrs(item.hours)}</span>
            <span>{item.size}</span>
            <span>{item.category}</span>
          </div>
        </div>
      </button>
    </article>
  );
}

export default function FlashGallery() {
  const { flash } = useStore();
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(null);

  const list = useMemo(() => {
    if (filter === 'All') return flash;
    if (filter === 'Available Only') return flash.filter((f) => f.status === 'Available');
    return flash.filter((f) => f.category === filter);
  }, [flash, filter]);

  const count = (c) => (c === 'All' ? flash.length : c === 'Available Only' ? flash.filter((f) => f.status === 'Available').length : flash.filter((f) => f.category === c).length);

  return (
    <section id="flash" className="section">
      <div className="section-head">
        <span className="eyebrow mono" data-reveal>01 — Flash Drops</span>
        <h2 data-reveal>This month’s <Ink>flash</Ink></h2>
        <p className="muted" data-reveal>Each design is tattooed once. Claim it, pick a slot, and it’s yours alone.</p>
      </div>
      <div className="tabs" role="tablist" aria-label="Filter flash">
        {CATEGORIES.map((c) => (
          <button key={c} role="tab" aria-selected={filter === c} className={`tab ${filter === c ? 'is-active' : ''}`} onClick={() => setFilter(c)}>
            {c} <span className="mono tab-count">{count(c)}</span>
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="flash-grid" key={filter}>
          {list.map((f, i) => <FlashCard key={f.id} item={f} index={i} onClaim={setActive} />)}
        </div>
      ) : (
        <p className="empty">Nothing here right now. New flash drops on the first of each month.</p>
      )}
      {active && <ClaimDrawer item={active} onClose={() => setActive(null)} />}
    </section>
  );
}
