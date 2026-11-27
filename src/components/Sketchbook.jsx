import { useState } from 'react';
import { FlashArt } from '../art/FlashArt';
import { SKETCHBOOK } from '../data/seed';
import { Ink } from './Logo';
import Photo from './Photo';

// Real healed results slotted between the sketches: drawing → skin.
const PHOTO_PAGES = {
  2: { src: 'https://images.unsplash.com/photo-1542727365-19732a80dcfd?auto=format&fit=crop&w=700&q=70', caption: 'Wreath & script, healed' },
  5: { src: 'https://images.unsplash.com/photo-1562962230-16e4623d36e6?auto=format&fit=crop&w=700&q=70', caption: 'Peony, from page to skin' },
};

// Lines only: every piece draws itself as it enters the screen.
// Click a page to watch the needle go over it again.
function Page({ item, index }) {
  const [take, setTake] = useState(0);
  return (
    <figure className="sketch" data-reveal style={{ '--d': `${(index % 4) * 90}ms` }}>
      <button type="button" className="sketch-paper" data-cursor="Redraw" aria-label={`Redraw ${item.title}`} onClick={() => setTake((t) => t + 1)}>
        <FlashArt key={take} art={item.art} />
        <span className="sketch-no mono">{String(index + 1).padStart(2, '0')}</span>
      </button>
      <figcaption>
        <b>{item.title}</b>
        <span className="mono">{item.note}</span>
      </figcaption>
    </figure>
  );
}

export default function Sketchbook() {
  return (
    <section id="sketchbook" className="section sketchbook">
      <div className="section-head row">
        <div>
          <span className="eyebrow mono" data-reveal>03 — Sketchbook</span>
          <h2 data-reveal>Every tattoo starts as a <Ink>line</Ink></h2>
          <p className="muted" data-reveal>Pages from the current sketchbook. Like one? Send it through a custom request.</p>
        </div>
      </div>
      <div className="sketch-grid">
        {SKETCHBOOK.flatMap((it, i) => {
          const out = [<Page key={it.art} item={it} index={i} />];
          const ph = PHOTO_PAGES[i];
          if (ph) out.push(
            <figure key={`ph-${i}`} className="sketch sketch-photo" data-reveal>
              <Photo src={ph.src} alt={ph.caption} />
              <figcaption><b>{ph.caption}</b><span className="mono">real skin</span></figcaption>
            </figure>
          );
          return out;
        })}
      </div>
    </section>
  );
}
