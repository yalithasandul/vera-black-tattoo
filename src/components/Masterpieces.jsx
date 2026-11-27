import PIECES from '../data/masterpieces.json';
import DetailedPiece from './DetailedPiece';
import { Ink } from './Logo';

// Every detailed piece traced with `npm run trace` (except the signature wolf,
// which has its own section). Hidden until there is at least one.
export default function Masterpieces() {
  const list = PIECES.filter((p) => p.slug !== 'celtic-wolf');
  if (!list.length) return null;
  return (
    <section id="masterpieces" className="section masterpieces">
      <div className="section-head">
        <span className="eyebrow mono" data-reveal>Large-scale work</span>
        <h2 data-reveal>Sleeves &amp; <Ink>statement</Ink> pieces</h2>
        <p className="muted" data-reveal>Full designs, drawn out stroke by stroke. Click a sheet to watch it again.</p>
      </div>
      <div className="masterpiece-grid">
        {list.map((p, i) => (
          <figure key={p.slug} className="masterpiece" data-reveal style={{ '--d': `${(i % 3) * 90}ms` }}>
            <DetailedPiece slug={p.slug} w={p.w} h={p.h} label={p.title} />
            <figcaption><b>{p.title}</b>{p.note && <span className="mono">{p.note}</span>}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
