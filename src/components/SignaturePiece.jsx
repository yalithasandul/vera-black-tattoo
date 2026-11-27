import { useState } from 'react';
import { FlashArt } from '../art/FlashArt';
import { Ink } from './Logo';

const STEPS = [
  ['Linework', 'Heavy outline, tight needle, clean knotwork.'],
  ['Blackwork', 'Solid black nose, eyes and ears for contrast.'],
  ['Custom size', 'Scaled to your placement, 5 to 9 inches.'],
];

function WolfSheet() {
  const [take, setTake] = useState(0);
  return (
    <button type="button" className="wolf-sheet" data-cursor="Redraw" aria-label="Redraw the Celtic wolf" onClick={() => setTake((t) => t + 1)}>
      <FlashArt key={take} art="wolf" />
      <span className="wolf-sheet-tag mono">Flash 00 · Celtic wolf</span>
    </button>
  );
}

export default function SignaturePiece() {
  return (
    <section id="signature" className="section signature">
      <div className="signature-grid">
        <div className="signature-copy">
          <span className="eyebrow mono" data-reveal>Signature piece</span>
          <h2 data-reveal>The Celtic <Ink>wolf</Ink></h2>
          <p className="muted" data-reveal>
            Wolf head framed in Celtic knotwork. Bold blackwork lines, built to sit on a shoulder, thigh or back.
          </p>
          <ol className="signature-steps" data-reveal>
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="mono">{String(i + 1).padStart(2, '0')}</span><div><b>{t}</b><p className="muted small">{d}</p></div></li>
            ))}
          </ol>
          <p className="mono small muted" data-reveal>From $450 · 1–2 sessions · click the sheet to redraw</p>
        </div>
        <div className="signature-art" data-reveal>
          <WolfSheet />
        </div>
      </div>
    </section>
  );
}
