// Shared writer for layered art.
// Each piece becomes public/art/<slug>/<layer>.svg (one small SVG per layer, shown as <img>
// so the browser rasterises it once), plus an entry in src/data/art-layers.json.
// The site animates layers with transform/opacity only, which never repaints the paths.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const MANIFEST = path.join(ROOT, 'src', 'data', 'art-layers.json');

function pathTag(p) {
  const stroke = p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw || 2}" stroke-linejoin="round" stroke-linecap="round"` : '';
  const fill = p.fill === 'none' ? 'none' : p.fill;
  return `<path fill="${fill}" fill-rule="evenodd"${stroke} d="${p.d}"/>`;
}

/**
 * @param {string} slug
 * @param {string} viewBox
 * @param {{kind:'line'|'tone', paths:{d:string, fill:string, stroke?:string, sw?:number}[]}[]} layers  bottom → top
 */
function writeArt(slug, viewBox, layers) {
  const dir = path.join(ROOT, 'public', 'art', slug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const [, , w, h] = viewBox.split(/\s+/).map(Number);
  let tone = 0;
  const entries = layers.map((L, i) => {
    const file = `${i}.svg`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${L.paths.map(pathTag).join('')}</svg>`;
    fs.writeFileSync(path.join(dir, file), svg);
    return { file, kind: L.kind, k: L.kind === 'tone' ? tone++ : 0, kb: Math.round(svg.length / 1024) };
  });
  // tones shade in darkest first: re-number k so the darkest tone (nearest the top) is 0
  const tones = entries.filter((e) => e.kind === 'tone');
  tones.forEach((e, i) => { e.k = tones.length - 1 - i; });

  const all = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  all[slug] = { w, h, layers: entries.map(({ file, kind, k }) => ({ file, kind, k })) };
  fs.writeFileSync(MANIFEST, JSON.stringify(all, null, 2) + '\n');
  // remove the old single-file version if present
  fs.rmSync(path.join(ROOT, 'public', 'art', `${slug}.svg`), { force: true });
  console.log(`${slug}: ${entries.length} layers (${entries.map((e) => `${e.kind}${e.kind === 'tone' ? e.k : ''} ${e.kb}KB`).join(', ')})`);
}

module.exports = { writeArt };
