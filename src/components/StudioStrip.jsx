import { STUDIO_PHOTOS } from '../data/seed';
import Photo from './Photo';

// Real photos from the studio — sits right under the hero so the page
// opens on skin and needles before the line drawings begin.
export default function StudioStrip() {
  return (
    <section className="section studio-strip" aria-label="In the studio">
      <div className="studio-head">
        <span className="eyebrow mono" data-reveal>In the chair</span>
        <p className="muted" data-reveal>Real sessions at Hollow Pine Studio.</p>
      </div>
      <div className="studio-grid">
        {STUDIO_PHOTOS.map((p, i) => (
          <figure key={p.id} className="studio-shot" data-reveal style={{ '--d': `${i * 90}ms` }}>
            <Photo src={p.photo} alt={p.caption} />
            <figcaption className="mono">{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
