// Convert a ready-made 3-tone SVG (light / mid / dark fills) into the site's
// animated layer format:  node tools/convert-layered.cjs art-src/x.svg [slug]
// The darkest layer draws as an outline then fills; the greys shade in after.
const fs = require('fs');
const path = require('path');
const [, , file, slugArg] = process.argv;
const src = fs.readFileSync(file, 'utf8');
const slug = slugArg || path.basename(file).replace(/\.[^.]+$/, '');
const vb = (src.match(/viewBox="([^"]+)"/) || [, '0 0 1024 1024'])[1];

// Collect every path with its effective fill (its own, or its parent <g>'s).
const items = [];
const re = /<g\b([^>]*)>|<\/g>|<path\b([^>]*?)\/?>/g;
const stack = [];
let m;
while ((m = re.exec(src))) {
  if (m[1] !== undefined) stack.push((m[1].match(/fill="([^"]+)"/) || [])[1]);
  else if (m[0] === '</g>') stack.pop();
  else {
    const a = m[2];
    const d = (a.match(/\bd="([^"]+)"/) || [])[1];
    const fill = (a.match(/fill="([^"]+)"/) || [])[1] || [...stack].reverse().find(Boolean) || '#000';
    if (d) items.push({ d: d.replace(/\s+/g, ' ').trim(), fill });
  }
}
const lum = (hex) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114); };
// group by fill, lightest first
const byFill = {};
for (const it of items) (byFill[it.fill] ||= []).push(it.d);
const fills = Object.keys(byFill).sort((a, b) => lum(b) - lum(a));
const cls = fills.length >= 3 ? ['wl-shade2', 'wl-shade1', 'wl-line'] : fills.length === 2 ? ['wl-shade1', 'wl-line'] : ['wl-line'];
const out = fills.map((f, i) => {
  const c = cls[Math.max(0, cls.length - fills.length + i)] || 'wl-shade3';
  const line = c === 'wl-line';
  return `<path class="wl ${c}"${line ? ' pathLength="1"' : ''} fill="${f}" fill-rule="evenodd" d="${byFill[f].join(' ')}"/>`;
}).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${out}</svg>`;
const dest = path.join(__dirname, '..', 'public', 'art', `${slug}.svg`);
fs.writeFileSync(dest, svg);
console.log(`${slug}: ${items.length} paths, ${fills.length} tones (${fills.join(' ')}) → public/art/${slug}.svg ${(svg.length / 1024).toFixed(0)} KB`);
