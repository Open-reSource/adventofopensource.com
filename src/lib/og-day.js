// The days' Open Graph cards (1200 × 630 PNG), drawn at build time by src/pages/og/[...slug].png.js: the day's letter.
// On the snow stock, a parchment sheet punched along its top, as the stories are on the day pages (src/styles/site.css,
// section 2); on it the week typed as a kicker, the day's title in Grenze Gotisch, its lead in IM Fell English, the
// address in Courier 700; on the right the day's number blind-debossed into the parchment at 300 px in the gothic, the
// three runes pressed under it. Every line is set as outlines (opentype.js, from the same WOFF files the pages serve
// through fontsource) into one SVG that resvg rasterises, as the package's own paper cards are. Light only: a card is
// shown on somebody else's page.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import * as opentypeModule from 'opentype.js';
import snowflake from '../assets/beginner-rune.svg?raw';
import snowball from '../assets/intermediate-rune.svg?raw';
import ice from '../assets/advanced-rune.svg?raw';

const opentype = Reflect.get(opentypeModule, 'default') ?? opentypeModule;
const require = createRequire(import.meta.url);

const W = 1200, H = 630;
// The sheet: 56 px from the sides, 48 from the top and bottom; its text 56 px in; the number's column 360 px wide.
const SHEET = { x: 56, y: 48, w: 1088, h: 534 };
const PAD = 56, X = SHEET.x + PAD, NUM_W = 360, GAP = 40;
const TEXT_W = SHEET.w - 2 * PAD - NUM_W - GAP;
const NUM_SIZE = 300, RUNE = 56, RUNE_GAP = 36, MARK = 44;

// The snow stock (site.css, section 1, light) and the parchment (section 2a, light).
const SNOW = { field: '#f6f9fd', tint: '0.059 0.09 0.149' };
const PARCH = {
  field: '#efe8d6', tint: '0.26 0.18 0.08',
  ink: '#1e1710', reading: '#241c12', muted: '#5b4b37', line: '#a6957a',
  shadow: { color: '#0f1726', alpha: 0.3 },
  // The press tones (--aoos-parch-press-*).
  tone: { floor: ['#f6f0e2', 0.9], lo: ['#422d14', 0.3], edge: ['#422d14', 0.36], hi: ['#fffdf6', 0.95], lip: ['#fffdf6', 1] },
  hole: { floor: ['#f6f0e2', 0.9], shade: ['#422d14', 0.3], hi: ['#fffdf6', 0.9] },
};
// The presses' geometry, as the paper look draws them: the deep press for the number, the shallow one under 80 px.
const PRESS = {
  xl: { shade: [8, 6], edge: 1.6, wall: [-2.2, 0.8], lip: 1.5 },
  small: { shade: [2, 1.2], edge: 1, wall: [-1.25, 0.5], lip: 1 },
};
const GRAIN = 256;

const woff = (pkg, file) => {
  const b = readFileSync(require.resolve(`@fontsource/${pkg}/files/${file}`));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
let FACES;
const faces = () => (FACES ??= {
  gotisch: woff('grenze-gotisch', 'grenze-gotisch-latin-700-normal.woff'),
  fell: woff('im-fell-english', 'im-fell-english-latin-400-normal.woff'),
  type: woff('courier-prime', 'courier-prime-latin-400-normal.woff'),
  typeBold: woff('courier-prime', 'courier-prime-latin-700-normal.woff'),
});

const n2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** A face's width function, `(text, size, letterSpacing em) => px`. */
const widthOf = (f) => (text, size, ls = 0) => {
  const glyphs = [...text].map((c) => f.charToGlyph(c));
  let units = 0;
  glyphs.forEach((g, i) => { units += g.advanceWidth + (i ? f.getKerningValue(glyphs[i - 1], g) : 0); });
  return (units * size) / f.unitsPerEm + ls * size * glyphs.length;
};
const capHeight = (f, size) => ((f.tables.os2?.sCapHeight ?? f.ascender * 0.7) * size) / f.unitsPerEm;
const ARGS = { M: ['x', 'y'], L: ['x', 'y'], Q: ['x1', 'y1', 'x', 'y'], C: ['x1', 'y1', 'x2', 'y2', 'x', 'y'], Z: [] };
const pathData = (path) => path.commands.map((c) => c.type + ARGS[c.type].map((k) => n2(c[k])).join(' ')).join('');
/** One line as an SVG path, its left edge at `x`, its baseline at `y`. */
function setText(f, text, x, y, size, fill, ls = 0) {
  const glyphs = [...text].map((c) => f.charToGlyph(c));
  let cx = x, d = '';
  glyphs.forEach((g, i) => {
    if (i) cx += (f.getKerningValue(glyphs[i - 1], g) * size) / f.unitsPerEm;
    d += pathData(g.getPath(cx, y, size));
    cx += (g.advanceWidth * size) / f.unitsPerEm + ls * size;
  });
  return d ? `<path fill="${fill}" d="${d}"/>` : '';
}
/** Greedy word wrap to `width` by `measure`; at most `max` lines, the last ending in an ellipsis when text is left. */
function wrap(text, width, measure, max = Infinity) {
  const words = String(text).split(/\s+/).filter(Boolean), lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (measure(next) <= width || !line) line = next;
    else { lines.push(line); line = words[i]; }
    if (lines.length === max) {
      let cut = lines[max - 1];
      while (cut.includes(' ') && measure(`${cut}…`) > width) cut = cut.slice(0, cut.lastIndexOf(' '));
      lines[max - 1] = `${cut.replace(/[,;:.]$/, '')}…`;
      return lines;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A grain tile: fractal noise tinted `rgb` (0..1 each), as the page's --paper-stock-grain tiles. */
const grainFilter = (id, freq, slope, intercept, tint, mul) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
  + `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="4" stitchTiles="stitch"/>`
  + `<feColorMatrix values="0 0 0 0 ${tint.split(' ')[0]} 0 0 0 0 ${tint.split(' ')[1]} 0 0 0 0 ${tint.split(' ')[2]} .33 .33 .33 0 0"/>`
  + `<feComponentTransfer><feFuncA type="linear" slope="${slope}" intercept="${intercept}"/></feComponentTransfer>`
  + `<feComponentTransfer><feFuncA type="linear" slope="${mul}"/></feComponentTransfer></filter>`;
const grain = (prefix, tint, fineMul, coarseMul) => ({
  defs: grainFilter(`${prefix}-f`, 0.7, 0.72, -0.324, tint, fineMul) + grainFilter(`${prefix}-c`, 0.5, 1.08, -0.486, tint, coarseMul)
    + ['f', 'c'].map((k) => `<pattern id="${prefix}-${k}p" width="${GRAIN}" height="${GRAIN}" patternUnits="userSpaceOnUse"><rect width="${GRAIN}" height="${GRAIN}" filter="url(#${prefix}-${k})"/></pattern>`).join(''),
  fills: [`url(#${prefix}-fp)`, `url(#${prefix}-cp)`],
});

/** A blind deboss filter in the parchment's tones: floor, shade from the top-left walls, edge, lit walls, lip. */
function pressFilter(id, kind) {
  const g = PRESS[kind], c = PARCH.tone;
  const flood = (k) => `<feFlood flood-color="${c[k][0]}" flood-opacity="${c[k][1]}"/>`;
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">`
    + `${flood('floor')}<feComposite in2="SourceAlpha" operator="in" result="floor"/>`
    + `<feOffset in="SourceAlpha" dx="${g.shade[0]}" dy="${g.shade[0]}"/><feGaussianBlur stdDeviation="${g.shade[1]}" result="o1"/>`
    + `<feComposite in="SourceAlpha" in2="o1" operator="out" result="m1"/>${flood('lo')}<feComposite in2="m1" operator="in" result="shade"/>`
    + `<feOffset in="SourceAlpha" dx="${g.edge}" dy="${g.edge}" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="m2"/>`
    + `${flood('edge')}<feComposite in2="m2" operator="in" result="edge"/>`
    + `<feOffset in="SourceAlpha" dx="${g.wall[0]}" dy="${g.wall[0]}"/><feGaussianBlur stdDeviation="${g.wall[1]}" result="o3"/>`
    + `<feComposite in="SourceAlpha" in2="o3" operator="out" result="m3"/>${flood('hi')}<feComposite in2="m3" operator="in" result="wall"/>`
    + `<feOffset in="SourceAlpha" dx="${g.lip}" dy="${g.lip}" result="o4"/><feComposite in="o4" in2="SourceAlpha" operator="out" result="m4"/>`
    + `${flood('lip')}<feComposite in2="m4" operator="in" result="lip"/>`
    + '<feMerge><feMergeNode in="floor"/><feMergeNode in="shade"/><feMergeNode in="edge"/><feMergeNode in="wall"/><feMergeNode in="lip"/></feMerge></filter>';
}
const pressed = (shapes, filter) => `<g filter="url(#${filter})" fill="#000" color="#000">${shapes}</g>`;
/** A rune drawing (a 200 × 200 viewBox) at `size`, its top left at (x, y), black for the press. */
const runeAt = (raw, x, y, size) => {
  const root = /<svg\b[^>]*>/.exec(raw)?.[0] ?? '';
  const fill = /\sfill="([^"]*)"/.exec(root)?.[1] ?? '#000';
  const body = raw.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 200 200" fill="${fill}" color="#000">${body}</svg>`;
};

/**
 * @param {{ day: number, week: number, weekLabel: string, title: string, sub?: string, url: string, site: string,
 *   mark?: { viewBox: string, body: string } | null }} o
 * @returns {Buffer} PNG
 */
export function dayCard(o) {
  const F = faces();
  const mG = widthOf(F.gotisch), mF = widthOf(F.fell), mT = widthOf(F.type), mB = widthOf(F.typeBold);
  const defs = [], body = [], text = [];

  // The snow, then the sheet's shadow and the parchment with its grain.
  const snow = grain('snow', SNOW.tint, 0.6, 0.3), parch = grain('parch', PARCH.tint, 0.7, 0.36);
  defs.push(snow.defs, parch.defs);
  body.push(`<rect width="${W}" height="${H}" fill="${SNOW.field}"/>`, ...snow.fills.map((f) => `<rect width="${W}" height="${H}" fill="${f}"/>`));
  defs.push(`<filter id="sheet-shadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="4" dy="4" stdDeviation="4" flood-color="${PARCH.shadow.color}" flood-opacity="${PARCH.shadow.alpha}"/></filter>`);
  body.push(`<rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" fill="${PARCH.field}" filter="url(#sheet-shadow)"/>`);
  body.push(...parch.fills.map((f) => `<rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" fill="${f}"/>`));
  // The lit top-left lip and the shaded bottom-right edge of the raised sheet.
  body.push(`<path d="M${SHEET.x + 0.5},${SHEET.y + SHEET.h} V${SHEET.y + 0.5} H${SHEET.x + SHEET.w}" fill="none" stroke="#fffdf6" stroke-opacity="0.9"/>`);
  body.push(`<path d="M${SHEET.x + SHEET.w - 0.5},${SHEET.y} V${SHEET.y + SHEET.h - 0.5} H${SHEET.x}" fill="none" stroke="#422d14" stroke-opacity="0.25"/>`);

  // The punched top edge: holes 6 px wide, 14 px apart, 12 px under the sheet's top, each a tiny deboss.
  defs.push(pressFilter('press-sm', 'small'), pressFilter('press-xl', 'xl'));
  let holes = '';
  for (let x = SHEET.x + 14 + 7; x < SHEET.x + SHEET.w - 14; x += 14) holes += `<circle cx="${x}" cy="${SHEET.y + 16}" r="3"/>`;
  body.push(pressed(holes, 'press-sm'));

  // The number, pressed deep on the right, the three runes in a row under it, the mark small at the sheet's foot.
  const num = String(o.day).padStart(2, '0');
  const numW = mG(num, NUM_SIZE), numX = SHEET.x + SHEET.w - PAD - numW, numCap = capHeight(F.gotisch, NUM_SIZE);
  const runesW = 3 * RUNE + 2 * RUNE_GAP;
  const block = numCap + 44 + RUNE;
  const top = SHEET.y + (SHEET.h - block) / 2 - 6;
  body.push(pressed(`<path d="${[...num].reduce((d, ch, i) => d + pathData(F.gotisch.charToGlyph(ch).getPath(numX + mG(num.slice(0, i), NUM_SIZE), top + numCap, NUM_SIZE)), '')}"/>`, 'press-xl'));
  const runesX = numX + (numW - runesW) / 2, runesY = top + numCap + 44;
  body.push(pressed([snowflake, snowball, ice].map((r, i) => runeAt(r, runesX + i * (RUNE + RUNE_GAP), runesY, RUNE)).join(''), 'press-sm'));
  if (o.mark) body.push(pressed(`<svg x="${SHEET.x + SHEET.w - PAD - MARK}" y="${SHEET.y + SHEET.h - PAD - MARK + 6}" width="${MARK}" height="${MARK}" viewBox="${o.mark.viewBox}">${o.mark.body}</svg>`, 'press-sm'));

  // The kicker: the week, typed, uppercase and tracked, muted.
  const kickerBase = SHEET.y + PAD + capHeight(F.type, 22);
  const kicker = wrap(`Week ${o.week} · ${o.weekLabel}`.toUpperCase(), TEXT_W, (t) => mT(t, 22, 0.06), 1)[0];
  text.push(setText(F.type, kicker, X, kickerBase, 22, PARCH.muted, 0.06));

  // The title in the gothic: the largest size that sets it in two lines (from 88 down to 64 px), else in three (60 or
  // 54 px), so the lead keeps its room; the lead in Fell, three lines at most.
  const footBase = SHEET.y + SHEET.h - PAD + 4;
  const fits = (s, n) => { const ls = wrap(o.title, TEXT_W, (t) => mG(t, s, 0.01)); return ls.length <= n && !ls.some((l) => mG(l, s, 0.01) > TEXT_W); };
  const size = [88, 80, 72, 64].find((s) => fits(s, 2)) ?? [60, 54].find((s) => fits(s, 3)) ?? 54;
  const lines = wrap(o.title, TEXT_W, (t) => mG(t, size, 0.01), 3);
  const lh = 1.04;
  const titleTop = kickerBase + 44, titleBase = titleTop + capHeight(F.gotisch, size);
  lines.forEach((l, i) => text.push(setText(F.gotisch, l, X, titleBase + i * size * lh, size, PARCH.ink, 0.01)));
  const titleEnd = titleBase + (lines.length - 1) * size * lh;
  const leadSize = 28, leadLh = 1.42;
  const roomLines = Math.max(0, Math.min(3, Math.floor((footBase - 48 - (titleEnd + 36)) / (leadSize * leadLh)) + 0));
  if (o.sub && roomLines) {
    const lead = wrap(o.sub, TEXT_W - 20, (t) => mF(t, leadSize), roomLines);
    lead.forEach((l, i) => text.push(setText(F.fell, l, X, titleEnd + 36 + leadSize * 1.1 + i * leadSize * leadLh, leadSize, PARCH.reading)));
  }
  // The address, Courier 700 ink, cut to the text column.
  const addr = wrap(o.url, TEXT_W, (t) => mB(t, 24), 1)[0];
  text.push(setText(F.typeBold, addr, X, footBase, 24, PARCH.ink));

  const label = `Day ${o.day}: ${o.title}${o.sub ? `: ${o.sub}` : ''}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>${esc(label)}</title><defs>${defs.join('')}</defs>${body.join('')}${text.join('')}</svg>`;
  return new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: false } }).render().asPng();
}
