import { useCallback, useEffect, useRef, useState } from 'react';

// Animates a real tattoo photo the way it is actually made:
//  1. purple transfer stencil spreads over the skin
//  2. black linework replaces the stencil
//  3. shading packs in until the full photo is there
// Lines are extracted from the photo itself (Sobel edges), so it is the exact piece.

const SCALE = 2;          // work at 2× the source for smoother lines
const DURATION = 7500;    // ms for the full session

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function prepare(img) {
  const W = img.naturalWidth * SCALE, H = img.naturalHeight * SCALE;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, W, H);
  const src = g.getImageData(0, 0, W, H).data;
  const N = W * H;

  // grayscale + light blur
  const gray = new Float32Array(N);
  for (let i = 0; i < N; i++) gray[i] = (src[i * 4] * 0.299 + src[i * 4 + 1] * 0.587 + src[i * 4 + 2] * 0.114) / 255;
  const blur = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let s = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += gray[(y + dy) * W + x + dx];
    blur[y * W + x] = s / 9;
  }

  // Sobel edges → linework strength 0..1
  const mag = new Float32Array(N);
  let max = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const gx = -blur[i - W - 1] - 2 * blur[i - 1] - blur[i + W - 1] + blur[i - W + 1] + 2 * blur[i + 1] + blur[i + W + 1];
    const gy = -blur[i - W - 1] - 2 * blur[i - W] - blur[i - W + 1] + blur[i + W - 1] + 2 * blur[i + W] + blur[i + W + 1];
    const m = Math.hypot(gx, gy);
    mag[i] = m; if (m > max) max = m;
  }
  const edge = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const v = mag[i] / (max * 0.45);
    edge[i] = clamp((v - 0.22) / 0.5) * (0.55 + 0.45 * (1 - gray[i])); // darker areas ink heavier
  }

  // Reveal order: spreads out from between the eyes, with an organic noisy front.
  const cell = 14 * SCALE;
  const order = new Float32Array(N);
  const cx = W * 0.5, cy = H * 0.38, R = Math.hypot(W, H) * 0.62;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const n = (hash(x0, y0) * (1 - fx) + hash(x0 + 1, y0) * fx) * (1 - fy) + (hash(x0, y0 + 1) * (1 - fx) + hash(x0 + 1, y0 + 1) * fx) * fy;
    order[y * W + x] = clamp(0.72 * (Math.hypot(x - cx, y - cy) / R) + 0.28 * n);
  }
  return { W, H, src, edge, order };
}

export default function InkReveal({ src, alt }) {
  const canvas = useRef(null);
  const wrap = useRef(null);
  const data = useRef(null);
  const raf = useRef(0);
  const [phase, setPhase] = useState('Stencil');
  const [done, setDone] = useState(false);
  const started = useRef(false);

  const draw = useCallback((u) => {
    const d = data.current, cv = canvas.current;
    if (!d || !cv) return;
    const g = cv.getContext('2d');
    const out = g.createImageData(d.W, d.H);
    const o = out.data;
    const pA = ease(u / 0.38) * 1.06;            // stencil front
    const pB = ease((u - 0.22) / 0.4) * 1.06;    // linework front
    const pC = ease((u - 0.48) / 0.52) * 1.1;    // shading front
    const PAPER = [233, 222, 208];               // bare skin tone
    const STEN = [92, 64, 170];                  // transfer purple
    for (let i = 0, N = d.W * d.H; i < N; i++) {
      const t = d.order[i], e = d.edge[i], k = i * 4;
      const a = clamp((pA - t) / 0.05), b = clamp((pB - t) / 0.05), c = clamp((pC - t) / 0.12);
      let r = PAPER[0], gg = PAPER[1], bb = PAPER[2];
      const st = e * a * (1 - b) * 0.85;          // stencil
      r += (STEN[0] - r) * st; gg += (STEN[1] - gg) * st; bb += (STEN[2] - bb) * st;
      const ln = e * b;                            // black line
      r += (18 - r) * ln; gg += (16 - gg) * ln; bb += (16 - bb) * ln;
      r += (d.src[k] - r) * c; gg += (d.src[k + 1] - gg) * c; bb += (d.src[k + 2] - bb) * c;   // shading
      const fresh = Math.exp(-Math.pow((pC - t) / 0.05, 2)) * (pC < 1.08 ? 1 : 0);       // fresh-ink redness at the front
      r = r + (255 - r) * fresh * 0.08; gg *= 1 - fresh * 0.14; bb *= 1 - fresh * 0.16;
      o[k] = r; o[k + 1] = gg; o[k + 2] = bb; o[k + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    setPhase(u < 0.3 ? 'Stencil' : u < 0.6 ? 'Lining' : u < 1 ? 'Shading' : 'Healed');
  }, []);

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setDone(false);
    const t0 = performance.now();
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / DURATION);
      draw(u);
      if (u < 1) raf.current = requestAnimationFrame(tick);
      else setDone(true);
    };
    raf.current = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      data.current = prepare(img);
      const cv = canvas.current;
      cv.width = data.current.W; cv.height = data.current.H;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      draw(reduced ? 1 : 0);
      if (reduced) { setDone(true); return; }
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !started.current) { started.current = true; play(); io.disconnect(); }
      }, { threshold: 0.45 });
      io.observe(wrap.current);
    };
    return () => cancelAnimationFrame(raf.current);
  }, [src, draw, play]);

  return (
    <div ref={wrap} className="ink-reveal">
      <canvas ref={canvas} role="img" aria-label={alt} />
      <div className="ink-reveal-bar mono">
        <span className={`ink-phase ${done ? 'is-done' : ''}`}><i />{phase}</span>
        <button type="button" className="link-btn" onClick={play} data-cursor="Replay">Replay session ↻</button>
      </div>
    </div>
  );
}
