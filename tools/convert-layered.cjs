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
// Darkest layer = linework (draws as an outline, then fills). Every other layer is a
// tone that shades in afterwards, darkest first, so colour pieces bloom in stages.
const lineFill = fills[fills.length - 1];
const tones = fills.slice(0, -1).reverse(); // dark → light
const out = [
  ...tones.slice().reverse().map((f) => `<path class="wl wl-tone" style="--k:${tones.indexOf(f)}" fill="${f}" fill-rule="evenodd" d="${byFill[f].join(' ')}"/>`),
  `<path class="wl wl-line" pathLength="1" fill="${lineFill}" fill-rule="evenodd" d="${byFill[lineFill].join(' ')}"/>`,
].join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${out}</svg>`;
const dest = path.join(__dirname, '..', 'public', 'art', `${slug}.svg`);
fs.writeFileSync(dest, svg);
console.log(`${slug}: ${items.length} paths, ${fills.length} tones (${fills.join(' ')}) → public/art/${slug}.svg ${(svg.length / 1024).toFixed(0)} KB`);
