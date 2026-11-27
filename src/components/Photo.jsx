import { useState } from 'react';

// Real photo that can't break the layout: the frame keeps its size while
// loading (shimmer), fades the image in, and shows a quiet placeholder on error.
export default function Photo({ src, alt, className = '', ratio }) {
  const [state, setState] = useState('loading');
  return (
    <div className={`photo is-${state} ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {state !== 'error' && (
        <img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setState('ready')} onError={() => setState('error')} />
      )}
      {state === 'error' && <span className="photo-missing mono">Photo unavailable</span>}
    </div>
  );
}
