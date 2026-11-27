import { useState } from 'react';

// Simple clickable figure. Regions are drawn as overlay shapes on a line silhouette.
const FRONT = [
  { id: 'Sternum', d: 'M88 70h24v34H88z' },
  { id: 'Ribcage', d: 'M72 74h14v34H72zM114 74h14v34h-14z' },
  { id: 'Shoulder', d: 'M60 58c4-8 14-10 22-8v14H62zM118 50c8-2 18 0 22 8l-2 6h-20z' },
  { id: 'Forearm', d: 'M44 110l10 2-6 42-10-2zM146 112l10-2 6 42-10 2z' },
  { id: 'Inner Arm', d: 'M54 66l10 2-8 42-10-2zM136 68l10-2 8 42-10 2z' },
  { id: 'Thigh', d: 'M76 128h22v44H78zM102 128h22l-2 44h-20z' },
  { id: 'Calf', d: 'M80 178h16l-2 40H82zM104 178h16l-2 40h-12z' },
  { id: 'Ankle', d: 'M82 222h12v10H82zM106 222h12v10h-12z' },
];
const BACK = [
  { id: 'Upper Back', d: 'M74 58h52v32H74z' },
  { id: 'Spine', d: 'M94 92h12v34H94z' },
  { id: 'Lower Back', d: 'M76 98h16v26H76zM108 98h16v26h-16z' },
  { id: 'Back of Arm', d: 'M54 66l10 2-8 42-10-2zM136 68l10-2 8 42-10 2z' },
  { id: 'Back of Thigh', d: 'M76 128h22v44H78zM102 128h22l-2 44h-20z' },
  { id: 'Calf', d: 'M80 178h16l-2 40H82zM104 178h16l-2 40h-12z' },
];

const SILHOUETTE = 'M100 8c10 0 16 8 16 18s-6 18-16 18-16-8-16-18 6-18 16-18zM90 44h20l2 6c14 0 26 4 30 12l14 44 8 50-10 2-12-48-8-28-2 46 4 44-4 52-4 22H104l-2-70h-4l-2 70H80l-4-22-4-52 4-44-2-46-8 28-12 48-10-2 8-50 14-44c4-8 16-12 30-12z';

export default function BodyMap({ value, onChange }) {
  const [side, setSide] = useState('Front');
  const regions = side === 'Front' ? FRONT : BACK;
  return (
    <div className="bodymap">
      <div className="seg" role="tablist">
        {['Front', 'Back'].map((s) => (
          <button key={s} type="button" role="tab" aria-selected={side === s} className={side === s ? 'is-active' : ''} onClick={() => setSide(s)}>{s}</button>
        ))}
      </div>
      <svg viewBox="0 0 200 250" className="bodymap-svg" role="group" aria-label={`${side} body placement`}>
        <path d={SILHOUETTE} className="body-outline" />
        {regions.map((r) => (
          <path
            key={r.id}
            d={r.d}
            tabIndex={0}
            role="button"
            aria-label={r.id}
            aria-pressed={value === r.id}
            className={`body-region ${value === r.id ? 'is-active' : ''}`}
            onClick={() => onChange(r.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onChange(r.id))}
          >
            <title>{r.id}</title>
          </path>
        ))}
      </svg>
      <div className="pill-row center">
        {[...new Set(regions.map((r) => r.id))].map((id) => (
          <button key={id} type="button" className={`pill pill-sm ${value === id ? 'is-active' : ''}`} onClick={() => onChange(id)}>{id}</button>
        ))}
      </div>
    </div>
  );
}
