// Generates the "where Hannah has worked" map on the My story page, as a static SVG.
// Usage (from site/): node scripts/map/make-map.mjs <en|fr> <output.svg> [--phone]
//   npm run map   writes both languages into the My story photo folders
//   --phone       writes a copy that always shows the phone version, for previewing
import { readFileSync, writeFileSync } from 'node:fs';
import { geoNaturalEarth1, geoPath, geoCentroid, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import opentype from 'opentype.js';

// Labels are drawn as outlines in Poppins SemiBold, so they look the same when the
// SVG is shown as an <img> (which cannot use the page's web fonts)
const FONT = new URL('../../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff', import.meta.url);
const font = opentype.parse(readFileSync(FONT).buffer.slice(0));

const [lang, out] = process.argv.slice(2);
if (!['en', 'fr'].includes(lang) || !out) throw new Error('Usage: node scripts/map/make-map.mjs <en|fr> <output.svg> [--phone]');
const FORCE_PHONE = process.argv.includes('--phone');
const world = JSON.parse(readFileSync(new URL('../../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const countries = feature(world, world.objects.countries).features;
// Background land at lower detail keeps the file small; the highlighted countries stay detailed
const coarse = JSON.parse(readFileSync(new URL('../../node_modules/world-atlas/countries-110m.json', import.meta.url)));
const background = feature(coarse, coarse.objects.countries).features;

const C = { ink: '#121425', navy: '#303879', teal: '#01b5b8', orange: '#fb7923', land: '#e9e9ee', coast: '#ffffff', sea: '#ffffff' };

// The pairs, each "from" one country "to" another. Label offsets are in px, tuned by eye.
const PAIRS = [
  { from: 'Bolivia', to: 'Ecuador', bend: -0.5 },
  { from: 'Spain', to: 'United Kingdom', bend: 0.5 },
  { from: 'Dem. Rep. Congo', to: 'Sierra Leone', bend: -0.4 },
  { from: 'Cameroon', to: 'Senegal', bend: 0.3 },
  { from: 'United Kingdom', to: 'Dem. Rep. Congo', bend: -0.22 },
  { from: 'Dem. Rep. Congo', to: 'Ethiopia', bend: -0.3 },
  { from: 'Ethiopia', to: 'Mozambique', bend: -0.3 },
  { from: 'Mozambique', to: 'Dem. Rep. Congo', bend: -0.3 },
];
const LABELS = {
  Bolivia: { text: { en: 'Bolivia', fr: 'Bolivie' }, dx: 38, dy: 8, anchor: 'start' },
  Ecuador: { text: { en: 'Ecuador', fr: 'Équateur' }, dx: -26, dy: 0, anchor: 'end' },
  Spain: { text: { en: 'Spain', fr: 'Espagne' }, dx: -30, dy: 26, anchor: 'end' },
  'United Kingdom': { text: { en: 'United Kingdom', fr: 'Royaume-Uni' }, dx: -26, dy: -12, anchor: 'end' },
  'Dem. Rep. Congo': { text: { en: 'DR Congo', fr: 'RD Congo' }, dx: -24, dy: 44, anchor: 'end' },
  'Sierra Leone': { text: { en: 'Sierra Leone', fr: 'Sierra Leone' }, dx: -22, dy: 18, anchor: 'end' },
  Cameroon: { text: { en: 'Cameroon', fr: 'Cameroun' }, dx: -8, dy: 30, anchor: 'end' },
  Senegal: { text: { en: 'Senegal', fr: 'Sénégal' }, dx: -26, dy: -6, anchor: 'end' },
  Ethiopia: { text: { en: 'Ethiopia', fr: 'Éthiopie' }, dx: 26, dy: -12, anchor: 'start' },
  Mozambique: { text: { en: 'Mozambique', fr: 'Mozambique' }, dx: 26, dy: 20, anchor: 'start' },
};
// Phone: the map is shown about 350px wide, so labels are drawn at twice the size
// and placed where the bigger text has room. The SVG switches between the two sets
// itself, from the width it is shown at.
const PHONE_LABELS = {
  Bolivia: { dx: 40, dy: 16, anchor: 'start' },
  Ecuador: { dx: -170, dy: -42, anchor: 'start' },
  Spain: { dx: -34, dy: 46, anchor: 'end' },
  'United Kingdom': { dx: -34, dy: -24, anchor: 'end', text: { en: 'UK', fr: 'R.-U.' } },
  'Dem. Rep. Congo': { dx: -30, dy: 64, anchor: 'end' },
  'Sierra Leone': { dx: -30, dy: 48, anchor: 'end' },
  Cameroon: { dx: 96, dy: -76, anchor: 'end' },
  Senegal: { dx: -30, dy: -46, anchor: 'end' },
  Ethiopia: { dx: -30, dy: -70, anchor: 'start' },
  Mozambique: { dx: -30, dy: 56, anchor: 'end' },
};
const PHONE_SIZE = 46;
const NAMES = new Set(PAIRS.flatMap((p) => [p.from, p.to]));
const byName = new Map(countries.map((f) => [f.properties.name, f]));
for (const n of NAMES) if (!byName.has(n)) throw new Error(`No country named ${n}`);

const W = 1200, H = 760, PAD = 24;
// Frame: from the Pacific coast of South America to the Horn of Africa, southern Mozambique to northern Scotland
const frame = { type: 'MultiPoint', coordinates: [[-88, -30], [52, -30], [-88, 60], [52, 60]] };
const projection = geoNaturalEarth1().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], frame);
const path = geoPath(projection).digits(1);
// Only countries that reach into the frame, so the file stays small
const inFrame = (f) => { const [[x0, y0], [x1, y1]] = path.bounds(f); return x1 > 0 && x0 < W && y1 > 0 && y0 < H; };

// Centroid, but nudged for countries whose centroid sits awkwardly (none needed so far)
const point = (name) => projection(geoCentroid(byName.get(name)));

const land = background.filter((f) => !NAMES.has(f.properties.name) && inFrame(f)).map((f) => path(f)).join('');
const highlighted = [...NAMES].map((n) => `<path d="${path(byName.get(n))}"/>`).join('\n    ');

function arc(a, b, bend) {
  const [x1, y1] = a, [x2, y2] = b;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

const arcs = PAIRS.map((p) => `<path d="${arc(point(p.from), point(p.to), p.bend)}"/>`).join('\n    ');
const dots = [...NAMES].map((n) => { const [x, y] = point(n); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`; }).join('\n    ');
const TITLE = {
  en: 'Map of where Hannah has worked: Bolivia to Ecuador, Spain to the United Kingdom, DR Congo to Sierra Leone, Cameroon to Senegal, the United Kingdom to DR Congo, DR Congo to Ethiopia, Ethiopia to Mozambique, and Mozambique to DR Congo',
  fr: "Carte des pays où Hannah a travaillé : de la Bolivie à l'Équateur, de l'Espagne au Royaume-Uni, de la RD Congo à la Sierra Leone, du Cameroun au Sénégal, du Royaume-Uni à la RD Congo, de la RD Congo à l'Éthiopie, de l'Éthiopie au Mozambique, et du Mozambique à la RD Congo",
};
const SIZE = 22;
const labelPaths = (place, size) => [...NAMES].map((n) => {
  const [x, y] = point(n); const l = { ...LABELS[n], ...place[n] };
  const text = (place[n]?.text ?? LABELS[n].text)[lang];
  const width = font.getAdvanceWidth(text, size);
  const left = l.anchor === 'end' ? x + l.dx - width : x + l.dx;
  return `<path d="${font.getPath(text, left, y + l.dy, size).toPathData(1)}"/>`;
}).join('\n    ');
const labels = labelPaths({}, SIZE);
const phoneLabels = labelPaths(PHONE_LABELS, PHONE_SIZE);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="map-title">
  <title id="map-title">${TITLE[lang]}</title>
  <style>
    .phone { display: none; }
    /* Shown at phone size: bigger labels, dots and lines */
    @media (max-width: ${FORCE_PHONE ? 99999 : 599}px) {
      .desk { display: none; }
      .phone { display: inline; }
      .dots circle { r: 12px; stroke-width: 4px; }
      .arcs { stroke-width: 6px; stroke-dasharray: 3 14; }
    }
  </style>
  <defs><clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs>
  <g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${C.sea}"/>
  <path d="${path(geoGraticule10())}" fill="none" stroke="#f0f0f4" stroke-width="1"/>
  <path d="${land}" fill="${C.land}" stroke="${C.coast}" stroke-width="0.8" stroke-linejoin="round"/>
  <g fill="${C.teal}" stroke="${C.coast}" stroke-width="0.8" stroke-linejoin="round">
    ${highlighted}
  </g>
  <g class="arcs" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9">
    ${arcs}
  </g>
  <g class="dots" fill="${C.navy}" stroke="#ffffff" stroke-width="2.5">
    ${dots}
  </g>
  <g class="desk" fill="${C.navy}" paint-order="stroke" stroke="#ffffff" stroke-width="5" stroke-linejoin="round">
    ${labels}
  </g>
  <g class="phone" fill="${C.navy}" paint-order="stroke" stroke="#ffffff" stroke-width="9" stroke-linejoin="round">
    ${phoneLabels}
  </g>
  </g>
</svg>
`;
writeFileSync(out, svg);
console.log(`wrote ${out} (${(svg.length / 1024).toFixed(0)} KiB)`);
