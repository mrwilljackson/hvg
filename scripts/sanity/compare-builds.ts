// Proves the Sanity build matches the Keystatic one. Given two dist folders, lists
// every HTML or XML file (pages, feeds, sitemap) present in one but not the other,
// and every file whose normalised text differs. Normalising blanks only what the
// migration is allowed to change: src, srcset, width and height on img and source,
// the --fabric tile URL, and the og:image URL.
// Run from site/: npx tsx scripts/sanity/compare-builds.ts ../site-keystatic/dist dist
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Comparison {
  onlyInA: string[];
  onlyInB: string[];
  differing: string[];
}

const IMAGE_TAG = /<(img|source)\b[^>]*>/gi;
const IMAGE_ATTR = /(\s(?:src|srcset|width|height))=(?:"[^"]*"|'[^']*'|[^\s"'>]+)/gi;
const FABRIC = /(--fabric:\s*url\()[^)]*(\))/g;
const OG_IMAGE = /<meta\b[^>]*\sproperty="og:image"[^>]*>/gi;
const CONTENT = /(\scontent)=(?:"[^"]*"|'[^']*'|[^\s"'>]+)/i;

/** The HTML or XML with the allowed differences blanked to X and whitespace between tags removed. */
export function normalise(html: string): string {
  return html
    .replace(IMAGE_TAG, (tag) => tag.replace(IMAGE_ATTR, '$1="X"'))
    .replace(FABRIC, '$1X$2')
    .replace(OG_IMAGE, (tag) => tag.replace(CONTENT, '$1="X"'))
    .replace(/>\s+</g, '><');
}

function builtFiles(root: string): string[] {
  return (readdirSync(root, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[])
    .filter((e) => e.isFile() && /\.(html|xml)$/.test(e.name))
    .map((e) => relative(root, join(e.parentPath, e.name)).split(sep).join('/'))
    .sort();
}

export function compareBuilds(a: string, b: string): Comparison {
  const inA = builtFiles(a);
  const inB = builtFiles(b);
  const setA = new Set(inA);
  const setB = new Set(inB);
  return {
    onlyInA: inA.filter((f) => !setB.has(f)),
    onlyInB: inB.filter((f) => !setA.has(f)),
    differing: inA.filter((f) => setB.has(f) && normalise(readFileSync(join(a, f), 'utf8')) !== normalise(readFileSync(join(b, f), 'utf8'))),
  };
}

/** The first point where two normalised pages part, with some context either side. */
export function firstDifference(a: string, b: string, context = 120): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const from = Math.max(0, i - context);
  return `  - ${a.slice(from, i + context)}\n  + ${b.slice(from, i + context)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  if (!a || !b) {
    console.error('Usage: compare-builds.ts <distA> <distB>');
    process.exit(2);
  }
  const result = compareBuilds(a, b);
  for (const f of result.onlyInA) console.log(`Only in ${a}: ${f}`);
  for (const f of result.onlyInB) console.log(`Only in ${b}: ${f}`);
  for (const f of result.differing) {
    console.log(`Differs: ${f}`);
    console.log(firstDifference(normalise(readFileSync(join(a, f), 'utf8')), normalise(readFileSync(join(b, f), 'utf8'))));
  }
  const total = result.onlyInA.length + result.onlyInB.length + result.differing.length;
  console.log(total === 0 ? 'The builds match.' : `${total} difference${total === 1 ? '' : 's'}.`);
  process.exit(total === 0 ? 0 : 1);
}
