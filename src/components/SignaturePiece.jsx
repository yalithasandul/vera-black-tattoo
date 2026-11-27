import InkReveal from './InkReveal';
import { Ink } from './Logo';

const STEPS = [
  ['Stencil', 'Transfer paper lays the plan on skin.'],
  ['Lining', 'Single pass, tight needle, black lines.'],
  ['Shading', 'Whip and pack shading builds the fur.'],
];

export default function SignaturePiece() {
  return (
    <section id="signature" className="section signature">
      <div className="signature-grid">
        <div className="signature-copy">
          <span className="eyebrow mono" data-reveal>Signature piece</span>
          <h2 data-reveal>The Celtic <Ink>wolf</Ink></h2>
          <p className="muted" data-reveal>
            Realism wolf framed in Celtic knotwork, upper arm. Watch the session from stencil to finished shading.
          </p>
          <ol className="signature-steps" data-reveal>
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="mono">{String(i + 1).padStart(2, '0')}</span><div><b>{t}</b><p className="muted small">{d}</p></div></li>
            ))}
          </ol>
          <p className="mono small muted" data-reveal>Upper arm · 2 sessions · 9 hrs</p>
        </div>
        <div className="signature-art" data-reveal>
          <InkReveal src={`${import.meta.env.BASE_URL}wolf.png`} alt="Realism wolf tattoo with Celtic knotwork, revealed from stencil to shading" />
        </div>
      </div>
    </section>
  );
}
