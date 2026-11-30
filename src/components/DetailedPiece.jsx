import { useState } from 'react';
import TracedSvg from './TracedSvg';
import ART from '../data/art-layers.json';

// A large traced piece on a paper sheet. Click the sheet to watch the session again.
export default function DetailedPiece({ slug = 'celtic-wolf', label = 'Celtic wolf', tag }) {
  const [replay, setReplay] = useState(0);
  const a = ART[slug] || { w: 1, h: 1 };
  return (
    <button type="button" className="wolf-sheet" style={{ aspectRatio: `${a.w} / ${a.h}` }} data-cursor="Redraw" aria-label={`Redraw ${label}`} onClick={() => setReplay((r) => r + 1)}>
      <TracedSvg slug={slug} label={`${label}, tattoo design`} replay={replay} className="sheet-art" large />
      {tag && <span className="wolf-sheet-tag mono">{tag}</span>}
    </button>
  );
}
