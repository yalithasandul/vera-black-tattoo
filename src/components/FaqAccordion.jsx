import { useState } from 'react';
import { FAQ } from '../data/seed';
import { Ink } from './Logo';

export default function FaqAccordion() {
  const [open, setOpen] = useState('0-0');
  return (
    <section id="faq" className="section">
      <div className="section-head">
        <span className="eyebrow mono" data-reveal>05 — Aftercare & FAQ</span>
        <h2 data-reveal>Before, during, <Ink variant={1}>after</Ink></h2>
        <p className="muted">Policies and healing instructions in one place.</p>
      </div>
      <div className="faq">
        {FAQ.map((g, gi) => (
          <div className="faq-group" key={g.group} data-reveal>
            <h3 className="faq-group-title mono">{g.group}</h3>
            {g.items.map((it, ii) => {
              const id = `${gi}-${ii}`;
              const isOpen = open === id;
              return (
                <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={id}>
                  <button className="faq-q" aria-expanded={isOpen} aria-controls={`faq-${id}`} onClick={() => setOpen(isOpen ? null : id)}>
                    {it.q}<span className="faq-icon" aria-hidden="true" />
                  </button>
                  <div className="faq-a" id={`faq-${id}`} role="region">
                    <div><p>{it.a}</p></div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
