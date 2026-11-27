import DetailedPiece from './DetailedPiece';
import { Ink } from './Logo';

const STEPS = [
  ['Knotwork', 'Tight single-needle Celtic crown.'],
  ['Black & grey', 'Layered whip shading builds the fur.'],
  ['Custom size', 'Sized to your arm or calf, 8 to 11 inches.'],
];

export default function SignaturePiece() {
  return (
    <section id="signature" className="section signature">
      <div className="signature-grid">
        <div className="signature-copy">
          <span className="eyebrow mono" data-reveal>Signature piece</span>
          <h2 data-reveal>The Celtic <Ink>wolf</Ink></h2>
          <p className="muted" data-reveal>
            Black and grey wolf crowned in Celtic knotwork, with a howling wolf in the interlace below. Built for a full upper arm or calf.
          </p>
          <ol className="signature-steps" data-reveal>
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="mono">{String(i + 1).padStart(2, '0')}</span><div><b>{t}</b><p className="muted small">{d}</p></div></li>
            ))}
          </ol>
          <p className="mono small muted" data-reveal>From $900 · 2–3 sessions · click the sheet to redraw</p>
        </div>
        <div className="signature-art" data-reveal>
          <DetailedPiece slug="celtic-wolf" label="Celtic wolf" tag="Flash 00 · Celtic wolf" />
        </div>
      </div>
    </section>
  );
}
