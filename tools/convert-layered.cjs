// Convert a ready-made multi-tone SVG (grey or colour fills) into the site's layered art:
//   node tools/convert-layered.cjs art-src/x.svg [slug]
// The darkest fill is the linework; every other fill is a tone that shades in afterwards.
//
// Optional tweaks in art-src/<slug>.json:
//   { "recolor": { "#b8b8b8": "#8a8a8a" },        replace a fill colour
//     "lineStroke": 2,                             thicken the linework by stroking it
//     "outline": { "fills": ["#c81d4e"], "width": 10, "color": "#111" } }  black outline behind those shapes
const fs = require('fs');
const path = require('path');
const { writeArt } = require('./lib-layers.cjs');

const [, , file, slugArg] = process.argv;
const src = fs.readFileSync(file, 'utf8');
const slug = slugArg || path.basename(file).replace(/\.[^.]+$/, '');
const viewBox = (src.match(/viewBox="([^"]+)"/) || [, '0 0 1024 1024'])[1];
const optFile = path.join(path.dirname(file), `${slug}.json`);
const opt = fs.existsSync(optFile) ? JSON.parse(fs.readFileSync(optFile, 'utf8')) : {};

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
    const fill = ((a.match(/fill="([^"]+)"/) || [])[1] || [...stack].reverse().find(Boolean) || '#000').toLowerCase();
    if (d) items.push({ d: d.replace(/\s+/g, ' ').trim(), fill });
  }
}
const lum = (hex) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
const byFill = {};
for (const it of items) (byFill[it.fill] ||= []).push(it.d);
const fills = Object.keys(byFill).sort((a, b) => lum(b) - lum(a)); // light → dark
const recolor = Object.fromEntries(Object.entries(opt.recolor || {}).map(([k, v]) => [k.toLowerCase(), v]));
const col = (f) => recolor[f] || f;

const lineFill = fills[fills.length - 1];
const layers = fills.slice(0, -1).map((f) => ({ kind: 'tone', paths: [{ d: byFill[f].join(' '), fill: col(f) }] }));

// optional solid base under the whole piece (fills paper gaps) + bold outer contour
if (opt.base) {
  const all = fills.flatMap((f) => byFill[f]).join(' ');
  const b = opt.base;
  layers.unshift({ kind: 'tone', paths: [{ d: all, fill: b.fill, stroke: b.fill, sw: b.width || 8 }] });
  if (b.contour) layers.unshift({ kind: 'tone', paths: [{ d: all, fill: b.contour, stroke: b.contour, sw: b.contourWidth || 14 }] });
}

// optional black outline sitting just under the outlined shapes
if (opt.outline) {
  const ol = opt.outline.fills.map((f) => f.toLowerCase());
  const d = ol.flatMap((f) => byFill[f] || []).join(' ');
  const firstIdx = Math.min(...ol.map((f) => fills.indexOf(f)).filter((i) => i >= 0));
  layers.splice(firstIdx, 0, { kind: 'tone', paths: [{ d, fill: opt.outline.color || '#111', stroke: opt.outline.color || '#111', sw: opt.outline.width || 8 }] });
}

const line = { d: byFill[lineFill].join(' '), fill: col(lineFill) };
const lsw = opt.lineStroke ?? 1.2; // firm up fine linework so it stays defined when scaled down
if (lsw) { line.stroke = col(lineFill); line.sw = lsw; }
layers.push({ kind: 'line', paths: [line] });

writeArt(slug, viewBox, layers);
