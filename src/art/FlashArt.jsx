import { useState } from 'react';

// Hand-built line-art flash. Strokes use currentColor so CSS can tint them.
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ART = {
  peony: (
    <g {...P}>
      <path d="M100 150c-30 0-48-18-48-40 0-14 10-22 20-22-6-14 4-30 20-28 4-12 20-16 28-6 10-8 26-2 26 12 14 0 22 14 16 26 10 4 14 18 6 28-6 18-34 30-68 30z" />
      <path d="M100 150c-12-12-14-30-4-44M100 150c14-10 20-28 12-46M84 108c8-6 22-6 30 2M78 88c10 4 18 12 22 22M126 88c-10 4-18 14-20 24" />
      <path d="M100 150v40M100 172c-18-2-30-14-34-28 16 2 28 12 34 28zM100 180c16-4 26-14 30-28-16 4-26 14-30 28z" />
      <circle cx="100" cy="112" r="3" fill="currentColor" />
    </g>
  ),
  dagger: (
    <g {...P}>
      <path d="M100 20l8 22v86h-16V42z" />
      <path d="M100 42v86" strokeWidth="1" />
      <path d="M70 128h60M76 128c0 6 6 8 10 8h28c4 0 10-2 10-8" />
      <path d="M94 136h12v30h-12z M100 166v14" />
      <circle cx="100" cy="186" r="6" />
      <path d="M100 96c-22-4-34 8-34 20 0 14 16 20 34 12 18 8 34 2 34-12 0-12-12-24-34-20z" />
      <path d="M86 108c6 6 22 6 28 0M92 116c4 4 12 4 16 0" />
      <path d="M66 116c-14 2-22 12-24 22 12 0 22-6 24-22zM134 116c14 2 22 12 24 22-12 0-22-6-24-22z" />
    </g>
  ),
  moth: (
    <g {...P}>
      {/* body */}
      <path d="M100 70c-7 0-9 10-9 22 0 22 4 50 9 62 5-12 9-40 9-62 0-12-2-22-9-22z" />
      <path d="M93 104h14M93 114h14M94 124h12M96 134h8" strokeWidth="1" />
      {/* skull marking on thorax */}
      <path d="M100 76c-5 0-7 4-7 8s2 6 4 7v3h6v-3c2-1 4-3 4-7s-2-8-7-8z" strokeWidth="1.1" />
      <circle cx="97.5" cy="83" r="1.3" fill="currentColor" /><circle cx="102.5" cy="83" r="1.3" fill="currentColor" />
      {/* forewings */}
      <path d="M92 84C74 62 44 52 18 58c4 8 8 14 14 18 18 12 40 18 60 22" />
      <path d="M108 84c18-22 48-32 74-26-4 8-8 14-14 18-18 12-40 18-60 22" />
      <path d="M92 90C70 78 48 70 28 68M108 90c22-12 44-20 64-22M90 96C70 92 52 86 40 78M110 96c20-4 38-10 50-18" strokeWidth=".8" />
      <path d="M44 66c6 4 10 4 14 2M156 66c-6 4-10 4-14 2M60 74c4 3 8 3 12 1M140 74c-4 3-8 3-12 1" strokeWidth=".8" />
      {/* hindwings */}
      <path d="M92 102c-20 2-40 10-46 26-4 12 6 20 18 16 14-4 24-18 30-34" />
      <path d="M108 102c20 2 40 10 46 26 4 12-6 20-18 16-14-4-24-18-30-34" />
      <path d="M60 128c6-8 16-14 28-18M140 128c-6-8-16-14-28-18" strokeWidth=".8" />
      <circle cx="64" cy="130" r="5" strokeWidth="1" /><circle cx="136" cy="130" r="5" strokeWidth="1" />
      {/* antennae */}
      <path d="M97 72c-4-12-12-20-22-24M103 72c4-12 12-20 22-24" />
      <path d="M78 50l-3-2M76 52l-3-1M122 50l3-2M124 52l3-1" strokeWidth=".8" />
    </g>
  ),
  serpent: (
    <g {...P}>
      <path d="M60 170c-24-14-16-46 14-46h52c30 0 36-34 8-40H86c-26 0-26-32 0-34h34" />
      <path d="M66 160c-12-10-4-26 10-26h50c40 0 48-56 6-60H88c-14 0-14-14 0-14h30" />
      <path d="M118 50c10-10 28-6 30 6 2 10-8 16-20 12" />
      <circle cx="136" cy="54" r="2" fill="currentColor" />
      <path d="M150 58l10 2-8 4" />
      <path d="M80 130l6 6M96 130l6 6M112 130l6 6M128 78l6 6M112 78l6 6M96 78l6 6" strokeWidth="1" />
    </g>
  ),
  moon: (
    <g {...P}>
      <path d="M120 50a52 52 0 1 0 0 100 42 42 0 1 1 0-100z" />
      <path d="M140 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM150 120l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
      <circle cx="132" cy="98" r="1.5" fill="currentColor" />
    </g>
  ),
  fern: (
    <g {...P}>
      <path d="M100 186C96 140 100 80 118 24" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const y = 170 - i * 18, x = 99 + i * 2.2, w = 34 - i * 3.4;
        return (
          <g key={i}>
            <path d={`M${x} ${y}c-${w * 0.6}-4-${w}-14-${w}-22 ${w * 0.6} 0 ${w} 12 ${w} 22z`} />
            <path d={`M${x + 1} ${y - 4}c${w * 0.6}-4 ${w}-14 ${w}-22-${w * 0.6} 0-${w} 12-${w} 22z`} />
          </g>
        );
      })}
    </g>
  ),
  skull: (
    <g {...P}>
      <path d="M100 40c-34 0-52 24-50 54 1 16 10 26 18 30v18c0 6 6 10 12 10h40c6 0 12-4 12-10v-18c8-4 17-14 18-30 2-30-16-54-50-54z" />
      <path d="M80 92c-10 0-16 8-14 16 2 8 14 8 20 2 4-6 2-18-6-18zM120 92c10 0 16 8 14 16-2 8-14 8-20 2-4-6-2-18 6-18z" />
      <path d="M100 112l-6 14h12z" />
      <path d="M84 142v10M94 142v12M106 142v12M116 142v10M78 140h44" />
      <path d="M100 40c-6 8-6 18 0 24M90 52c2 6 8 10 10 12" strokeWidth="1" />
      <path d="M100 160c-14 6-30 4-42 18 18 4 34-4 42-18zM100 160c14 6 30 4 42 18-18 4-34-4-42-18z" />
    </g>
  ),
  swallow: (
    <g {...P}>
      <path d="M60 120c20-30 50-40 80-30-8 6-12 10-14 16 10 0 20 4 26 12-14 0-24 4-32 10l10 30c-12-6-20-14-26-24-12 6-28 8-44-14z" />
      <path d="M140 90c6-4 12-4 16 0-4 2-8 4-10 8" />
      <circle cx="138" cy="94" r="1.6" fill="currentColor" />
      <path d="M82 116c10-12 26-18 42-16M76 124c14 0 28-4 40-12" strokeWidth="1" />
      <path d="M90 140l-30 26M102 136l-18 40" />
    </g>
  ),
};

export const ART_KEYS = Object.keys(ART);

export function FlashArt({ art = 'peony', className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={`flash-art ${className}`} role="img" aria-hidden="true">
      {ART[art] || ART.peony}
    </svg>
  );
}

// Shows an external photo when given, falling back to SVG line art if it fails.
export function ArtImage({ image, art, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed) {
    return <img src={image} alt={alt} loading="lazy" className={`art-photo ${className}`} onError={() => setFailed(true)} />;
  }
  return <FlashArt art={art} className={className} />;
}
