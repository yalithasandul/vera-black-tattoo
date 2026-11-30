// Pre-render every art layer SVG to a transparent WebP using headless Edge/Chrome.
// Raster layers decode off the main thread, so the page never stalls drawing huge paths.
//   node tools/rasterize-art.mjs            (all pieces in src/data/art-layers.json)
//   node tools/rasterize-art.mjs koi        (one piece)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'src', 'data', 'art-layers.json');
const LONG_SIDE = 1100;   // px, full size for the large sheet (~520px shown, 2× for retina)
const SMALL_SIDE = 560;   // px, for flash cards and thumbnails (~300px shown)
const QUALITY = 0.86;

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
];
const browser = BROWSERS.find((b) => fs.existsSync(b));
if (!browser) { console.error('No Edge/Chrome found for rasterising.'); process.exit(1); }

const all = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const only = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const port = 9600 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'art-raster-'));
const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, '--allow-file-access-from-files', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.length) break; } catch {} await sleep(250); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });

const render = async (svgPath, w, h) => {
  const svg = fs.readFileSync(svgPath, 'utf8');
  const expr = `new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = ${w}; c.height = ${h};
      c.getContext('2d').drawImage(img, 0, 0, ${w}, ${h}); res(c.toDataURL('image/webp', ${QUALITY})); };
    img.onerror = () => rej('load failed');
    img.src = 'data:image/svg+xml;base64,' + ${JSON.stringify(Buffer.from(svg).toString('base64'))};
  })`;
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  const url = r.result?.result?.value;
  if (!url) throw new Error(`render failed for ${svgPath}`);
  return Buffer.from(url.split(',')[1], 'base64');
};

// Drawing order for the linework: each connected stroke starts at its top-most pixel and the
// "ink" travels outward along the line (geodesic BFS). Encoded as a grayscale PNG: dark = early.
const orderMap = async (svgPath, w, h) => {
  const svg = fs.readFileSync(svgPath, 'utf8');
  const expr = `new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const W = ${w}, H = ${h}, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H);
      const px = g.getImageData(0, 0, W, H).data, N = W * H;
      const ink = new Uint8Array(N); for (let i = 0; i < N; i++) ink[i] = px[i * 4 + 3] > 24 ? 1 : 0;
      const comp = new Int32Array(N).fill(-1), dist = new Float32Array(N), q = new Int32Array(N);
      const comps = [];
      const nb = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1];
      for (let s = 0; s < N; s++) {           // scan top→bottom, so each component's seed is its top pixel
        if (!ink[s] || comp[s] >= 0) continue;
        const id = comps.length; let qh = 0, qt = 0, max = 0;
        comp[s] = id; dist[s] = 0; q[qt++] = s;
        while (qh < qt) {
          const i = q[qh++], x = i % W;
          for (let k = 0; k < 8; k++) {
            const j = i + nb[k]; if (j < 0 || j >= N) continue;
            const jx = j % W; if (Math.abs(jx - x) > 1) continue;
            if (!ink[j] || comp[j] >= 0) continue;
            comp[j] = id; dist[j] = dist[i] + (k < 4 ? 1 : 1.414); if (dist[j] > max) max = dist[j]; q[qt++] = j;
          }
        }
        comps.push({ seedY: Math.floor(s / W), max: max || 1, size: qt });
      }
      // stagger strokes by where they start (top first); big strokes take longer than specks
      const n = comps.length;
      const start = comps.map((cp) => 0.45 * (cp.seedY / H));
      const out = g.createImageData(W, H), o = out.data;
      for (let i = 0; i < N; i++) {
        let t = 1;
        if (ink[i]) { const cp = comps[comp[i]], s0 = start[comp[i]]; const span = cp.size < 40 ? 0.08 : 1 - s0; t = Math.min(1, s0 + span * (dist[i] / cp.max)); }
        const v = Math.round(t * 255); o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v; o[i * 4 + 3] = 255;
      }
      g.putImageData(out, 0, 0);
      res(c.toDataURL('image/png'));
    };
    img.onerror = () => rej('load failed');
    img.src = 'data:image/svg+xml;base64,' + ${JSON.stringify(Buffer.from(svg).toString('base64'))};
  })`;
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  const url = r.result?.result?.value;
  if (!url) throw new Error(`order map failed for ${svgPath}`);
  return Buffer.from(url.split(',')[1], 'base64');
};

for (const [slug, art] of Object.entries(all)) {
  if (only && slug !== only) continue;
  const s = LONG_SIDE / Math.max(art.w, art.h);
  const w = Math.round(art.w * s), h = Math.round(art.h * s);
  const dir = path.join(ROOT, 'public', 'art', slug);
  let total = 0;
  const ss = SMALL_SIDE / Math.max(art.w, art.h);
  const sw = Math.round(art.w * ss), sh = Math.round(art.h * ss);
  for (const L of art.layers) {
    const base = L.file.replace(/\.[\w.]+$/, '');
    const src = path.join(dir, `${base}.svg`);
    if (!fs.existsSync(src)) { console.warn(`  missing ${src} (re-run the converter first)`); continue; }
    const big = await render(src, w, h);
    const small = await render(src, sw, sh);
    fs.writeFileSync(path.join(dir, `${base}.webp`), big);
    fs.writeFileSync(path.join(dir, `${base}.sm.webp`), small);
    if (L.kind === 'line') {
      const order = await orderMap(src, sw, sh);
      fs.writeFileSync(path.join(dir, `${base}.order.png`), order);
      L.order = `${base}.order.png`; total += order.length;
    }
    fs.unlinkSync(src);              // the site only ships the raster layers
    L.file = `${base}.webp`; L.sm = `${base}.sm.webp`; total += big.length + small.length;
  }
  console.log(`${slug}: ${art.layers.length} layers → ${(total / 1024).toFixed(0)} KB webp at ${w}×${h}`);
}
fs.writeFileSync(MANIFEST, JSON.stringify(all, null, 2) + '\n');
ws.close(); proc.kill();
await sleep(800);
try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* browser may still hold files; temp dir is harmless */ }
process.exit(0);
