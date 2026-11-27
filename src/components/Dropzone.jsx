import { useRef, useState } from 'react';
import { useToast } from './Toast';

const MAX_FILES = 5;
const MAX_MB = 5;

// Shrinks an image to a small JPEG data URL so it can live in localStorage.
function toThumb(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 360 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

export default function Dropzone({ files, onChange }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const toast = useToast();

  const add = async (list) => {
    const incoming = [...list];
    const room = MAX_FILES - files.length;
    if (room <= 0) return toast(`Up to ${MAX_FILES} images only.`, 'error');
    const ok = [];
    for (const f of incoming) {
      if (!f.type.startsWith('image/')) { toast(`${f.name} isn’t an image.`, 'error'); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { toast(`${f.name} is over ${MAX_MB}MB.`, 'error'); continue; }
      if (ok.length >= room) { toast(`Only ${MAX_FILES} images allowed. Extra files skipped.`, 'error'); break; }
      const src = await toThumb(f);
      if (src) ok.push({ id: Math.random().toString(36).slice(2), name: f.name, src });
    }
    if (ok.length) {
      onChange([...files, ...ok]);
      toast(`${ok.length} reference image${ok.length > 1 ? 's' : ''} added`);
    }
  };

  return (
    <div>
      <div
        className={`dropzone ${over ? 'is-over' : ''}`}
        tabIndex={0}
        role="button"
        aria-label="Upload reference images"
        onClick={() => input.current.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current.click())}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
        <p><b>Drop images here</b> or click to browse</p>
        <p className="mono small muted">JPG / PNG / WEBP · up to {MAX_FILES} files · {MAX_MB}MB each</p>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </div>
      {files.length > 0 && (
        <ul className="thumbs">
          {files.map((f) => (
            <li key={f.id}>
              <img src={f.src} alt={f.name} />
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onChange(files.filter((x) => x.id !== f.id))}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
