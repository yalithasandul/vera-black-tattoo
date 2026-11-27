// Turn detailed tattoo art into animated, layered SVGs for the site.
//
//   1. Drop PNG/JPG files into  art-src/   (black ink on transparent or white works best,
//      at least ~900px tall). The file name becomes the slug, e.g. celtic-wolf.png.
//   2. Optional: add a line to art-src/meta.json  { "celtic-wolf": { "title": "...", "note": "..." } }
//   3. Run:  npm run trace
//
// Output: public/art/<slug>.svg  (5 stacked tone layers, light wash → solid line)
//         src/data/masterpieces.json  (list the gallery reads)
const fs = require('fs');
const path = require('path');
const Jimp = require('jimp');
const potrace = require('potrace');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'art-src');
const OUT = path.join(ROOT, 'public', 'art');
const MANIFEST = path.join(ROOT, 'src', 'data', 'masterpieces.json');

const LAYERS = [
  { t: 232, o: 0.16, id: 'wash' },
  { t: 200, o: 0.26, id: 'shade3' },
  { t: 160, o: 0.38, id: 'shade2' },
  { t: 110, o: 0.6, id: 'shade1' },
  { t: 60, o: 1, id: 'line' },
];

const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n))).replace(/\s+/g, ' ');
const trace = (file, t, turd) => new Promise((res, rej) =>
  potrace.trace(file, { threshold: t, turdSize: turd, optTolerance: 0.35, alphaMax: 1, color: '#000', background: 'transparent' },
    (e, svg) => (e ? rej(e) : res((svg.match(/ d="([^"]+)"/) || [])[1] || ''))));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const meta = fs.existsSync(path.join(SRC, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8')) : {};
  const files = fs.readdirSync(SRC).filter((f) => /\.(png|jpe?g)$/i.test(f));
  const list = [];
  for (const f of files) {
    const slug = f.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const img = await Jimp.read(path.join(SRC, f));
    // Flatten to grayscale on white: ink alpha (if any) and luminance both count.
    img.scan(0, 0, img.bitmap.width, img.bitmap.height, function (x, y, i) {
      const d = this.bitmap.data, a = d[i + 3] / 255;
      const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      const v = Math.round(255 * (1 - a) + lum * a);
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    });
    const W = img.bitmap.width, H = img.bitmap.height;
    const tmp = path.join(SRC, `.${slug}.flat.png`);
    await img.writeAsync(tmp);
    const paths = [];
    for (const L of LAYERS) {
      const d = round(await trace(tmp, L.t, L.id === 'line' ? 3 : 6));
      paths.push(`<path class="wl wl-${L.id}"${L.id === 'line' ? ' pathLength="1"' : ''} fill="#111" fill-rule="evenodd" fill-opacity="${L.o}" d="${d}"/>`);
    }
    fs.unlinkSync(tmp);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${paths.join('')}</svg>`;
    fs.writeFileSync(path.join(OUT, `${slug}.svg`), svg);
    const m = meta[slug] || {};
    list.push({ slug, w: W, h: H, title: m.title || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), note: m.note || '' });
    console.log(`traced ${f} → public/art/${slug}.svg (${(svg.length / 1024).toFixed(0)} KB)`);
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(list, null, 2) + '\n');
  console.log(`wrote ${list.length} piece(s) to src/data/masterpieces.json`);
})();
